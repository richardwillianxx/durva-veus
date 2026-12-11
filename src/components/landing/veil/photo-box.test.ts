import { describe, expect, it } from "vitest";
import { PHOTO_ASPECT, photoBox, photoScale } from "./photo-veil-gl";

describe("LOJ-01 landing — posição da foto do véu", () => {
  it("deve pôr a foto à direita, com 78% da altura, quando a tela é deitada", () => {
    const b = photoBox(1280, 800);
    expect(b.cx).toBeCloseTo(1280 * 0.64);
    expect(b.cy).toBe(400);
    expect(b.hh * 2).toBeCloseTo(624);
    expect((b.hw * 2) / (b.hh * 2)).toBeCloseTo(PHOTO_ASPECT);
  });

  it("deve limitar pela largura e subir a foto quando a tela é em pé", () => {
    const b = photoBox(390, 844);
    expect(b.hw * 2).toBeCloseTo(351); // 90% da largura
    expect(b.cy - b.hh).toBeCloseTo(844 * 0.12); // começa a 12% do topo
  });

  it("deve aproximar no máximo 2,68 vezes quando a pose chega ao fim", () => {
    expect(photoScale(1)).toBe(1);
    expect(photoScale(3.4)).toBeCloseTo(2.68);
  });
});
