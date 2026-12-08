import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/server/db";
import { orderItems, orders, payments, productVariants, type PaymentStatus } from "@/server/db/schema";
import { amountToCents, type MpPayment } from "@/server/integrations/mercado-pago";
import { canTransitionPayment, transitionOrder } from "./states";

/** Status do Mercado Pago → nosso status. `null` = nada a fazer (ainda pendente). */
export function mapMpStatus(mp: Pick<MpPayment, "status" | "status_detail">): PaymentStatus | null {
  switch (mp.status) {
    case "approved":
      return "approved";
    case "rejected":
      return "rejected";
    case "cancelled":
      return mp.status_detail === "expired" ? "expired" : "rejected";
    case "refunded":
      return "refunded";
    case "charged_back":
      return "charged_back";
    default:
      return null; // pending, in_process, authorized, in_mediation
  }
}

export type SyncOutcome =
  | { kind: "ignored"; reason: string }
  | { kind: "updated"; orderId: string; paid: boolean; needsReview: boolean };

/**
 * Aplica o estado do pagamento consultado na API do Mercado Pago (RN-03-001).
 * Confere referência e valor; trava a linha do pagamento (FOR UPDATE) para eventos simultâneos;
 * nunca regride estado (RN-05-005); baixa estoque de forma atômica na aprovação (RN-05-004).
 */
export async function applyPaymentUpdate(mp: MpPayment): Promise<SyncOutcome> {
  const next = mapMpStatus(mp);
  if (!next) return { kind: "ignored", reason: "pending" };

  return db.transaction(async (tx) => {
    const [payment] = await tx
      .select()
      .from(payments)
      .where(eq(payments.providerPaymentId, mp.id))
      .for("update");
    if (!payment) return { kind: "ignored" as const, reason: "unknown_payment" };
    if (mp.external_reference !== payment.orderId)
      return { kind: "ignored" as const, reason: "reference_mismatch" };
    if (amountToCents(mp.transaction_amount) !== payment.amountCents) {
      return { kind: "ignored" as const, reason: "amount_mismatch" };
    }
    if (payment.status === next || !canTransitionPayment(payment.status, next)) {
      return { kind: "ignored" as const, reason: "no_transition" };
    }

    await tx
      .update(payments)
      .set({
        status: next,
        statusDetail: mp.status_detail ?? null,
        ...(next === "refunded" ? { refundedAt: new Date() } : {}),
      })
      .where(eq(payments.id, payment.id));

    const [order] = await tx.select().from(orders).where(eq(orders.id, payment.orderId)).for("update");
    if (!order) return { kind: "ignored" as const, reason: "unknown_order" };

    let paid = false;
    let needsReview = false;

    if (next === "approved") {
      if (order.status === "awaiting_payment") {
        // Baixa atômica: UPDATE ... WHERE stock >= n. Se faltar, o pedido vai para revisão da dona.
        const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        for (const item of items) {
          const done = await tx
            .update(productVariants)
            .set({ stock: sql`${productVariants.stock} - ${item.quantity}` })
            .where(and(eq(productVariants.id, item.variantId), gte(productVariants.stock, item.quantity)))
            .returning({ id: productVariants.id });
          if (done.length === 0) needsReview = true;
        }
        await transitionOrder(tx, {
          orderId: order.id,
          from: "awaiting_payment",
          to: "paid",
          actor: "system",
          note: needsReview ? "Pago, mas faltou estoque: revisar" : "Pagamento aprovado",
          extra: needsReview ? { needsReview: true } : undefined,
        });
        paid = true;
      } else {
        // Pagou depois do pedido cancelado (Pix pago tarde): não reabre sozinho; a dona decide.
        needsReview = true;
        await tx.update(orders).set({ needsReview: true }).where(eq(orders.id, order.id));
      }
    } else if (next === "rejected" || next === "expired") {
      if (order.status === "awaiting_payment") {
        await transitionOrder(tx, {
          orderId: order.id,
          from: "awaiting_payment",
          to: "canceled",
          actor: "system",
          note: next === "expired" ? "Pix expirado" : "Pagamento recusado",
        });
      }
    } else if (next === "refunded") {
      if (order.status === "canceled" || order.status === "return_requested") {
        await transitionOrder(tx, {
          orderId: order.id,
          from: order.status,
          to: "refunded",
          actor: "system",
          note: "Reembolso confirmado",
        });
      } else if (order.status !== "refunded") {
        needsReview = true;
        await tx.update(orders).set({ needsReview: true }).where(eq(orders.id, order.id));
      }
    } else if (next === "charged_back") {
      needsReview = true;
      await tx.update(orders).set({ needsReview: true }).where(eq(orders.id, order.id));
    }

    return { kind: "updated" as const, orderId: order.id, paid, needsReview };
  });
}
