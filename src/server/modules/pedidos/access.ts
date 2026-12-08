import { asc, desc, eq } from "drizzle-orm";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/server/db";
import { orderEvents, orderItems, orders, payments, shipments } from "@/server/db/schema";
import { sha256 } from "@/server/lib/crypto";

/**
 * Quem pode ver um pedido (RN-05-002, SEG-23, TO-07, TO-08):
 * a dona logada (user_id igual) ou quem tem o token do link, enquanto não expirou.
 */
export function canViewOrder(
  order: { userId: string | null; guestAccessTokenHash: string | null; guestAccessExpiresAt: Date | null },
  viewer: { userId: string | null; token: string | null },
  now = new Date(),
): boolean {
  if (viewer.userId && order.userId === viewer.userId) return true;
  if (!viewer.token || !order.guestAccessTokenHash) return false;
  if (!order.guestAccessExpiresAt || order.guestAccessExpiresAt <= now) return false;
  const a = Buffer.from(sha256(viewer.token), "hex");
  const b = Buffer.from(order.guestAccessTokenHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getOrderForViewer(
  orderId: string,
  viewer: { userId: string | null; token: string | null },
) {
  if (!UUID.test(orderId)) return null;
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order || !canViewOrder(order, viewer)) return null;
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

export type OrderView = NonNullable<Awaited<ReturnType<typeof getOrderForViewer>>>;

export const orderCookieName = (orderId: string) => `pedido_${orderId.replace(/-/g, "")}`;
