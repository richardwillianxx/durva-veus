import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

describe("LOJ-01 página inicial — vídeos", () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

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
});
