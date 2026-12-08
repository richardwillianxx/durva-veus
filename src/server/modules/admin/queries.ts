import { and, count, desc, eq, gte, ilike, inArray, sql, sum } from "drizzle-orm";
import { db } from "@/server/db";
import {
  auditLogs,
  categories,
  dataRequests,
  orders,
  productImages,
  products,
  productVariants,
  reviews,
  users,
  type OrderStatus,
} from "@/server/db/schema";

const PAID_STATUSES: OrderStatus[] = ["paid", "ready_for_pickup", "label_created", "shipped", "delivered"];

/** Início do dia/mês no fuso da loja (America/Sao_Paulo, UTC−3 sem horário de verão). */
function startOf(unit: "day" | "month", now = new Date()) {
  const sp = new Date(now.getTime() - 3 * 3600_000);
  const d =
    unit === "day"
      ? Date.UTC(sp.getUTCFullYear(), sp.getUTCMonth(), sp.getUTCDate())
      : Date.UTC(sp.getUTCFullYear(), sp.getUTCMonth(), 1);
  return new Date(d + 3 * 3600_000);
}

export async function dashboard() {
  const [toShip, awaiting, review, pendingReviews, openRequests, today, month, lowStock] = await Promise.all([
    db
      .select({ n: count() })
      .from(orders)
      .where(inArray(orders.status, ["paid", "label_created", "ready_for_pickup"])),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "awaiting_payment")),
    db.select({ n: count() }).from(orders).where(eq(orders.needsReview, true)),
    db.select({ n: count() }).from(reviews).where(eq(reviews.status, "pending")),
    db.select({ n: count() }).from(dataRequests).where(eq(dataRequests.status, "open")),
    db
      .select({ total: sum(orders.totalCents).mapWith(Number), n: count() })
      .from(orders)
      .where(and(inArray(orders.status, PAID_STATUSES), gte(orders.paidAt, startOf("day")))),
    db
      .select({ total: sum(orders.totalCents).mapWith(Number), n: count() })
      .from(orders)
      .where(and(inArray(orders.status, PAID_STATUSES), gte(orders.paidAt, startOf("month")))),
    db
      .select({
        id: productVariants.id,
        productId: products.id,
        name: products.name,
        color: productVariants.color,
        size: productVariants.size,
        stock: productVariants.stock,
      })
      .from(productVariants)
      .innerJoin(products, eq(products.id, productVariants.productId))
      .where(
        and(
          eq(productVariants.isActive, true),
          eq(products.isPublished, true),
          sql`${productVariants.stock} <= 1`,
        ),
      )
      .limit(10),
  ]);
  return {
    toShip: toShip[0]!.n,
    awaiting: awaiting[0]!.n,
    needsReview: review[0]!.n,
    pendingReviews: pendingReviews[0]!.n,
    openRequests: openRequests[0]!.n,
    today: { total: today[0]!.total ?? 0, count: today[0]!.n },
    month: { total: month[0]!.total ?? 0, count: month[0]!.n },
    lowStock,
  };
}

export async function listOrders(
  filter: OrderStatus | "a-enviar" | "revisar" | undefined,
  limit = 100,
  q?: string,
) {
  const term = q?.trim().slice(0, 60);
  const search = term
    ? /^\d+$/.test(term)
      ? eq(orders.orderNumber, Number(term))
      : ilike(orders.customerName, `%${term.replace(/[%_\\]/g, (c) => `\\${c}`)}%`)
    : undefined;
  const statusFilter =
    filter === "a-enviar"
      ? inArray(orders.status, ["paid", "label_created", "ready_for_pickup"])
      : filter === "revisar"
        ? eq(orders.needsReview, true)
        : filter
          ? eq(orders.status, filter)
          : undefined;
  return db
    .select()
    .from(orders)
    .where(and(statusFilter, search))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

export async function listProductsAdmin() {
  return db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      isPublished: products.isPublished,
      category: categories.name,
      variants: count(productVariants.id),
      stock: sum(productVariants.stock).mapWith(Number),
      minPrice: sql<number>`min(${productVariants.priceCents})`,
      cover: sql<
        string | null
      >`(select ${productImages.url} from ${productImages} where ${productImages.productId} = ${products.id} order by ${productImages.sortOrder} limit 1)`,
    })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(productVariants, eq(productVariants.productId, products.id))
    .groupBy(products.id, categories.name)
    .orderBy(desc(products.createdAt));
}

export async function getProductAdmin(id: string) {
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) return null;
  const [variants, images] = await Promise.all([
    db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id))
      .orderBy(productVariants.color, productVariants.size),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(productImages.sortOrder),
  ]);
  return { ...p, variants, images };
}

export async function listReviewsAdmin(status: "pending" | "approved" | "rejected" | "removed") {
  return db
    .select({ review: reviews, productName: products.name })
    .from(reviews)
    .innerJoin(products, eq(products.id, reviews.productId))
    .where(eq(reviews.status, status))
    .orderBy(desc(reviews.createdAt))
    .limit(200);
}

export async function listCustomers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      orders: count(orders.id),
    })
    .from(users)
    .leftJoin(orders, eq(orders.userId, users.id))
    .where(and(eq(users.role, "customer"), eq(users.isAnonymized, false)))
    .groupBy(users.id)
    .orderBy(desc(users.createdAt))
    .limit(300);
}

export async function listDataRequests() {
  return db
    .select({ request: dataRequests, name: users.name, email: users.email })
    .from(dataRequests)
    .leftJoin(users, eq(users.id, dataRequests.userId))
    .orderBy(desc(dataRequests.createdAt))
    .limit(100);
}

export async function listAudit(limit = 200) {
  return db
    .select({ log: auditLogs, actor: users.name })
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.actorId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}
