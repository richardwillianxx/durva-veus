import { existsSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { landingMedia } from "@/content/landing-media";
import { HeroMedia } from "./hero-media";
import { ScrollVideo } from "./scroll-video";

const video = { src: "/landing/veu.mp4", poster: "/landing/veu.webp", alt: "Véu de tule flutuando" };

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduce && query.includes("reduce"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

/** Simula o IntersectionObserver: `visible` diz se o vídeo está na tela. */
function mockInView(visible: boolean) {
  class IO {
    constructor(private cb: IntersectionObserverCallback) {}
    observe(el: Element) {
      this.cb([{ isIntersecting: visible, target: el } as IntersectionObserverEntry], this as never);
    }
    disconnect() {}
    unobserve() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", IO);
}

describe("LOJ-01 página inicial — vídeos", () => {
  beforeEach(() => {
    mockInView(true);
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("deve mostrar o painel da marca, sem vídeo, quando o vídeo ainda não foi enviado", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroMedia media={null} label="Vídeo do véu" />);
    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("deve tocar o vídeo mudo em loop e deixar pausar quando há vídeo", async () => {
    mockReducedMotion(false);
    const { container } = render(<HeroMedia media={video} label="Vídeo do véu" />);
    const el = container.querySelector("video")!;
    expect(el.muted).toBe(true);
    expect(el).toHaveAttribute("loop");
    expect(el).toHaveAttribute("playsinline");
    expect(el).toHaveAttribute("poster", "/landing/veu.webp");
    expect(el).toHaveAttribute("aria-label", "Véu de tule flutuando");
    const pause = await screen.findByRole("button", { name: "Pausar vídeo do véu" });
    await userEvent.click(pause);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Reproduzir vídeo do véu" })).toBeInTheDocument();
  });

  it("deve deixar o vídeo parado quando a pessoa prefere menos movimento", async () => {
    mockReducedMotion(true);
    render(<HeroMedia media={video} label="Vídeo do véu" />);
    await act(async () => {});
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Reproduzir vídeo do véu" })).toBeInTheDocument();
  });

  it("deve mostrar só o pôster na seção da rolagem quando a pessoa prefere menos movimento", () => {
    mockReducedMotion(true);
    const { container } = render(
      <ScrollVideo media={video} label="Vídeo da renda">
        <p>Tule leve</p>
      </ScrollVideo>,
    );
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByRole("img", { name: "Véu de tule flutuando" })).toHaveAttribute(
      "src",
      "/landing/veu.webp",
    );
    expect(screen.getByText("Tule leve")).toBeInTheDocument();
  });

  it("deve esperar o vídeo aparecer na tela para tocar", async () => {
    mockReducedMotion(false);
    mockInView(false);
    render(<HeroMedia media={video} label="Vídeo do véu" />);
    await act(async () => {});
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it("deve tocar quando o vídeo aparece na tela", async () => {
    mockReducedMotion(false);
    mockInView(true);
    render(<HeroMedia media={video} label="Vídeo do véu" />);
    await act(async () => {});
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  });

  it("deve apontar os três vídeos e pôsteres para arquivos da pasta public/landing", () => {
    for (const media of [landingMedia.hero, landingMedia.story, landingMedia.lace]) {
      expect(media).not.toBeNull();
      expect(media!.src).toMatch(/^\/landing\/[a-z-]+\.mp4$/);
      expect(media!.poster).toMatch(/^\/landing\/[a-z-]+\.webp$/);
      expect(media!.alt.length).toBeGreaterThan(10);
      expect(existsSync(join(process.cwd(), "public", media!.src))).toBe(true);
      expect(existsSync(join(process.cwd(), "public", media!.poster))).toBe(true);
    }
  });
});
