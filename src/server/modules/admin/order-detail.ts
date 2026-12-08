import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orderEvents, orderItems, orders, payments, shipments } from "@/server/db/schema";

/** Leitura completa do pedido para o painel (quem chama já conferiu admin + 2FA). */
export async function loadOrderDetail(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return null;
  const [items, [payment], events, [shipment]] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, orderId)),
    db
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId))
      .orderBy(desc(payments.createdAt))
      .limit(1),
    db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(asc(orderEvents.createdAt)),
    db
      .select()
      .from(shipments)
      .where(eq(shipments.orderId, orderId))
      .orderBy(desc(shipments.createdAt))
      .limit(1),
  ]);
  return { order, items, payment: payment ?? null, events, shipment: shipment ?? null };
}
