import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { ShippingUnavailableError } from "@/server/modules/frete/melhor-envio";
import { deliveryOptions, priceCart } from "@/server/modules/pedidos/pricing";
import { resetDb, seedVariant } from "./helpers";

describe("RN-02-001 preço relido do banco", () => {
  beforeEach(resetDb);

  it("deve calcular subtotal com o preço do banco e juntar linhas repetidas", async () => {
    const { variant } = await seedVariant({ priceCents: 18990, stock: 5 });
    const cart = await priceCart([
      { variantId: variant.id, quantity: 1 },
      { variantId: variant.id, quantity: 2 },
    ]);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0]!.quantity).toBe(3);
    expect(cart.subtotalCents).toBe(56970);
    expect(cart.problems).toEqual([]);
  });

  it("deve apontar variação inexistente ou de véu despublicado", async () => {
    const { variant, product } = await seedVariant();
    await db.update(products).set({ isPublished: false }).where(eq(products.id, product.id));
    const cart = await priceCart([
      { variantId: variant.id, quantity: 1 },
      { variantId: "01900000-0000-7000-8000-000000000000", quantity: 1 },
    ]);
    expect(cart.lines).toHaveLength(0);
    expect(cart.problems.map((p) => p.kind)).toEqual(["unavailable", "unavailable"]);
  });

  it("deve apontar quantidade acima do estoque", async () => {
    const { variant } = await seedVariant({ stock: 2 });
    const cart = await priceCart([{ variantId: variant.id, quantity: 3 }]);
    expect(cart.problems).toEqual([{ variantId: variant.id, kind: "insufficient_stock", available: 2 }]);
  });
});

describe("RN-04-003 opções de entrega", () => {
  beforeEach(resetDb);

  it("deve oferecer retirada grátis mesmo quando o Melhor Envio falha", async () => {
    const { variant } = await seedVariant();
    const cart = await priceCart([{ variantId: variant.id, quantity: 1 }]);
    const result = await deliveryOptions("20040002", cart.lines, async () => {
      throw new ShippingUnavailableError("fora");
    });
    expect(result.shippingUnavailable).toBe(true);
    expect(result.options).toEqual([expect.objectContaining({ id: "pickup", priceCents: 0 })]);
  });
});
