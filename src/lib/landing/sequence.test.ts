import { describe, expect, it } from "vitest";
import { damp, pinnedProgress, stepForProgress, STORY_STEPS, veilPose } from "./sequence";

describe("Landing — rolagem e roteiro do véu", () => {
  it("deve suavizar em direção ao alvo sem passar dele", () => {
    const v = damp(0, 10, 8, 1 / 60);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(10);
    expect(damp(0, 10, 8, 10)).toBeCloseTo(10, 5);
  });

  it("deve calcular o progresso de uma seção presa à tela, limitando as pontas", () => {
    expect(pinnedProgress(0, 3000, 1000)).toBe(0);
    expect(pinnedProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(pinnedProgress(-2000, 3000, 1000)).toBe(1);
    expect(pinnedProgress(500, 3000, 1000)).toBe(0);
    expect(pinnedProgress(-5000, 3000, 1000)).toBe(1);
    expect(pinnedProgress(-10, 800, 1000)).toBe(1);
    expect(pinnedProgress(Number.NaN, 3000, 1000)).toBe(0);
  });

  it("deve escolher a etapa pelos limites do progresso", () => {
    expect(stepForProgress(0, STORY_STEPS)).toBe(0);
    expect(stepForProgress(0.33, STORY_STEPS)).toBe(0);
    expect(stepForProgress(0.34, STORY_STEPS)).toBe(1);
    expect(stepForProgress(0.9, STORY_STEPS)).toBe(2);
  });

  it("deve começar flutuando, cair girando e terminar perto da renda", () => {
    const start = veilPose(0);
    expect(start).toMatchObject({ scale: 1, offsetY: 0, wind: 1, turn: 0, opacity: 1 });
    const middle = veilPose(0.5);
    expect(middle.turn).toBeGreaterThan(0.5);
    expect(middle.wind).toBeGreaterThan(1.5);
    const end = veilPose(1);
    expect(end.scale).toBeCloseTo(3.4, 5);
    expect(end.turn).toBeCloseTo(0, 5);
    expect(end.opacity).toBeGreaterThan(0.3);
  });

  it("deve ser contínuo: passos pequenos de rolagem mudam pouco a pose", () => {
    for (let p = 0; p < 1; p += 0.01) {
      const a = veilPose(p);
      const b = veilPose(p + 0.01);
      expect(Math.abs(a.scale - b.scale)).toBeLessThan(0.2);
      expect(Math.abs(a.offsetY - b.offsetY)).toBeLessThan(0.12);
    }
  });
});
