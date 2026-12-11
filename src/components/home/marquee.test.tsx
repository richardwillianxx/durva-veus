import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Marquee } from "./marquee";

describe("LOJ-01 página inicial — faixa em movimento", () => {
  it("deve pausar e retomar a faixa quando a pessoa clica no botão", async () => {
    render(<Marquee words={["Missa", "Noivas"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Pausar a faixa em movimento" }));
    expect(screen.getByRole("button", { name: "Retomar a faixa em movimento" })).toBeInTheDocument();
    expect(screen.getByText("Missa, Noivas")).toHaveClass("sr-only");
  });
});
