import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const prefetch = vi.fn();
// no Vitest a importação de imagem vira texto; o Next a transforma em objeto com as medidas
vi.mock("./veil/veu-teste.webp", () => ({ default: { src: "/veu-teste.webp", width: 1122, height: 1402 } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, prefetch }) }));

import { EnterStore } from "./enter-store";
import { Marquee } from "./marquee";
import { VeilStage, VEIL_ALT } from "./veil/veil-stage";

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

describe("LOJ-01 landing — componentes", () => {
  beforeEach(() => {
    push.mockClear();
    prefetch.mockClear();
  });

  it("deve pausar e retomar a faixa em movimento quando a pessoa clica no botão", async () => {
    render(<Marquee words={["Missa", "Noivas"]} />);
    const pausar = screen.getByRole("button", { name: "Pausar a faixa em movimento" });
    await userEvent.click(pausar);
    expect(screen.getByRole("button", { name: "Retomar a faixa em movimento" })).toBeInTheDocument();
    expect(screen.getByText("Missa, Noivas")).toHaveClass("sr-only");
  });

  it("deve animar o arco e só depois abrir a loja quando há movimento", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mockReducedMotion(false);
    render(<EnterStore>Entrar na loja</EnterStore>);
    await userEvent.click(screen.getByRole("link", { name: "Entrar na loja" }));
    expect(screen.getByTestId("enter-overlay")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(800));
    expect(push).toHaveBeenCalledWith("/veus");
    vi.useRealTimers();
  });

  it("deve ser um link comum para /veus quando a pessoa prefere menos movimento", async () => {
    mockReducedMotion(true);
    render(<EnterStore>Entrar na loja</EnterStore>);
    const link = screen.getByRole("link", { name: "Entrar na loja" });
    expect(link).toHaveAttribute("href", "/veus");
    link.addEventListener("click", (e) => e.preventDefault()); // jsdom não navega
    await userEvent.click(link);
    expect(screen.queryByTestId("enter-overlay")).not.toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("deve mostrar a foto do véu, sem WebGL, quando a pessoa prefere menos movimento", () => {
    render(<VeilStage mode="static" onReady={() => {}} active />);
    expect(screen.getByRole("img", { name: VEIL_ALT })).toBeInTheDocument();
    expect(screen.queryByTestId("veil-canvas")).not.toBeInTheDocument();
  });
});
