import { eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { auditLogs, orders, payments, shipments } from "@/server/db/schema";
import { centsToAmount, MercadoPagoError } from "@/server/integrations/mercado-pago";
import { cancelAndRefund, advanceOrder } from "@/server/modules/admin/orders";
import { createLabel } from "@/server/modules/admin/shipping";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { createOrder } from "@/server/modules/pedidos/create-order";
import { applyPaymentUpdate } from "@/server/modules/pedidos/payment-sync";
import { resetDb, seedAdmin, seedVariant } from "./helpers";

let ADMIN = "";
let seq = 900000;

async function paidOrder(delivery: "pickup" | "me:1" = "me:1") {
  const { variant } = await seedVariant({ priceCents: 10000, stock: 5 });
  const mpId = String(++seq);
  const r = await createOrder(
    checkoutSchema.parse({
      idempotencyKey: uuidv7(),
      lines: [{ variantId: variant.id, quantity: 1 }],
      customer: { name: "Maria Silva", email: "maria@exemplo.com", phone: "21999998888", cpf: "52998224725" },
      deliveryOptionId: delivery,
      address:
        delivery === "pickup"
          ? undefined
          : {
              recipientName: "Maria Silva",
              zipCode: "20040002",
              street: "Rua A",
              number: "1",
              district: "Centro",
              city: "Rio de Janeiro",
              state: "RJ",
            },
      payment: { method: "pix" },
    }),
    { userId: null, ip: "1.1.1.1" },
    {
      quote: async () => [
        { serviceId: 1, name: "PAC", company: "Correios", priceCents: 2000, deliveryDays: 5 },
      ],
      createPayment: async () => ({ id: mpId, status: "pending", transaction_amount: 0 }),
    },
  );
  if (!r.ok) throw new Error(r.message);
  const [o] = await db.select().from(orders).where(eq(orders.id, r.orderId));
  await applyPaymentUpdate({
    id: mpId,
    status: "approved",
    transaction_amount: centsToAmount(o!.totalCents),
    external_reference: o!.id,
  });
  return { orderId: o!.id, mpId, totalCents: o!.totalCents };
}

const status = async (id: string) => (await db.select().from(orders).where(eq(orders.id, id)))[0]!.status;

describe("TO-13 etiqueta", () => {
  beforeEach(async () => {
    await resetDb();
    ADMIN = await seedAdmin();
  });

  it("deve comprar uma etiqueta só, mesmo com dois cliques simultâneos ou repetidos", async () => {
    const { orderId } = await paidOrder();
    const add = vi.fn(async () => "me-ship-1");
    const buy = vi.fn(async () => ({ labelUrl: "https://melhorenvio.com.br/imprimir/abc" }));
    const results = await Promise.all([
      createLabel(ADMIN, orderId, { addLabelToCart: add, purchaseAndPrint: buy }),
      createLabel(ADMIN, orderId, { addLabelToCart: add, purchaseAndPrint: buy }),
    ]);
    await createLabel(ADMIN, orderId, { addLabelToCart: add, purchaseAndPrint: buy });
    expect(results.some((r) => r.ok)).toBe(true);
    expect(await db.select().from(shipments)).toHaveLength(1);
    expect(add).toHaveBeenCalledTimes(1);
    expect(await status(orderId)).toBe("label_created");
  });

  it("deve recusar etiqueta para pedido não pago ou de retirada", async () => {
    const pickup = await paidOrder("pickup");
    expect((await createLabel(ADMIN, pickup.orderId)).ok).toBe(false);
    const { variant } = await seedVariant();
    const r = await createOrder(
      checkoutSchema.parse({
        idempotencyKey: uuidv7(),
        lines: [{ variantId: variant.id, quantity: 1 }],
        customer: { name: "Ana Souza", email: "ana@exemplo.com", phone: "21999998888", cpf: "52998224725" },
        deliveryOptionId: "me:1",
        address: {
          recipientName: "Ana Souza",
          zipCode: "20040002",
          street: "Rua A",
          number: "1",
          district: "Centro",
          city: "Rio",
          state: "RJ",
        },
        payment: { method: "pix" },
      }),
      { userId: null, ip: "1.1.1.1" },
      {
        quote: async () => [
          { serviceId: 1, name: "PAC", company: "Correios", priceCents: 2000, deliveryDays: 5 },
        ],
        createPayment: async () => ({ id: String(++seq), status: "pending", transaction_amount: 0 }),
      },
    );
    if (!r.ok) throw new Error();
    expect((await createLabel(ADMIN, r.orderId)).ok).toBe(false);
    expect(await db.select().from(shipments)).toHaveLength(0);
  });
});

describe("TO-10 reembolso", () => {
  beforeEach(async () => {
    await resetDb();
    ADMIN = await seedAdmin();
  });

  it("deve marcar reembolsado só depois que o Mercado Pago confirma", async () => {
    const o = await paidOrder();
    const refund = vi.fn(async () => ({ status: "approved" }));
    const get = vi.fn(async () => ({
      id: o.mpId,
      status: "refunded",
      transaction_amount: centsToAmount(o.totalCents),
      external_reference: o.orderId,
    }));
    const r = await cancelAndRefund(ADMIN, o.orderId, "Cliente pediu", {
      refundPayment: refund,
      getPayment: get,
      notify: false,
    });
    expect(r.ok).toBe(true);
    expect(refund).toHaveBeenCalledWith(o.mpId, `refund-${o.orderId}`);
    expect(await status(o.orderId)).toBe("refunded");
    const [p] = await db.select().from(payments);
    expect(p!.status).toBe("refunded");
    expect((await db.select().from(auditLogs)).map((a) => a.action)).toEqual(
      expect.arrayContaining(["order.cancel", "payment.refund_requested"]),
    );
  });

  it("deve manter cancelado sem marcar reembolsado quando o Mercado Pago falha", async () => {
    const o = await paidOrder();
    const r = await cancelAndRefund(ADMIN, o.orderId, "Teste", {
      refundPayment: async () => {
        throw new MercadoPagoError("fora", 503);
      },
      notify: false,
    });
    expect(r.ok).toBe(false);
    expect(await status(o.orderId)).toBe("canceled");
  });

  it("deve exigir motivo", async () => {
    const o = await paidOrder();
    expect((await cancelAndRefund(ADMIN, o.orderId, "  ", { notify: false })).ok).toBe(false);
  });
});

describe("andamento do pedido", () => {
  beforeEach(async () => {
    await resetDb();
    ADMIN = await seedAdmin();
  });

  it("deve seguir retirada: pago → pronto → entregue, e recusar enviado para retirada", async () => {
    const o = await paidOrder("pickup");
    expect((await advanceOrder(ADMIN, o.orderId, "shipped", { notify: false })).ok).toBe(false);
    expect((await advanceOrder(ADMIN, o.orderId, "ready_for_pickup", { notify: false })).ok).toBe(true);
    expect((await advanceOrder(ADMIN, o.orderId, "delivered", { notify: false })).ok).toBe(true);
    const [row] = await db.select().from(orders).where(eq(orders.id, o.orderId));
    expect(row!.deliveredAt).not.toBeNull();
  });
});
