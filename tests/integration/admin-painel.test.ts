import { eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { orderItems, orders, productImages, products, productVariants, reviews } from "@/server/db/schema";
import { centsToAmount } from "@/server/integrations/mercado-pago";
import { advanceOrder, cancelAndRefund } from "@/server/modules/admin/orders";
import { loadOrderDetail } from "@/server/modules/admin/order-detail";
import {
  addImage,
  createProduct,
  moderateReview,
  moveImageToCover,
  removeImage,
  saveVariant,
} from "@/server/modules/admin/products";
import {
  dashboard,
  getProductAdmin,
  listAudit,
  listCustomers,
  listDataRequests,
  listOrders,
  listProductsAdmin,
  listReviewsAdmin,
} from "@/server/modules/admin/queries";
import { onOrderPaid, sendOrderReceivedEmail } from "@/server/modules/notificacoes/pedidos";
import { getOrderForViewer } from "@/server/modules/pedidos/access";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { createOrder } from "@/server/modules/pedidos/create-order";
import { applyPaymentUpdate } from "@/server/modules/pedidos/payment-sync";
import { resetDb, seedAdmin, seedVariant } from "./helpers";

let ADMIN = "";
let seq = 700000;
vi.spyOn(console, "info").mockImplementation(() => {});

async function order(opts: { pay?: boolean; delivery?: "pickup" | "me:1" } = {}) {
  const { variant, product } = await seedVariant({ priceCents: 10000, stock: 5 });
  const mpId = String(++seq);
  const delivery = opts.delivery ?? "me:1";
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
      createPayment: async () => ({ id: mpId, status: "pending", transaction_amount: 0 }),
    },
  );
  if (!r.ok) throw new Error(r.message);
  const [o] = await db.select().from(orders).where(eq(orders.id, r.orderId));
  if (opts.pay !== false)
    await applyPaymentUpdate({
      id: mpId,
      status: "approved",
      transaction_amount: centsToAmount(o!.totalCents),
      external_reference: o!.id,
    });
  return { order: o!, mpId, product, variant, accessToken: r.accessToken };
}

beforeEach(async () => {
  await resetDb();
  ADMIN = await seedAdmin();
});

describe("ADM-01..06 consultas do painel", () => {
  it("deve resumir pedidos, vendas e estoque baixo", async () => {
    await order();
    await order({ pay: false });
    const d = await dashboard();
    expect(d).toMatchObject({ toShip: 1, awaiting: 1 });
    expect(d.month.total).toBe(12000);
    expect((await listOrders("a-enviar")).length).toBe(1);
    expect((await listOrders("awaiting_payment")).length).toBe(1);
    expect((await listOrders(undefined)).length).toBe(2);
    expect((await listOrders("revisar")).length).toBe(0);
    const products = await listProductsAdmin();
    expect(products.length).toBe(2);
    expect(await getProductAdmin(products[0]!.id)).not.toBeNull();
    expect(await getProductAdmin(uuidv7())).toBeNull();
    expect(Array.isArray(await listCustomers())).toBe(true);
    expect(Array.isArray(await listDataRequests())).toBe(true);
    expect((await listAudit()).length).toBeGreaterThanOrEqual(0);
  });

  it("deve carregar o detalhe completo do pedido", async () => {
    const { order: o } = await order();
    const view = await loadOrderDetail(o.id);
    expect(view?.items).toHaveLength(1);
    expect(view?.events.map((e) => e.toStatus)).toEqual(["awaiting_payment", "paid"]);
    expect(await loadOrderDetail(uuidv7())).toBeNull();
  });
});

describe("TO-07 TO-08 leitura do pedido pela cliente", () => {
  it("deve abrir com o token do link e negar sem ele ou com ID inválido", async () => {
    const { order: o, accessToken } = await order();
    expect(await getOrderForViewer(o.id, { userId: null, token: accessToken })).not.toBeNull();
    expect(await getOrderForViewer(o.id, { userId: null, token: "errado" })).toBeNull();
    expect(await getOrderForViewer("nao-e-uuid", { userId: null, token: accessToken })).toBeNull();
  });
});

describe("andamento por transportadora e cancelamentos", () => {
  it("deve recusar enviado sem etiqueta e cancelar pedido aguardando pagamento sem reembolso", async () => {
    const paid = await order();
    expect((await advanceOrder(ADMIN, paid.order.id, "shipped", { notify: false })).ok).toBe(false);
    await db.update(orders).set({ status: "label_created" }).where(eq(orders.id, paid.order.id));
    expect(
      (await advanceOrder(ADMIN, paid.order.id, "shipped", { trackingCode: "BR123", notify: false })).ok,
    ).toBe(true);
    expect((await advanceOrder(ADMIN, paid.order.id, "delivered")).ok).toBe(true);

    const waiting = await order({ pay: false });
    expect((await cancelAndRefund(ADMIN, waiting.order.id, "Cliente desistiu", { notify: false })).ok).toBe(
      true,
    );
    expect((await db.select().from(orders).where(eq(orders.id, waiting.order.id)))[0]!.status).toBe(
      "canceled",
    );
    expect((await cancelAndRefund(ADMIN, uuidv7(), "x")).ok).toBe(false);
  });

  it("deve marcar revisão quando há contestação ou reembolso feito fora do painel", async () => {
    const a = await order();
    await applyPaymentUpdate({
      id: a.mpId,
      status: "charged_back",
      transaction_amount: centsToAmount(a.order.totalCents),
      external_reference: a.order.id,
    });
    expect((await db.select().from(orders).where(eq(orders.id, a.order.id)))[0]!.needsReview).toBe(true);
    const b = await order();
    await applyPaymentUpdate({
      id: b.mpId,
      status: "refunded",
      transaction_amount: centsToAmount(b.order.totalCents),
      external_reference: b.order.id,
    });
    expect((await db.select().from(orders).where(eq(orders.id, b.order.id)))[0]).toMatchObject({
      status: "paid",
      needsReview: true,
    });
  });
});

describe("cadastro de véus pelo painel", () => {
  it("deve criar véu, variação com estoque inicial, fotos e capa", async () => {
    process.env.NEXT_PUBLIC_IMAGES_URL = "https://fotos.durvaveus.com.br";
    const { category } = await seedVariant();
    const created = await createProduct(ADMIN, {
      categoryId: category.id,
      name: "Véu Novo Teste",
      description: "",
      careInstructions: "",
      seoTitle: null,
      seoDescription: null,
      isPublished: false,
    });
    expect(created.ok).toBe(true);
    expect(
      (
        await createProduct(ADMIN, {
          categoryId: category.id,
          name: "Véu Novo Teste",
          description: "",
          careInstructions: "",
          seoTitle: null,
          seoDescription: null,
          isPublished: false,
        })
      ).ok,
    ).toBe(false);
    const id = created.id!;
    const v = {
      color: "Branco",
      size: "Único",
      sku: "NOVO-1",
      priceCents: 9990,
      initialStock: 4,
      weightGrams: 100,
      lengthCm: 20,
      widthCm: 20,
      heightCm: 2,
      isActive: true,
    };
    expect((await saveVariant(ADMIN, id, v)).ok).toBe(true);
    expect((await saveVariant(ADMIN, id, { ...v, sku: "NOVO-1" })).ok).toBe(false);
    const [variant] = await db.select().from(productVariants).where(eq(productVariants.productId, id));
    expect(variant!.stock).toBe(4);
    expect(
      (await saveVariant(ADMIN, id, { ...v, id: variant!.id, priceCents: 10990, initialStock: undefined }))
        .ok,
    ).toBe(true);

    expect((await addImage(ADMIN, id, "https://mal.com/x.jpg", "x")).ok).toBe(false);
    await addImage(ADMIN, id, "https://fotos.durvaveus.com.br/veus/a.jpg", "Frente");
    await addImage(ADMIN, id, "https://fotos.durvaveus.com.br/veus/b.jpg", "");
    const imgs = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(productImages.sortOrder);
    await moveImageToCover(ADMIN, imgs[1]!.id);
    const after = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(productImages.sortOrder);
    expect(after[0]!.url).toContain("b.jpg");
    expect(await removeImage(ADMIN, after[0]!.id)).not.toBeNull();
    expect(await db.select().from(products).where(eq(products.id, id))).toHaveLength(1);
  });

  it("RN-07-002 deve aprovar avaliação e removê-la a pedido da cliente", async () => {
    const { order: o, product } = await order();
    await db.update(orders).set({ status: "delivered" }).where(eq(orders.id, o.id));
    const [item] = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    const [r] = await db
      .insert(reviews)
      .values({
        orderId: o.id,
        productId: item!.productId,
        rating: 5,
        text: "Muito bonito o véu",
        displayName: "Maria S.",
        photoUrl: "https://fotos/x.jpg",
      })
      .returning();
    expect((await moderateReview(ADMIN, r!.id, "approved")).ok).toBe(true);
    expect((await listReviewsAdmin("approved")).length).toBe(1);
    await moderateReview(ADMIN, r!.id, "removed");
    const [removed] = await db.select().from(reviews).where(eq(reviews.id, r!.id));
    expect(removed).toMatchObject({ status: "removed", photoUrl: null });
    expect((await moderateReview(ADMIN, uuidv7(), "approved")).ok).toBe(false);
    expect(product.id).toBeTruthy();
  });
});

describe("RN-08-003 avisos do pedido", () => {
  it("deve enviar e-mails e aviso sem quebrar quando o envio falha", async () => {
    const { order: o, accessToken } = await order();
    await expect(sendOrderReceivedEmail(o, accessToken)).resolves.toBeUndefined();
    await expect(onOrderPaid(o.id)).resolves.toBeUndefined();
    await expect(onOrderPaid(uuidv7())).resolves.toBeUndefined();
  });
});

describe("runbook: webhook perdido", () => {
  it("deve aplicar a aprovação ao reconsultar e não repetir efeito", async () => {
    const { resyncPayment } = await import("@/server/modules/admin/orders");
    const w = await order({ pay: false });
    const mp = {
      id: w.mpId,
      status: "approved",
      transaction_amount: centsToAmount(w.order.totalCents),
      external_reference: w.order.id,
    };
    const onPaid = vi.fn(async () => {});
    expect(await resyncPayment(ADMIN, w.order.id, { getPayment: async () => mp, onPaid })).toMatchObject({
      ok: true,
      message: "Situação atualizada.",
    });
    expect(
      (await resyncPayment(ADMIN, w.order.id, { getPayment: async () => mp, onPaid })).message,
    ).toContain("Sem mudança");
    expect(onPaid).toHaveBeenCalledTimes(1);
    expect((await db.select().from(orders).where(eq(orders.id, w.order.id)))[0]!.status).toBe("paid");
  });
});

describe("ADM-02 busca de pedidos", () => {
  it("deve achar por número ou por nome", async () => {
    const { order: o } = await order();
    expect((await listOrders(undefined, 100, String(o.orderNumber))).map((r) => r.id)).toEqual([o.id]);
    expect((await listOrders(undefined, 100, "maria")).length).toBe(1);
    expect((await listOrders(undefined, 100, "ninguem")).length).toBe(0);
  });
});
