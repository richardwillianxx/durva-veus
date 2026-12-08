import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createdAt, id } from "./_helpers";
import { users } from "./auth";
import { productVariants, products } from "./catalog";
import { orders } from "./orders";

export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    productId: uuid()
      .notNull()
      .references(() => products.id),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    rating: integer().notNull(),
    text: text().notNull(),
    photoUrl: text(),
    displayName: text().notNull(),
    status: text().$type<"pending" | "approved" | "rejected" | "removed">().notNull().default("pending"),
    createdAt: createdAt(),
    moderatedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    uniqueIndex("uq_reviews_order_product").on(t.orderId, t.productId),
    index("ix_reviews_product_id").on(t.productId, t.status),
    index("ix_reviews_user_id").on(t.userId),
    index("ix_reviews_status").on(t.status, t.createdAt),
    check("reviews_rating_check", sql`${t.rating} between 1 and 5`),
    check("reviews_status_check", sql`${t.status} in ('pending', 'approved', 'rejected', 'removed')`),
    check("reviews_text_check", sql`char_length(${t.text}) <= 1000`),
  ],
);

export const CONSENT_TYPES = ["newsletter", "stock_alert", "cookies_analytics", "cookies_marketing"] as const;
export type ConsentType = (typeof CONSENT_TYPES)[number];

/** Prova de consentimento (LGPD art. 8º). Só inclusão: revogar = nova linha com granted = false. */
export const consents = pgTable(
  "consents",
  {
    id: id(),
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    email: text(), // (DP)
    type: text().$type<ConsentType>().notNull(),
    granted: boolean().notNull(),
    policyVersion: text().notNull(),
    ipHash: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index("ix_consents_user_id").on(t.userId, t.type),
    index("ix_consents_email").on(t.email, t.type),
    check(
      "consents_type_check",
      sql`${t.type} in ('newsletter', 'stock_alert', 'cookies_analytics', 'cookies_marketing')`,
    ),
  ],
);

export const dataRequests = pgTable(
  "data_requests",
  {
    id: id(),
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    type: text().$type<"export" | "delete" | "correct">().notNull(),
    status: text().$type<"open" | "done" | "rejected">().notNull().default("open"),
    note: text(),
    createdAt: createdAt(),
    completedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("ix_data_requests_user_id").on(t.userId),
    index("ix_data_requests_status").on(t.status, t.createdAt),
    check("data_requests_type_check", sql`${t.type} in ('export', 'delete', 'correct')`),
    check("data_requests_status_check", sql`${t.status} in ('open', 'done', 'rejected')`),
  ],
);

export const stockAdjustments = pgTable(
  "stock_adjustments",
  {
    id: id(),
    variantId: uuid()
      .notNull()
      .references(() => productVariants.id),
    delta: integer().notNull(),
    reason: text().notNull(),
    adminId: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("ix_stock_adjustments_variant_id").on(t.variantId, t.createdAt),
    index("ix_stock_adjustments_admin_id").on(t.adminId),
    check("stock_adjustments_delta_check", sql`${t.delta} <> 0`),
    check("stock_adjustments_reason_check", sql`char_length(trim(${t.reason})) > 0`),
  ],
);

/** Auditoria (RN-08-002). Só inclusão: UPDATE/DELETE bloqueados por trigger na migration. */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    actorId: uuid(),
    action: text().notNull(),
    entity: text().notNull(),
    entityId: text(),
    before: jsonb(),
    after: jsonb(),
    createdAt: createdAt(),
  },
  (t) => [
    index("ix_audit_logs_created_at").on(t.createdAt),
    index("ix_audit_logs_entity").on(t.entity, t.entityId),
  ],
);
