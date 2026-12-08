import { describe, expect, it } from "vitest";
import {
  assertCents,
  formatBRL,
  lineTotal,
  orderTotal,
  percentOf,
  splitInstallments,
  sumCents,
} from "./money";

describe("RN-02-002 dinheiro em centavos", () => {
  it("deve formatar centavos em reais quando o valor é positivo", () => {
    expect(formatBRL(18990)).toBe("R$ 189,90");
    expect(formatBRL(0)).toBe("R$ 0,00");
    expect(formatBRL(123456789)).toBe("R$ 1.234.567,89");
  });

  it("deve recusar valor que não é inteiro quando alguém tenta usar reais com vírgula", () => {
    expect(() => assertCents(10.5)).toThrow();
    expect(() => assertCents(Number.NaN)).toThrow();
    expect(() => assertCents(Number.MAX_SAFE_INTEGER + 1)).toThrow();
    expect(assertCents(0)).toBe(0);
  });

  it("deve somar centavos sem erro de ponto flutuante quando há muitos itens", () => {
    expect(sumCents([10, 20, 30])).toBe(60);
    expect(sumCents([])).toBe(0);
    // 0,1 + 0,2 em reais daria 0,30000000000000004; em centavos é exato
    expect(sumCents([10, 20])).toBe(30);
  });

  it("deve multiplicar preço por quantidade quando a quantidade é positiva", () => {
    expect(lineTotal(18990, 3)).toBe(56970);
    expect(() => lineTotal(18990, 0)).toThrow();
    expect(() => lineTotal(18990, 1.5)).toThrow();
  });

  it("deve arredondar percentual para o centavo mais próximo (meio para cima) quando o resultado tem fração", () => {
    expect(percentOf(18990, 10)).toBe(1899);
    expect(percentOf(999, 15)).toBe(150); // 149,85 → 150
    expect(percentOf(1, 50)).toBe(1); // 0,5 → 1
    expect(percentOf(0, 10)).toBe(0);
  });

  it("deve dividir em parcelas com o resto nas primeiras quando o valor não divide exato (TO-11)", () => {
    expect(splitInstallments(10000, 3)).toEqual([3334, 3333, 3333]);
    expect(sumCents(splitInstallments(10000, 3))).toBe(10000);
    expect(splitInstallments(500, 1)).toEqual([500]);
    expect(() => splitInstallments(500, 0)).toThrow();
  });
});

describe("TO-11 soma dos itens + frete + presente − desconto = total", () => {
  it("deve calcular o total quando há frete, presente e desconto", () => {
    expect(
      orderTotal({ itemsSubtotalCents: 37980, shippingCents: 2350, giftWrapCents: 800, discountCents: 1000 }),
    ).toBe(40130);
  });
  it("deve aceitar frete zero quando é retirada em mãos", () => {
    expect(
      orderTotal({ itemsSubtotalCents: 18990, shippingCents: 0, giftWrapCents: 0, discountCents: 0 }),
    ).toBe(18990);
  });
  it("deve recusar quando o desconto deixa o total negativo ou zero", () => {
    expect(() =>
      orderTotal({ itemsSubtotalCents: 100, shippingCents: 0, giftWrapCents: 0, discountCents: 100 }),
    ).toThrow();
  });
  it("deve recusar valores negativos", () => {
    expect(() =>
      orderTotal({ itemsSubtotalCents: 100, shippingCents: -1, giftWrapCents: 0, discountCents: 0 }),
    ).toThrow();
  });
});
