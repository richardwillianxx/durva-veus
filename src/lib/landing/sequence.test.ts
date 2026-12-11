import { describe, expect, it } from "vitest";
import { pinnedProgress, stepForProgress, videoTimeFor } from "./sequence";

describe("LOJ-01 página inicial — rolagem e vídeo", () => {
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
    const limits = [0, 0.34, 0.67];
    expect(stepForProgress(0, limits)).toBe(0);
    expect(stepForProgress(0.33, limits)).toBe(0);
    expect(stepForProgress(0.34, limits)).toBe(1);
    expect(stepForProgress(0.9, limits)).toBe(2);
  });

  it("deve levar a rolagem ao tempo do vídeo sem passar do último quadro", () => {
    expect(videoTimeFor(0, 8)).toBe(0);
    expect(videoTimeFor(0.5, 8)).toBeCloseTo(3.975);
    expect(videoTimeFor(1, 8)).toBeCloseTo(7.95);
    expect(videoTimeFor(2, 8)).toBeCloseTo(7.95);
    expect(videoTimeFor(-1, 8)).toBe(0);
  });

  it("deve ficar no início quando o vídeo ainda não carregou a duração", () => {
    expect(videoTimeFor(0.5, Number.NaN)).toBe(0);
    expect(videoTimeFor(0.5, 0)).toBe(0);
    expect(videoTimeFor(0.5, Number.POSITIVE_INFINITY)).toBe(0);
  });
});
