import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { auditLogs, orders, productVariants } from "@/server/db/schema";
import { resetDb, seedVariant } from "./helpers";

const baseOrder = {
  paymentMethod: "pix" as const,
  customerName: "Maria Silva",
  customerEmail: "maria@exemplo.com",
  customerPhone: "11999999999",
  customerCpf: "52998224725",
  shippingMethod: "pickup" as const,
  shippingServiceName: "Retirada em mãos",
  shippingCents: 0,
  itemsSubtotalCents: 18990,
  totalCents: 18990,
};

async function expectDbError(p: Promise<unknown>) {
  await expect(p).rejects.toThrow();
}

describe("garantias do banco", () => {
  beforeEach(resetDb);

  it("TO-11 deve recusar pedido quando o total não bate com itens + frete + presente − desconto", async () => {
    await expectDbError(db.insert(orders).values({ ...baseOrder, idempotencyKey: "k1", totalCents: 100 }));
  });

  it("RN-04-003 deve recusar retirada em mãos quando há frete ou endereço", async () => {
    await expectDbError(
      db.insert(orders).values({ ...baseOrder, idempotencyKey: "k2", shippingCents: 500, totalCents: 19490 }),
    );
  });

  it("RN-05-002 deve numerar pedidos por sequência quando dois pedidos são criados", async () => {
    const [a] = await db
      .insert(orders)
      .values({ ...baseOrder, idempotencyKey: "a" })
      .returning();
    const [b] = await db
      .insert(orders)
      .values({ ...baseOrder, idempotencyKey: "b" })
      .returning();
    expect(a!.orderNumber).toBe(1001);
    expect(b!.orderNumber).toBe(1002);
  });

  it("RN-02-005 deve recusar segunda criação quando a chave de idempotência se repete", async () => {
    await db.insert(orders).values({ ...baseOrder, idempotencyKey: "igual" });
    await expectDbError(db.insert(orders).values({ ...baseOrder, idempotencyKey: "igual" }));
  });

  it("RN-05-004 não deve deixar estoque negativo quando alguém tenta baixar além do disponível", async () => {
    const { variant } = await seedVariant({ stock: 1 });
    await expectDbError(
      db
        .update(productVariants)
        .set({ stock: sql`${productVariants.stock} - 2` })
        .where(eq(productVariants.id, variant.id)),
    );
  });

  it("RN-08-002 deve bloquear alteração e exclusão quando alguém mexe na auditoria", async () => {
    const [log] = await db.insert(auditLogs).values({ action: "teste", entity: "x" }).returning();
    await expectDbError(db.update(auditLogs).set({ action: "outro" }).where(eq(auditLogs.id, log!.id)));
    await expectDbError(db.delete(auditLogs).where(eq(auditLogs.id, log!.id)));
  });
});
