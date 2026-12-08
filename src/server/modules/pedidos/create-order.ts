import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import {
  consents,
  orderEvents,
  orderItems,
  orders,
  payments,
  type AddressSnapshot,
} from "@/server/db/schema";
import { commerce } from "@/lib/config";
import { orderTotal } from "@/lib/money";
import { site } from "@/lib/site";
import { hashIp, randomToken, sha256 } from "@/server/lib/crypto";
import { createPayment, MercadoPagoError, type MpPayment } from "@/server/integrations/mercado-pago";
import { quoteMelhorEnvio } from "@/server/modules/frete/melhor-envio";
import type { CheckoutInput } from "./checkout-schema";
import { deliveryOptions, priceCart } from "./pricing";
import { transitionOrder } from "./states";

export type CheckoutQuoteInput = {
  lines: CheckoutInput["lines"];
  deliveryOptionId: string;
  zipCode?: string;
  giftWrap: boolean;
};

/** Cálculo único do checkout (resumo na tela e criação do pedido usam o mesmo código): RN-02-002, RN-04-002. */
export async function computeCheckout(input: CheckoutQuoteInput, quote?: typeof quoteMelhorEnvio) {
  const cart = await priceCart(input.lines);
  if (cart.problems.length > 0 || cart.lines.length === 0) {
    return {
      ok: false as const,
      code: "cart_problem" as const,
      message: "Alguns itens mudaram de estoque. Revise o carrinho.",
    };
  }
  let shipping = {
    shippingCents: 0,
    serviceId: null as number | null,
    serviceName: "Retirada em mãos",
    deliveryDays: null as number | null,
  };
  if (input.deliveryOptionId !== "pickup") {
    if (!input.zipCode)
      return { ok: false as const, code: "shipping_changed" as const, message: "Informe o CEP de entrega." };
    const result = await deliveryOptions(input.zipCode, cart.lines, quote);
    if (result.shippingUnavailable) {
      return {
        ok: false as const,
        code: "shipping_unavailable" as const,
        message: "Não conseguimos cotar a entrega agora. Tente de novo ou escolha retirada.",
      };
    }
    const chosen = result.options.find((o) => o.id === input.deliveryOptionId);
    if (!chosen || chosen.kind !== "melhor_envio") {
      return {
        ok: false as const,
        code: "shipping_changed" as const,
        message: "A opção de entrega mudou. Escolha o frete de novo.",
      };
    }
    shipping = {
      shippingCents: chosen.priceCents,
      serviceId: chosen.serviceId,
      serviceName: chosen.name,
      deliveryDays: chosen.deliveryDays,
    };
  }
  const amounts = {
    itemsSubtotalCents: cart.subtotalCents,
    shippingCents: shipping.shippingCents,
    giftWrapCents: input.giftWrap ? commerce.giftWrapCents : 0,
    discountCents: 0,
  };
  return { ok: true as const, cart, shipping, amounts, totalCents: orderTotal(amounts) };
}

export type CreateOrderDeps = {
  quote?: typeof quoteMelhorEnvio;
  createPayment?: typeof createPayment;
  now?: () => Date;
};

export type CreateOrderResult =
  | {
      ok: true;
      orderId: string;
      accessToken: string;
      status: "awaiting_payment" | "canceled";
      paymentError?: string;
      /** true só na primeira criação (repetições do mesmo envio voltam false). */
      created: boolean;
    }
  | {
      ok: false;
      code: "cart_problem" | "shipping_changed" | "shipping_unavailable" | "payment_failed";
      message: string;
    };

const GUEST_LINK_DAYS = 60;

/**
 * Cria o pedido (RN-02-001..007, RN-04-002). Todo valor é recalculado aqui (TO-01, TO-03).
 * A transação do banco fecha antes da chamada ao Mercado Pago (CLAUDE.md §4.1 item 11).
 */
export async function createOrder(
  input: CheckoutInput,
  ctx: { userId: string | null; ip: string },
  deps: CreateOrderDeps = {},
): Promise<CreateOrderResult> {
  const now = deps.now?.() ?? new Date();

  // Idempotência (RN-02-005, TO-12): o mesmo envio devolve o mesmo pedido.
  const [existing] = await db.select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey));
  if (existing) return resumeExisting(existing, input, deps, now);

  if (input.payment.method === "card" && input.payment.installments > commerce.maxInstallments) {
    return {
      ok: false,
      code: "payment_failed",
      message: `Parcelamento máximo: ${commerce.maxInstallments}x.`,
    };
  }

  const q = await computeCheckout(
    {
      lines: input.lines,
      deliveryOptionId: input.deliveryOptionId,
      zipCode: input.address?.zipCode,
      giftWrap: input.giftWrap,
    },
    deps.quote,
  );
  if (!q.ok) return q;
  const { cart, amounts, totalCents, shipping } = q;
  const {
    serviceId: shippingServiceId,
    serviceName: shippingServiceName,
    deliveryDays: shippingDeliveryDays,
  } = shipping;
  const address: AddressSnapshot | null = input.deliveryOptionId === "pickup" ? null : input.address!;
  const accessToken = randomToken();
  const pixExpiresAt = new Date(now.getTime() + commerce.pixExpirationMinutes * 60_000);

  const created = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        userId: ctx.userId,
        paymentMethod: input.payment.method,
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        customerCpf: input.customer.cpf,
        shippingAddress: address,
        shippingMethod: input.deliveryOptionId === "pickup" ? "pickup" : "melhor_envio",
        shippingServiceId,
        shippingServiceName,
        shippingDeliveryDays,
        giftMessage: input.giftWrap ? input.giftMessage : undefined,
        ...amounts,
        totalCents,
        idempotencyKey: input.idempotencyKey,
        guestAccessTokenHash: sha256(accessToken),
        guestAccessExpiresAt: new Date(now.getTime() + GUEST_LINK_DAYS * 86_400_000),
      })
      .onConflictDoNothing({ target: orders.idempotencyKey })
      .returning();
    if (!order) return null; // envio simultâneo com a mesma chave: o outro venceu

    await tx.insert(orderItems).values(
      cart.lines.map((l) => ({
        orderId: order.id,
        variantId: l.variantId,
        productId: l.productId,
        productName: l.productName,
        variantLabel: l.variantLabel,
        unitPriceCents: l.unitPriceCents,
        quantity: l.quantity,
        lineTotalCents: l.lineTotalCents,
      })),
    );
    await tx
      .insert(orderEvents)
      .values({ orderId: order.id, toStatus: "awaiting_payment", actor: "customer" });
    const [payment] = await tx
      .insert(payments)
      .values({
        orderId: order.id,
        method: input.payment.method,
        amountCents: totalCents,
        installments: input.payment.method === "card" ? input.payment.installments : 1,
        pixExpiresAt: input.payment.method === "pix" ? pixExpiresAt : null,
      })
      .returning();
    if (input.newsletter) {
      await tx.insert(consents).values({
        userId: ctx.userId,
        email: input.customer.email,
        type: "newsletter",
        granted: true,
        policyVersion: commerce.policyVersion,
        ipHash: hashIp(ctx.ip),
      });
    }
    return { order, payment: payment! };
  });

  if (!created) {
    const [winner] = await db.select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey));
    return resumeExisting(winner!, input, deps, now);
  }

  const paymentError = await startPayment(created.order, created.payment.id, input, deps, pixExpiresAt);
  const [fresh] = await db
    .select({ status: orders.status })
    .from(orders)
    .where(eq(orders.id, created.order.id));
  return {
    ok: true,
    orderId: created.order.id,
    accessToken,
    status: fresh!.status === "canceled" ? "canceled" : "awaiting_payment",
    paymentError,
    created: true,
  };
}

/** Repetição do mesmo envio: não cria nada novo; gira o token de acesso e tenta o pagamento se ele não começou. */
async function resumeExisting(
  order: typeof orders.$inferSelect,
  input: CheckoutInput,
  deps: CreateOrderDeps,
  now: Date,
): Promise<CreateOrderResult> {
  if (order.customerEmail !== input.customer.email) {
    return {
      ok: false,
      code: "payment_failed",
      message: "Envio repetido com dados diferentes. Recarregue a página.",
    };
  }
  const accessToken = randomToken();
  await db
    .update(orders)
    .set({ guestAccessTokenHash: sha256(accessToken) })
    .where(eq(orders.id, order.id));
  const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
  let paymentError: string | undefined;
  if (
    payment &&
    !payment.providerPaymentId &&
    payment.status === "pending" &&
    order.status === "awaiting_payment"
  ) {
    const expiresAt =
      payment.pixExpiresAt ?? new Date(now.getTime() + commerce.pixExpirationMinutes * 60_000);
    paymentError = await startPayment(order, payment.id, input, deps, expiresAt);
  }
  const [fresh] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, order.id));
  return {
    ok: true,
    orderId: order.id,
    accessToken,
    status: fresh!.status === "canceled" ? "canceled" : "awaiting_payment",
    paymentError,
    created: false,
  };
}

/** Chama o Mercado Pago fora da transação. Nunca marca `paid` aqui: só o webhook confirma (RN-03-001). */
async function startPayment(
  order: typeof orders.$inferSelect,
  paymentId: string,
  input: CheckoutInput,
  deps: CreateOrderDeps,
  pixExpiresAt: Date,
): Promise<string | undefined> {
  const [firstName, ...rest] = order.customerName.split(" ");
  const notificationUrl = site.url.startsWith("https://")
    ? `${site.url}/api/webhooks/mercado-pago`
    : undefined;
  let mp: MpPayment;
  try {
    mp = await (deps.createPayment ?? createPayment)({
      orderId: order.id,
      amountCents: order.totalCents,
      description: `Pedido ${order.orderNumber} — Durva Véus`,
      payer: {
        email: order.customerEmail,
        firstName: firstName!,
        lastName: rest.join(" "),
        cpf: order.customerCpf,
      },
      notificationUrl,
      ...(input.payment.method === "pix"
        ? { method: "pix" as const, expiresAt: pixExpiresAt }
        : {
            method: "card" as const,
            token: input.payment.token,
            paymentMethodId: input.payment.paymentMethodId,
            issuerId: input.payment.issuerId,
            installments: input.payment.installments,
          }),
    });
  } catch (err) {
    if (err instanceof MercadoPagoError)
      return "Não foi possível iniciar o pagamento. Tente de novo em instantes.";
    throw err;
  }

  const rejected = mp.status === "rejected" || mp.status === "cancelled";
  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({
        providerPaymentId: mp.id,
        statusDetail: mp.status_detail ?? null,
        pixQrCode: mp.point_of_interaction?.transaction_data?.qr_code ?? null,
        pixQrCodeBase64: mp.point_of_interaction?.transaction_data?.qr_code_base64 ?? null,
        ...(rejected ? { status: "rejected" as const } : {}),
      })
      .where(eq(payments.id, paymentId));
    if (rejected) {
      await transitionOrder(tx, {
        orderId: order.id,
        from: "awaiting_payment",
        to: "canceled",
        actor: "system",
        note: "Cartão recusado",
      });
    }
  });
  return rejected
    ? "O pagamento foi recusado. Confira os dados do cartão ou tente outra forma de pagamento."
    : undefined;
}
