import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders, payments, type OrderStatus } from "@/server/db/schema";
import { getPayment, MercadoPagoError, refundPayment } from "@/server/integrations/mercado-pago";
import { sendOrderStatusEmail } from "@/server/modules/notificacoes/pedidos";
import { applyPaymentUpdate } from "@/server/modules/pedidos/payment-sync";
import { transitionOrder } from "@/server/modules/pedidos/states";
import { audit } from "./audit";

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string };

type Deps = { refundPayment?: typeof refundPayment; getPayment?: typeof getPayment; notify?: boolean };

async function loadOrder(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  return order ?? null;
}

/** Ações simples de andamento: pronto para retirada, retirado/entregue, enviado (com rastreio). */
export async function advanceOrder(
  adminId: string,
  orderId: string,
  to: Extract<OrderStatus, "ready_for_pickup" | "delivered" | "shipped">,
  opts: { trackingCode?: string; notify?: boolean } = {},
): Promise<AdminResult> {
  const order = await loadOrder(orderId);
  if (!order) return { ok: false, message: "Pedido não encontrado." };
  const from = order.status;
  const allowed: Record<typeof to, OrderStatus[]> = {
    ready_for_pickup: order.shippingMethod === "pickup" ? ["paid"] : [],
    shipped: order.shippingMethod === "melhor_envio" ? ["label_created"] : [],
    delivered: ["ready_for_pickup", "shipped"],
  };
  if (!allowed[to].includes(from))
    return { ok: false, message: "Esta ação não vale para a situação atual do pedido." };
  const ok = await db.transaction(async (tx) => {
    const done = await transitionOrder(tx, {
      orderId,
      from,
      to,
      actor: "admin",
      note: opts.trackingCode ? `Rastreio ${opts.trackingCode}` : undefined,
    });
    if (done)
      await audit(tx, {
        actorId: adminId,
        action: `order.${to}`,
        entity: "order",
        entityId: orderId,
        before: { status: from },
        after: { status: to },
      });
    return done;
  });
  if (!ok) return { ok: false, message: "O pedido mudou de situação. Recarregue a página." };
  if (opts.notify !== false) {
    const fresh = (await loadOrder(orderId))!;
    const texts: Record<typeof to, [string, string]> = {
      ready_for_pickup: [
        "Pedido pronto para retirada",
        `Seu pedido #${fresh.orderNumber} está pronto. Vamos combinar a retirada.`,
      ],
      shipped: [
        "Pedido enviado",
        `Seu pedido #${fresh.orderNumber} foi enviado.${opts.trackingCode ? ` Código de rastreio: ${opts.trackingCode}.` : ""}`,
      ],
      delivered: [
        "Pedido entregue",
        `Seu pedido #${fresh.orderNumber} foi entregue. Esperamos que goste! Você tem 7 dias para desistir, se precisar.`,
      ],
    };
    await sendOrderStatusEmail(fresh, ...texts[to]).catch(() => {});
  }
  return { ok: true };
}

/**
 * Cancelar pedido pago (ou com etiqueta) e devolver o dinheiro, ou concluir o reembolso de uma desistência.
 * Só marca `refunded` depois que o Mercado Pago confirma (RN-03-004, TO-10).
 */
export async function cancelAndRefund(
  adminId: string,
  orderId: string,
  reason: string,
  deps: Deps = {},
): Promise<AdminResult> {
  const order = await loadOrder(orderId);
  if (!order) return { ok: false, message: "Pedido não encontrado." };
  if (!reason.trim()) return { ok: false, message: "Informe o motivo." };

  if (order.status === "awaiting_payment") {
    const ok = await db.transaction(async (tx) => {
      const done = await transitionOrder(tx, {
        orderId,
        from: "awaiting_payment",
        to: "canceled",
        actor: "admin",
        note: reason,
      });
      if (done)
        await audit(tx, {
          actorId: adminId,
          action: "order.cancel",
          entity: "order",
          entityId: orderId,
          after: { reason },
        });
      return done;
    });
    return ok ? { ok: true } : { ok: false, message: "O pedido mudou de situação. Recarregue a página." };
  }

  if (["paid", "ready_for_pickup", "label_created"].includes(order.status)) {
    const ok = await db.transaction(async (tx) => {
      const done = await transitionOrder(tx, {
        orderId,
        from: order.status,
        to: "canceled",
        actor: "admin",
        note: reason,
      });
      if (done)
        await audit(tx, {
          actorId: adminId,
          action: "order.cancel",
          entity: "order",
          entityId: orderId,
          before: { status: order.status },
          after: { reason },
        });
      return done;
    });
    if (!ok) return { ok: false, message: "O pedido mudou de situação. Recarregue a página." };
  } else if (order.status !== "canceled" && order.status !== "return_requested") {
    return { ok: false, message: "Este pedido não pode ser cancelado nesta situação." };
  }

  const [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId));
  if (!payment?.providerPaymentId || payment.status !== "approved") {
    return { ok: true, message: "Pedido cancelado. Não há pagamento aprovado para devolver." };
  }
  try {
    await (deps.refundPayment ?? refundPayment)(payment.providerPaymentId, `refund-${orderId}`);
    await audit(db, {
      actorId: adminId,
      action: "payment.refund_requested",
      entity: "payment",
      entityId: payment.id,
      after: { amountCents: payment.amountCents, reason },
    });
    // Confirma consultando a API (o webhook também confirma; o que chegar primeiro aplica uma vez só).
    const mp = await (deps.getPayment ?? getPayment)(payment.providerPaymentId);
    await applyPaymentUpdate(mp);
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      return {
        ok: false,
        message:
          "O Mercado Pago não confirmou o reembolso agora. O pedido segue cancelado; tente reembolsar de novo.",
      };
    }
    throw err;
  }
  const fresh = (await loadOrder(orderId))!;
  if (fresh.status === "refunded" && deps.notify !== false) {
    await sendOrderStatusEmail(
      fresh,
      "Reembolso feito",
      `O reembolso do pedido #${fresh.orderNumber} foi solicitado ao Mercado Pago. O prazo para aparecer depende do seu banco ou cartão.`,
    ).catch(() => {});
  }
  return {
    ok: true,
    message:
      fresh.status === "refunded"
        ? "Reembolso confirmado."
        : "Reembolso solicitado; aguardando confirmação do Mercado Pago.",
  };
}

export async function clearReview(adminId: string, orderId: string) {
  await db.transaction(async (tx) => {
    await tx.update(orders).set({ needsReview: false }).where(eq(orders.id, orderId));
    await audit(tx, { actorId: adminId, action: "order.review_cleared", entity: "order", entityId: orderId });
  });
}

/** Reconsulta o pagamento na API do Mercado Pago (webhook perdido ou atrasado). Idempotente. */
export async function resyncPayment(
  adminId: string,
  orderId: string,
  deps: Deps & { onPaid?: (orderId: string) => Promise<void> } = {},
): Promise<AdminResult> {
  const [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId));
  if (!payment?.providerPaymentId)
    return { ok: false, message: "Este pedido não tem pagamento no Mercado Pago." };
  try {
    const mp = await (deps.getPayment ?? getPayment)(payment.providerPaymentId);
    const r = await applyPaymentUpdate(mp);
    await audit(db, {
      actorId: adminId,
      action: "payment.resync",
      entity: "payment",
      entityId: payment.id,
      after: { mpStatus: mp.status },
    });
    if (r.kind === "updated" && r.paid) {
      const { onOrderPaid } = await import("@/server/modules/notificacoes/pedidos");
      await (deps.onPaid ?? onOrderPaid)(orderId).catch(() => {});
    }
    return {
      ok: true,
      message: r.kind === "updated" ? "Situação atualizada." : `Sem mudança (Mercado Pago: ${mp.status}).`,
    };
  } catch (err) {
    if (err instanceof MercadoPagoError)
      return { ok: false, message: "O Mercado Pago não respondeu. Tente de novo." };
    throw err;
  }
}
