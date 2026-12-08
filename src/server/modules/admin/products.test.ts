import { describe, expect, it } from "vitest";
import { parsePriceToCents, slugify } from "./products";

describe("cadastro de véus", () => {
  it("deve gerar slug sem acentos", () => {
    expect(slugify("Véu Mantilha Renda Chantilly!")).toBe("veu-mantilha-renda-chantilly");
    expect(slugify("  Primeira Comunhão  ")).toBe("primeira-comunhao");
  });
  it("deve converter preço digitado em reais para centavos sem ponto flutuante", () => {
    expect(parsePriceToCents("189,90")).toBe(18990);
    expect(parsePriceToCents("189.9")).toBe(18990);
    expect(parsePriceToCents("R$ 1.299,00")).toBe(129900);
    expect(parsePriceToCents("0,10")).toBe(10);
    expect(parsePriceToCents("abc")).toBeNull();
    expect(parsePriceToCents("1,999")).toBeNull();
  });
});
