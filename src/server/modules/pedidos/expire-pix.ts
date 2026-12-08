import { and, eq, isNotNull, lt } from "drizzle-orm";
import { db } from "@/server/db";
import { orders, payments } from "@/server/db/schema";
import { getPayment, MercadoPagoError } from "@/server/integrations/mercado-pago";
import { applyPaymentUpdate } from "./payment-sync";
import { canTransitionPayment, transitionOrder } from "./states";

const GRACE_MS = 10 * 60_000;

/**
 * Cancela pedidos com Pix vencido (RN-03-003). Antes de cancelar, consulta o Mercado Pago:
 * se o pagamento foi aprovado e o webhook se perdeu, aplica a aprovação em vez de cancelar.
 */
export async function expireStalePix(deps: { getPayment?: typeof getPayment; now?: Date } = {}) {
  const now = deps.now ?? new Date();
  const stale = await db
    .select({ payment: payments, orderStatus: orders.status })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(
      and(
        eq(payments.method, "pix"),
        eq(payments.status, "pending"),
        isNotNull(payments.pixExpiresAt),
        lt(payments.pixExpiresAt, new Date(now.getTime() - GRACE_MS)),
        eq(orders.status, "awaiting_payment"),
      ),
    )
    .limit(100);

  let canceled = 0;
  let synced = 0;
  for (const { payment } of stale) {
    if (payment.providerPaymentId) {
      try {
        const mp = await (deps.getPayment ?? getPayment)(payment.providerPaymentId);
        if (mp.status !== "pending" && mp.status !== "in_process") {
          const r = await applyPaymentUpdate(mp);
          if (r.kind === "updated") synced++;
          continue;
        }
      } catch (err) {
        if (err instanceof MercadoPagoError) continue; // tenta na próxima rodada
        throw err;
      }
    }
    await db.transaction(async (tx) => {
      if (!canTransitionPayment("pending", "expired")) return;
      const updated = await tx
        .update(payments)
        .set({ status: "expired" })
        .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")))
        .returning({ id: payments.id });
      if (updated.length === 0) return;
      const ok = await transitionOrder(tx, {
        orderId: payment.orderId,
        from: "awaiting_payment",
        to: "canceled",
        actor: "system",
        note: "Pix expirado",
      });
      if (ok) canceled++;
    });
  }
  return { checked: stale.length, canceled, synced };
}
