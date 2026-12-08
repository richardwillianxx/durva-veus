import { and, eq } from "drizzle-orm";
import type { Db, Tx } from "@/server/db";
import { orderEvents, orders, type OrderStatus, type PaymentStatus } from "@/server/db/schema";

/** Transições permitidas (docs/03-dados/estados.md). Fora disso, recusa (RN-05-005). */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  awaiting_payment: ["paid", "canceled"],
  paid: ["ready_for_pickup", "label_created", "canceled"],
  ready_for_pickup: ["delivered", "canceled"],
  label_created: ["shipped", "canceled"],
  shipped: ["delivered"],
  delivered: ["return_requested"],
  return_requested: ["refunded"],
  canceled: ["refunded"],
  refunded: [],
};

export const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  pending: ["approved", "rejected", "expired"],
  approved: ["refunded", "charged_back"],
  rejected: [],
  expired: [],
  refunded: [],
  charged_back: [],
};

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return PAYMENT_TRANSITIONS[from].includes(to);
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_payment: "Aguardando pagamento",
  paid: "Pago — a enviar",
  ready_for_pickup: "Pronto para retirada",
  label_created: "Etiqueta gerada",
  shipped: "Enviado",
  delivered: "Entregue",
  canceled: "Cancelado",
  return_requested: "Devolução solicitada",
  refunded: "Reembolsado",
};

export class InvalidTransitionError extends Error {
  constructor(
    public readonly from: OrderStatus,
    public readonly to: OrderStatus,
  ) {
    super(`Transição de pedido não permitida: ${from} → ${to}`);
  }
}

/**
 * Muda o estado de forma atômica: só atualiza se o estado atual ainda for `from`
 * (dois processos concorrentes não aplicam a mesma transição duas vezes). Retorna false se outro chegou antes.
 */
export async function transitionOrder(
  tx: Tx | Db,
  args: {
    orderId: string;
    from: OrderStatus;
    to: OrderStatus;
    actor: "system" | "admin" | "customer";
    note?: string;
    extra?: Partial<typeof orders.$inferInsert>;
  },
): Promise<boolean> {
  if (!canTransitionOrder(args.from, args.to)) throw new InvalidTransitionError(args.from, args.to);
  const now = new Date();
  const timestamps: Partial<typeof orders.$inferInsert> =
    args.to === "paid"
      ? { paidAt: now }
      : args.to === "delivered"
        ? { deliveredAt: now }
        : args.to === "canceled"
          ? { canceledAt: now }
          : {};
  const updated = await tx
    .update(orders)
    .set({ status: args.to, ...timestamps, ...args.extra })
    .where(and(eq(orders.id, args.orderId), eq(orders.status, args.from)))
    .returning({ id: orders.id });
  if (updated.length === 0) return false;
  await tx.insert(orderEvents).values({
    orderId: args.orderId,
    fromStatus: args.from,
    toStatus: args.to,
    actor: args.actor,
    note: args.note,
  });
  return true;
}
