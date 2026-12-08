import { beforeEach, describe, expect, it } from "vitest";
import { cartCount, MAX_QTY_PER_LINE, useCart } from "./cart-store";

describe("RN-02-001 carrinho", () => {
  beforeEach(() => useCart.getState().clear());

  it("deve somar quantidade quando a mesma variação é adicionada de novo", () => {
    useCart.getState().add("v1");
    useCart.getState().add("v1", 2);
    expect(useCart.getState().lines).toEqual([{ variantId: "v1", quantity: 3 }]);
  });
  it("deve limitar a quantidade por linha", () => {
    useCart.getState().add("v1", 50);
    expect(useCart.getState().lines[0]!.quantity).toBe(MAX_QTY_PER_LINE);
    useCart.getState().setQuantity("v1", 0);
    expect(useCart.getState().lines[0]!.quantity).toBe(1);
  });
  it("deve guardar só ID e quantidade, sem preço", () => {
    useCart.getState().add("v1");
    expect(Object.keys(useCart.getState().lines[0]!)).toEqual(["variantId", "quantity"]);
  });
  it("deve contar itens e remover linha", () => {
    useCart.getState().add("v1", 2);
    useCart.getState().add("v2");
    expect(cartCount(useCart.getState().lines)).toBe(3);
    useCart.getState().remove("v1");
    expect(cartCount(useCart.getState().lines)).toBe(1);
  });
});
