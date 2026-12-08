import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { orderItems, orders, productVariants, reviews, stockAlerts, users } from "@/server/db/schema";
import {
  createStockAlert,
  displayNameFor,
  notifyStockAlerts,
  submitReview,
  toggleFavorite,
} from "@/server/modules/avaliacoes/reviews";
import { resetDb, seedVariant } from "./helpers";

async function deliveredOrder(status: "delivered" | "paid" = "delivered") {
  const { product, variant } = await seedVariant();
  const [o] = await db
    .insert(orders)
    .values({
      status,
      paymentMethod: "pix",
      customerName: "Maria Aparecida Silva",
      customerEmail: "maria@exemplo.com",
      customerPhone: "21999998888",
      customerCpf: "52998224725",
      shippingMethod: "pickup",
      shippingServiceName: "Retirada",
      shippingCents: 0,
      itemsSubtotalCents: 18990,
      totalCents: 18990,
      idempotencyKey: crypto.randomUUID(),
    })
    .returning();
  await db.insert(orderItems).values({
    orderId: o!.id,
    variantId: variant.id,
    productId: product.id,
    productName: product.name,
    variantLabel: "Branco · Médio",
    unitPriceCents: 18990,
    quantity: 1,
    lineTotalCents: 18990,
  });
  return { order: o!, product, variant };
}

const review = (orderId: string, productId: string) => ({
  orderId,
  productId,
  rating: 5,
  text: "Véu lindo, chegou rápido.",
  publishConsent: true as const,
});

describe("MOD-07 avaliações", () => {
  beforeEach(resetDb);

  it("RN-07-003 deve exibir primeiro nome e inicial", () => {
    expect(displayNameFor("Maria Aparecida Silva")).toBe("Maria S.");
    expect(displayNameFor("Maria")).toBe("Maria");
  });

  it("RN-07-001 RN-07-002 deve aceitar avaliação de pedido entregue como pendente, uma vez só", async () => {
    const { order, product } = await deliveredOrder();
    expect(await submitReview(review(order.id, product.id), null)).toEqual({ ok: true });
    expect((await submitReview(review(order.id, product.id), null)).ok).toBe(false);
    const [r] = await db.select().from(reviews);
    expect(r).toMatchObject({ status: "pending", displayName: "Maria S." });
  });

  it("RN-07-001 deve recusar pedido não entregue ou véu fora do pedido", async () => {
    const paid = await deliveredOrder("paid");
    expect((await submitReview(review(paid.order.id, paid.product.id), null)).ok).toBe(false);
    const other = await seedVariant();
    const ok = await deliveredOrder();
    expect((await submitReview(review(ok.order.id, other.product.id), null)).ok).toBe(false);
  });

  it("deve recusar foto que não é do nosso bucket", async () => {
    process.env.NEXT_PUBLIC_IMAGES_URL = "https://fotos.durvaveus.com.br";
    const { order, product } = await deliveredOrder();
    const r = await submitReview(
      { ...review(order.id, product.id), photoUrl: "https://mal.com/x.jpg" },
      null,
    );
    expect(r.ok).toBe(false);
  });
});

describe("MOD-07 favoritos e avise-me", () => {
  beforeEach(resetDb);

  it("deve marcar e desmarcar favorito", async () => {
    const { product } = await seedVariant();
    const [u] = await db.insert(users).values({ name: "Ana Souza", email: "ana@exemplo.com" }).returning();
    expect(await toggleFavorite(u!.id, product.id)).toBe(true);
    expect(await toggleFavorite(u!.id, product.id)).toBe(false);
  });

  it("RN-07-004 deve avisar uma única vez quando o estoque volta", async () => {
    const { product, variant } = await seedVariant({ stock: 0 });
    expect(
      (await createStockAlert({ productId: product.id, email: "ana@exemplo.com", consent: true }, null, "h"))
        .ok,
    ).toBe(true);
    await createStockAlert({ productId: product.id, email: "ana@exemplo.com", consent: true }, null, "h");
    const send = vi.fn(async () => {});
    expect(await notifyStockAlerts(product.id, send)).toBe(0);
    await db.update(productVariants).set({ stock: 3 }).where(eq(productVariants.id, variant.id));
    expect(await notifyStockAlerts(product.id, send)).toBe(1);
    expect(await notifyStockAlerts(product.id, send)).toBe(0);
    expect(send).toHaveBeenCalledTimes(1);
    expect(await db.select().from(stockAlerts)).toHaveLength(1);
  });
});
