import { createHmac } from "node:crypto";
import { eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { orderEvents, orders, payments, productVariants, webhookEvents } from "@/server/db/schema";
import { centsToAmount, type MpPayment } from "@/server/integrations/mercado-pago";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { createOrder } from "@/server/modules/pedidos/create-order";
import { handleMercadoPagoWebhook } from "@/server/modules/pedidos/webhook";
import { resetDb, seedVariant } from "./helpers";

const SECRET = "segredo-webhook";
let seq = 500000;

function signedRequest(
  dataId: string,
  opts: { secret?: string; action?: string; notificationId?: string } = {},
) {
  const ts = Math.floor(Date.now() / 1000);
  const requestId = uuidv7();
  const v1 = createHmac("sha256", opts.secret ?? SECRET)
    .update(`id:${dataId};request-id:${requestId};ts:${ts};`)
    .digest("hex");
  return new Request(`http://localhost/api/webhooks/mercado-pago?data.id=${dataId}&type=payment`, {
    method: "POST",
    headers: {
      "x-signature": `ts=${ts},v1=${v1}`,
      "x-request-id": requestId,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      id: opts.notificationId ?? uuidv7(),
      type: "payment",
      action: opts.action ?? "payment.updated",
      data: { id: dataId },
    }),
  });
}

async function placeOrder(stock = 5, quantity = 2) {
  const { variant } = await seedVariant({ priceCents: 10000, stock });
  const mpId = String(++seq);
  const res = await createOrder(
    checkoutSchema.parse({
      idempotencyKey: uuidv7(),
      lines: [{ variantId: variant.id, quantity }],
      customer: { name: "Maria Silva", email: "maria@exemplo.com", phone: "21999998888", cpf: "52998224725" },
      deliveryOptionId: "pickup",
      payment: { method: "pix" },
    }),
    { userId: null, ip: "1.1.1.1" },
    { createPayment: async () => ({ id: mpId, status: "pending", transaction_amount: 0 }) },
  );
  if (!res.ok) throw new Error(res.message);
  return { orderId: res.orderId, mpId, variantId: variant.id, totalCents: 10000 * quantity };
}

const mp = (
  o: { orderId: string; mpId: string; totalCents: number },
  status: string,
  extra: Partial<MpPayment> = {},
): MpPayment => ({
  id: o.mpId,
  status,
  status_detail: null,
  transaction_amount: centsToAmount(o.totalCents),
  external_reference: o.orderId,
  ...extra,
});

async function orderStatus(id: string) {
  const [o] = await db.select().from(orders).where(eq(orders.id, id));
  return o!;
}
async function stockOf(id: string) {
  const [v] = await db.select().from(productVariants).where(eq(productVariants.id, id));
  return v!.stock;
}

describe("webhook do Mercado Pago", () => {
  beforeEach(resetDb);

  it("TO-02 deve rejeitar assinatura inválida sem consultar a API nem mudar nada", async () => {
    const o = await placeOrder();
    const getPayment = vi.fn(async () => mp(o, "approved"));
    const res = await handleMercadoPagoWebhook(signedRequest(o.mpId, { secret: "errado" }), {
      secret: SECRET,
      getPayment,
    });
    expect(res.status).toBe(401);
    expect(getPayment).not.toHaveBeenCalled();
    expect((await orderStatus(o.orderId)).status).toBe("awaiting_payment");
    expect(await db.select().from(webhookEvents)).toHaveLength(0);
  });

  it("RN-03-001 deve marcar pago, baixar estoque e avisar quando a API confirma aprovado", async () => {
    const o = await placeOrder(5, 2);
    const onPaid = vi.fn(async () => {});
    const res = await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      secret: SECRET,
      getPayment: async () => mp(o, "approved"),
      onPaid,
    });
    expect(res.status).toBe(200);
    const order = await orderStatus(o.orderId);
    expect(order.status).toBe("paid");
    expect(order.paidAt).not.toBeNull();
    expect(await stockOf(o.variantId)).toBe(3);
    expect(onPaid).toHaveBeenCalledWith(o.orderId);
    const [p] = await db.select().from(payments);
    expect(p!.status).toBe("approved");
  });

  it("deve ignorar quando o valor confirmado pela API difere do pedido", async () => {
    const o = await placeOrder();
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      secret: SECRET,
      getPayment: async () => mp(o, "approved", { transaction_amount: 1 }),
      onPaid: async () => {},
    });
    expect((await orderStatus(o.orderId)).status).toBe("awaiting_payment");
  });

  it("deve ignorar quando a referência aponta outro pedido", async () => {
    const o = await placeOrder();
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      secret: SECRET,
      getPayment: async () => mp(o, "approved", { external_reference: uuidv7() }),
      onPaid: async () => {},
    });
    expect((await orderStatus(o.orderId)).status).toBe("awaiting_payment");
  });

  it("TO-04 deve aplicar uma vez só quando o mesmo evento chega repetido ou junto", async () => {
    const o = await placeOrder(5, 2);
    const onPaid = vi.fn(async () => {});
    const deps = { secret: SECRET, getPayment: async () => mp(o, "approved"), onPaid };
    await Promise.all([
      handleMercadoPagoWebhook(signedRequest(o.mpId, { notificationId: "n1" }), deps),
      handleMercadoPagoWebhook(signedRequest(o.mpId, { notificationId: "n2" }), deps),
    ]);
    await handleMercadoPagoWebhook(signedRequest(o.mpId, { notificationId: "n1" }), deps);
    expect(await stockOf(o.variantId)).toBe(3);
    expect(onPaid).toHaveBeenCalledTimes(1);
    const events = await db.select().from(orderEvents).where(eq(orderEvents.toStatus, "paid"));
    expect(events).toHaveLength(1);
  });

  it("TO-04 não deve regredir: evento atrasado de pendente/recusado depois de pago não muda nada", async () => {
    const o = await placeOrder();
    const deps = { secret: SECRET, onPaid: async () => {} };
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      ...deps,
      getPayment: async () => mp(o, "approved"),
    });
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      ...deps,
      getPayment: async () => mp(o, "rejected"),
    });
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      ...deps,
      getPayment: async () => mp(o, "pending"),
    });
    expect((await orderStatus(o.orderId)).status).toBe("paid");
  });

  it("TO-05 deve baixar só uma vez a última unidade quando dois pedidos são pagos juntos", async () => {
    const { variant } = await seedVariant({ priceCents: 10000, stock: 1 });
    const place = async () => {
      const mpId = String(++seq);
      const r = await createOrder(
        checkoutSchema.parse({
          idempotencyKey: uuidv7(),
          lines: [{ variantId: variant.id, quantity: 1 }],
          customer: { name: "Ana Souza", email: "ana@exemplo.com", phone: "21999998888", cpf: "52998224725" },
          deliveryOptionId: "pickup",
          payment: { method: "pix" },
        }),
        { userId: null, ip: "1.1.1.1" },
        { createPayment: async () => ({ id: mpId, status: "pending", transaction_amount: 0 }) },
      );
      if (!r.ok) throw new Error(r.message);
      return { orderId: r.orderId, mpId, totalCents: 10000 };
    };
    const a = await place();
    const b = await place();
    await Promise.all(
      [a, b].map((o) =>
        handleMercadoPagoWebhook(signedRequest(o.mpId), {
          secret: SECRET,
          getPayment: async () => mp(o, "approved"),
          onPaid: async () => {},
        }),
      ),
    );
    expect(await stockOf(variant.id)).toBe(0);
    const reviewed = [await orderStatus(a.orderId), await orderStatus(b.orderId)];
    expect(reviewed.every((r) => r.status === "paid")).toBe(true);
    expect(reviewed.filter((r) => r.needsReview)).toHaveLength(1);
  });

  it("deve cancelar quando o Pix expira", async () => {
    const o = await placeOrder();
    await handleMercadoPagoWebhook(signedRequest(o.mpId), {
      secret: SECRET,
      getPayment: async () => mp(o, "cancelled", { status_detail: "expired" }),
    });
    expect((await orderStatus(o.orderId)).status).toBe("canceled");
    const [p] = await db.select().from(payments);
    expect(p!.status).toBe("expired");
  });

  it("deve responder 502 e permitir nova tentativa quando a API do Mercado Pago falha", async () => {
    const o = await placeOrder();
    const { MercadoPagoError } = await import("@/server/integrations/mercado-pago");
    const req = () => signedRequest(o.mpId, { notificationId: "same" });
    const fail = await handleMercadoPagoWebhook(req(), {
      secret: SECRET,
      getPayment: async () => {
        throw new MercadoPagoError("fora", 503);
      },
    });
    expect(fail.status).toBe(502);
    const ok = await handleMercadoPagoWebhook(req(), {
      secret: SECRET,
      getPayment: async () => mp(o, "approved"),
      onPaid: async () => {},
    });
    expect(ok.status).toBe(200);
    expect((await orderStatus(o.orderId)).status).toBe("paid");
  });
});

describe("RN-03-003 expiração do Pix", () => {
  beforeEach(resetDb);

  it("deve cancelar Pix vencido que continua pendente no Mercado Pago", async () => {
    const o = await placeOrder();
    const { expireStalePix } = await import("@/server/modules/pedidos/expire-pix");
    const later = new Date(Date.now() + 2 * 3600_000);
    const r = await expireStalePix({ now: later, getPayment: async () => mp(o, "pending") });
    expect(r.canceled).toBe(1);
    expect((await orderStatus(o.orderId)).status).toBe("canceled");
  });

  it("deve aplicar aprovação perdida em vez de cancelar", async () => {
    const o = await placeOrder();
    const { expireStalePix } = await import("@/server/modules/pedidos/expire-pix");
    const later = new Date(Date.now() + 2 * 3600_000);
    const r = await expireStalePix({ now: later, getPayment: async () => mp(o, "approved") });
    expect(r).toMatchObject({ canceled: 0, synced: 1 });
    expect((await orderStatus(o.orderId)).status).toBe("paid");
  });

  it("não deve mexer em Pix ainda dentro do prazo", async () => {
    await placeOrder();
    const { expireStalePix } = await import("@/server/modules/pedidos/expire-pix");
    expect(
      (
        await expireStalePix({
          getPayment: async () => {
            throw new Error("não deveria chamar");
          },
        })
      ).checked,
    ).toBe(0);
  });
});
