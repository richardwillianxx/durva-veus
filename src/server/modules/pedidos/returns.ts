import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { commerce } from "@/lib/config";
import { transitionOrder } from "./states";

const DAY = 86_400_000;

/** Prazo de arrependimento: 7 dias corridos após o recebimento (CDC art. 49, RN-05-003). */
export function returnDeadline(deliveredAt: Date): Date {
  return new Date(deliveredAt.getTime() + commerce.returnWindowDays * DAY);
}

export function canRequestReturn(
  order: { status: string; deliveredAt: Date | null },
  now = new Date(),
): boolean {
  return order.status === "delivered" && !!order.deliveredAt && now <= returnDeadline(order.deliveredAt);
}

export type ReturnResult = { ok: true } | { ok: false; message: string };

/** A cliente desiste pelo site (TO-17). O acesso ao pedido é conferido antes de chamar isto. */
export async function requestReturn(
  orderId: string,
  reason: string | undefined,
  now = new Date(),
): Promise<ReturnResult> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return { ok: false, message: "Pedido não encontrado." };
  if (order.status !== "delivered")
    return { ok: false, message: "A desistência fica disponível depois que o pedido é entregue." };
  if (!canRequestReturn(order, now)) {
    return {
      ok: false,
      message: "O prazo de 7 dias após o recebimento terminou. Fale com a gente se precisar de ajuda.",
    };
  }
  const ok = await transitionOrder(db, {
    orderId,
    from: "delivered",
    to: "return_requested",
    actor: "customer",
    note: reason?.slice(0, 500) || "Arrependimento (CDC art. 49)",
  });
  return ok ? { ok: true } : { ok: false, message: "O pedido mudou de situação. Recarregue a página." };
}
