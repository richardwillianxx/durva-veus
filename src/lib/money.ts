/**
 * Dinheiro sempre em centavos inteiros (CLAUDE.md §4.1 item 1).
 * Toda divisão declara o arredondamento: aqui, "meio para cima" no centavo.
 */

export function assertCents(value: number, label = "valor"): number {
  if (!Number.isSafeInteger(value))
    throw new RangeError(`${label} precisa ser inteiro em centavos: ${value}`);
  return value;
}

function assertNonNegative(value: number, label: string): number {
  assertCents(value, label);
  if (value < 0) throw new RangeError(`${label} não pode ser negativo: ${value}`);
  return value;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 18990 → "R$ 189,90" (com espaço comum, não o NBSP do Intl). */
export function formatBRL(cents: number): string {
  assertCents(cents);
  return brl.format(cents / 100).replace(/ /g, " ");
}

export function sumCents(values: readonly number[]): number {
  return values.reduce((acc, v) => assertCents(acc + assertCents(v)), 0);
}

export function lineTotal(unitPriceCents: number, quantity: number): number {
  assertNonNegative(unitPriceCents, "preço unitário");
  if (!Number.isSafeInteger(quantity) || quantity <= 0)
    throw new RangeError(`quantidade inválida: ${quantity}`);
  return assertCents(unitPriceCents * quantity);
}

/** Percentual inteiro (0–100) de um valor, arredondado meio para cima (aritmética inteira, sem float). */
export function percentOf(cents: number, percent: number): number {
  assertNonNegative(cents, "valor");
  if (!Number.isInteger(percent) || percent < 0 || percent > 100)
    throw new RangeError(`percentual inválido: ${percent}`);
  return Math.floor((cents * percent + 50) / 100);
}

/** Divide em n parcelas; o resto (centavos) vai para as primeiras parcelas. Soma = total. */
export function splitInstallments(totalCents: number, n: number): number[] {
  assertNonNegative(totalCents, "total");
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`número de parcelas inválido: ${n}`);
  const base = Math.floor(totalCents / n);
  const remainder = totalCents - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < remainder ? 1 : 0));
}

export type OrderAmounts = {
  itemsSubtotalCents: number;
  shippingCents: number;
  giftWrapCents: number;
  discountCents: number;
};

/** Total = itens + frete + presente − desconto (RN-02-002). O banco confere a mesma fórmula. */
export function orderTotal(a: OrderAmounts): number {
  assertNonNegative(a.itemsSubtotalCents, "subtotal");
  assertNonNegative(a.shippingCents, "frete");
  assertNonNegative(a.giftWrapCents, "embalagem de presente");
  assertNonNegative(a.discountCents, "desconto");
  const total = a.itemsSubtotalCents + a.shippingCents + a.giftWrapCents - a.discountCents;
  if (total <= 0) throw new RangeError("o total do pedido precisa ser maior que zero");
  return total;
}
