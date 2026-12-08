import { count, eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { consents, orderItems, orders, payments } from "@/server/db/schema";
import type { MpPayment } from "@/server/integrations/mercado-pago";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { createOrder } from "@/server/modules/pedidos/create-order";
import { resetDb, seedVariant } from "./helpers";

const ctx = { userId: null, ip: "203.0.113.1" };
const address = {
  recipientName: "Maria Silva",
  zipCode: "20040-002",
  street: "Rua Primeiro de Março",
  number: "10",
  district: "Centro",
  city: "Rio de Janeiro",
  state: "RJ",
};
const quote = vi.fn(async () => [
  { serviceId: 1, name: "PAC", company: "Correios", priceCents: 2510, deliveryDays: 8 },
]);
let mpSeq = 100000;
const mpPending = (status = "pending"): MpPayment => ({
  id: String(++mpSeq),
  status,
  status_detail: status === "rejected" ? "cc_rejected_other_reason" : "pending_waiting_transfer",
  transaction_amount: 0,
  point_of_interaction: { transaction_data: { qr_code: "000201PIX", qr_code_base64: "aGVsbG8=" } },
});

function input(variantId: string, extra: Record<string, unknown> = {}) {
  return checkoutSchema.parse({
    idempotencyKey: uuidv7(),
    lines: [{ variantId, quantity: 2 }],
    customer: {
      name: "Maria Silva",
      email: "maria@exemplo.com",
      phone: "(21) 99999-8888",
      cpf: "529.982.247-25",
    },
    deliveryOptionId: "me:1",
    address,
    giftWrap: true,
    giftMessage: "Para você, com carinho",
    newsletter: false,
    payment: { method: "pix" },
    ...extra,
  });
}

describe("criação do pedido", () => {
  beforeEach(async () => {
    await resetDb();
    quote.mockClear();
    process.env.GIFT_WRAP_CENTS = "800";
  });

  it("TO-01 TO-11 deve gravar valores calculados no servidor (itens + frete + presente)", async () => {
    const { variant } = await seedVariant({ priceCents: 18990 });
    const createPayment = vi.fn(async () => mpPending());
    const res = await createOrder(input(variant.id), ctx, { quote, createPayment });
    expect(res.ok).toBe(true);
    const [o] = await db.select().from(orders);
    expect(o).toMatchObject({
      itemsSubtotalCents: 37980,
      shippingCents: 2510,
      giftWrapCents: 800,
      totalCents: 41290,
      status: "awaiting_payment",
      shippingServiceName: "Correios PAC",
    });
    const [p] = await db.select().from(payments);
    expect(p).toMatchObject({ amountCents: 41290, pixQrCode: "000201PIX", status: "pending" });
    expect(createPayment).toHaveBeenCalledWith(
      expect.objectContaining({ amountCents: 41290, orderId: o!.id }),
    );
  });

  it("TO-01 TO-09 deve recusar campos de preço, total ou cartão vindos do navegador", () => {
    const base = {
      idempotencyKey: uuidv7(),
      lines: [{ variantId: uuidv7(), quantity: 1 }],
      customer: { name: "Maria Silva", email: "m@e.com", phone: "21999998888", cpf: "52998224725" },
      deliveryOptionId: "pickup",
      payment: { method: "pix" },
    };
    expect(checkoutSchema.safeParse(base).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...base, totalCents: 1 }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, shippingCents: 0 }).success).toBe(false);
    expect(
      checkoutSchema.safeParse({ ...base, lines: [{ variantId: uuidv7(), quantity: 1, priceCents: 1 }] })
        .success,
    ).toBe(true);
    const card = { method: "card", token: "tok_abcdefghij", paymentMethodId: "visa", installments: 1 };
    expect(checkoutSchema.safeParse({ ...base, payment: card }).success).toBe(true);
    expect(
      checkoutSchema.safeParse({ ...base, payment: { ...card, cardNumber: "4111111111111111" } }).success,
    ).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, payment: { ...card, securityCode: "123" } }).success).toBe(
      false,
    );
  });

  it("TO-03 deve usar o frete recotado no servidor e recusar opção que não existe mais", async () => {
    const { variant } = await seedVariant();
    const res = await createOrder(input(variant.id, { deliveryOptionId: "me:99" }), ctx, {
      quote,
      createPayment: async () => mpPending(),
    });
    expect(res).toMatchObject({ ok: false, code: "shipping_changed" });
    expect(quote).toHaveBeenCalledWith("20040002", expect.any(Array));
    expect((await db.select({ n: count() }).from(orders))[0]!.n).toBe(0);
  });

  it("RN-04-003 deve gravar retirada sem frete e sem endereço", async () => {
    const { variant } = await seedVariant({ priceCents: 10000 });
    await createOrder(
      input(variant.id, { deliveryOptionId: "pickup", address: undefined, giftWrap: false }),
      ctx,
      {
        quote,
        createPayment: async () => mpPending(),
      },
    );
    const [o] = await db.select().from(orders);
    expect(o).toMatchObject({
      shippingMethod: "pickup",
      shippingCents: 0,
      shippingAddress: null,
      totalCents: 20000,
    });
    expect(quote).not.toHaveBeenCalled();
  });

  it("TO-12 deve criar um só pedido e uma só cobrança quando o mesmo envio chega duas vezes", async () => {
    const { variant } = await seedVariant();
    const createPayment = vi.fn(async () => mpPending());
    const data = input(variant.id);
    const [a, b] = await Promise.all([
      createOrder(data, ctx, { quote, createPayment }),
      createOrder(data, ctx, { quote, createPayment }),
    ]);
    const c = await createOrder(data, ctx, { quote, createPayment });
    expect(a.ok && b.ok && c.ok).toBe(true);
    if (a.ok && b.ok && c.ok) expect(new Set([a.orderId, b.orderId, c.orderId]).size).toBe(1);
    expect((await db.select({ n: count() }).from(orders))[0]!.n).toBe(1);
    expect((await db.select({ n: count() }).from(orderItems))[0]!.n).toBe(1);
    expect(createPayment).toHaveBeenCalledTimes(1);
  });

  it("RN-05-004 deve recusar quando o estoque não cobre a quantidade", async () => {
    const { variant } = await seedVariant({ stock: 1 });
    const res = await createOrder(input(variant.id), ctx, { quote, createPayment: async () => mpPending() });
    expect(res).toMatchObject({ ok: false, code: "cart_problem" });
  });

  it("deve cancelar o pedido quando o cartão é recusado na hora", async () => {
    const { variant } = await seedVariant();
    const res = await createOrder(
      input(variant.id, {
        payment: { method: "card", token: "tok_abcdefghij", paymentMethodId: "visa", installments: 3 },
      }),
      ctx,
      { quote, createPayment: async () => mpPending("rejected") },
    );
    expect(res).toMatchObject({ ok: true, status: "canceled" });
    const [p] = await db.select().from(payments);
    expect(p).toMatchObject({ status: "rejected", installments: 3 });
  });

  it("não deve marcar pago mesmo quando o cartão volta aprovado (só o webhook confirma, RN-03-001)", async () => {
    const { variant } = await seedVariant();
    await createOrder(
      input(variant.id, {
        payment: { method: "card", token: "tok_abcdefghij", paymentMethodId: "visa", installments: 1 },
      }),
      ctx,
      { quote, createPayment: async () => mpPending("approved") },
    );
    const [o] = await db.select().from(orders);
    expect(o!.status).toBe("awaiting_payment");
  });

  it("RN-02-006 deve registrar consentimento só quando a caixa de novidades é marcada", async () => {
    const { variant } = await seedVariant({ stock: 10 });
    await createOrder(input(variant.id), ctx, { quote, createPayment: async () => mpPending() });
    expect(await db.select().from(consents)).toHaveLength(0);
    await createOrder(input(variant.id, { newsletter: true }), ctx, {
      quote,
      createPayment: async () => mpPending(),
    });
    const rows = await db.select().from(consents).where(eq(consents.type, "newsletter"));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.ipHash).not.toContain("203.0.113.1");
  });
});
