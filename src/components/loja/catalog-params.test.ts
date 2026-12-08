import { describe, expect, it } from "vitest";
import { parseCatalogParams, withParam } from "./catalog-params";

describe("MOD-01 filtros na URL", () => {
  it("deve ler cores, tamanhos, faixa de preço em centavos e página", () => {
    expect(
      parseCatalogParams({
        cor: ["Branco", "Preto"],
        tamanho: "Médio",
        de: "100",
        ate: "250",
        mostrar: "2",
        ordem: "menor-preco",
      }),
    ).toEqual({
      sort: "menor-preco",
      filters: { colors: ["Branco", "Preto"], sizes: ["Médio"], minPriceCents: 10000, maxPriceCents: 25000 },
      shown: 48,
    });
  });
  it("deve ignorar valores inválidos", () => {
    const r = parseCatalogParams({ de: "abc", ate: "-5", mostrar: "999", ordem: "x" });
    expect(r).toMatchObject({
      sort: "recentes",
      filters: { minPriceCents: undefined, maxPriceCents: undefined },
      shown: 480,
    });
  });
  it("deve trocar um parâmetro mantendo os outros", () => {
    expect(withParam({ cor: ["A", "B"], mostrar: "1" }, "mostrar", "2")).toBe("?cor=A&cor=B&mostrar=2");
  });
});
