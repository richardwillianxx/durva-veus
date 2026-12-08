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
import { createdAt, id, updatedAt } from "./_helpers";
import { users } from "./auth";
import { products, productVariants } from "./catalog";

export const ORDER_STATUSES = [
  "awaiting_payment",
  "paid",
  "ready_for_pickup",
  "label_created",
  "shipped",
  "delivered",
  "canceled",
  "return_requested",
  "refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "expired",
  "refunded",
  "charged_back",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SHIPMENT_STATUSES = [
  "quoted",
  "purchased",
  "posted",
  "in_transit",
  "delivered",
  "returned",
  "canceled",
] as const;
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

const inList = (values: readonly string[]) => sql.raw(values.map((v) => `'${v}'`).join(", "));

/** Endereço gravado no pedido (snapshot, DP). */
export type AddressSnapshot = {
  recipientName: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
};

export const addresses = pgTable(
  "addresses",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientName: text().notNull(),
    zipCode: text().notNull(),
    street: text().notNull(),
    number: text().notNull(),
    complement: text(),
    district: text().notNull(),
    city: text().notNull(),
    state: text().notNull(),
    isDefault: boolean().notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("ix_addresses_user_id").on(t.userId)],
);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    orderNumber: integer().notNull().unique().generatedAlwaysAsIdentity({ startWith: 1001 }),
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    status: text().$type<OrderStatus>().notNull().default("awaiting_payment"),
    paymentMethod: text().$type<"pix" | "card">().notNull(),
    customerName: text().notNull(), // (DP)
    customerEmail: text().notNull(), // (DP)
    customerPhone: text().notNull(), // (DP)
    customerCpf: text().notNull(), // (DP)
    shippingAddress: jsonb().$type<AddressSnapshot>(), // (DP) nulo = retirada
    shippingMethod: text().$type<"pickup" | "melhor_envio">().notNull(),
    shippingServiceId: integer(),
    shippingServiceName: text().notNull(),
    shippingDeliveryDays: integer(),
    shippingCents: integer().notNull(),
    giftWrapCents: integer().notNull().default(0),
    giftMessage: text(),
    itemsSubtotalCents: integer().notNull(),
    discountCents: integer().notNull().default(0),
    totalCents: integer().notNull(),
    needsReview: boolean().notNull().default(false),
    idempotencyKey: text().notNull().unique(),
    guestAccessTokenHash: text(),
    guestAccessExpiresAt: timestamp({ withTimezone: true }),
    paidAt: timestamp({ withTimezone: true }),
    deliveredAt: timestamp({ withTimezone: true }),
    canceledAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("ix_orders_user_id").on(t.userId, t.createdAt),
    index("ix_orders_status").on(t.status, t.createdAt),
    index("ix_orders_created_at").on(t.createdAt),
    check("orders_status_check", sql`${t.status} in (${inList(ORDER_STATUSES)})`),
    check("orders_payment_method_check", sql`${t.paymentMethod} in ('pix', 'card')`),
    check("orders_shipping_method_check", sql`${t.shippingMethod} in ('pickup', 'melhor_envio')`),
    check(
      "orders_total_check",
      sql`${t.totalCents} = ${t.itemsSubtotalCents} + ${t.shippingCents} + ${t.giftWrapCents} - ${t.discountCents}`,
    ),
    check(
      "orders_amounts_check",
      sql`${t.itemsSubtotalCents} > 0 and ${t.shippingCents} >= 0 and ${t.giftWrapCents} >= 0 and ${t.discountCents} >= 0`,
    ),
    check(
      "orders_pickup_check",
      sql`(${t.shippingMethod} = 'pickup' and ${t.shippingCents} = 0 and ${t.shippingAddress} is null) or (${t.shippingMethod} = 'melhor_envio' and ${t.shippingAddress} is not null)`,
    ),
    check("orders_gift_message_check", sql`${t.giftMessage} is null or char_length(${t.giftMessage}) <= 300`),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: id(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    variantId: uuid()
      .notNull()
      .references(() => productVariants.id),
    productId: uuid()
      .notNull()
      .references(() => products.id),
    productName: text().notNull(),
    variantLabel: text().notNull(),
    unitPriceCents: integer().notNull(),
    quantity: integer().notNull(),
    lineTotalCents: integer().notNull(),
  },
  (t) => [
    index("ix_order_items_order_id").on(t.orderId),
    index("ix_order_items_variant_id").on(t.variantId),
    index("ix_order_items_product_id").on(t.productId),
    check("order_items_quantity_check", sql`${t.quantity} > 0`),
    check("order_items_line_check", sql`${t.lineTotalCents} = ${t.unitPriceCents} * ${t.quantity}`),
  ],
);

export const orderEvents = pgTable(
  "order_events",
  {
    id: id(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    fromStatus: text(),
    toStatus: text().notNull(),
    actor: text().$type<"system" | "admin" | "customer">().notNull(),
    note: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index("ix_order_events_order_id").on(t.orderId, t.createdAt),
    check("order_events_actor_check", sql`${t.actor} in ('system', 'admin', 'customer')`),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: id(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    provider: text().notNull().default("mercado_pago"),
    providerPaymentId: text().unique(),
    method: text().$type<"pix" | "card">().notNull(),
    status: text().$type<PaymentStatus>().notNull().default("pending"),
    amountCents: integer().notNull(),
    installments: integer().notNull().default(1),
    pixQrCode: text(),
    pixQrCodeBase64: text(),
    pixExpiresAt: timestamp({ withTimezone: true }),
    statusDetail: text(),
    refundedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("ix_payments_order_id").on(t.orderId),
    index("ix_payments_status").on(t.status, t.pixExpiresAt),
    check("payments_status_check", sql`${t.status} in (${inList(PAYMENT_STATUSES)})`),
    check("payments_method_check", sql`${t.method} in ('pix', 'card')`),
    check("payments_amount_check", sql`${t.amountCents} > 0`),
  ],
);

export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: id(),
    provider: text().notNull(),
    providerEventId: text().notNull(),
    type: text().notNull(),
    resourceId: text(),
    status: text().$type<"received" | "processed" | "ignored" | "failed">().notNull().default("received"),
    receivedAt: createdAt(),
    processedAt: timestamp({ withTimezone: true }),
  },
  (t) => [uniqueIndex("uq_webhook_events_provider_event").on(t.provider, t.providerEventId)],
);

export const shipments = pgTable(
  "shipments",
  {
    id: id(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    provider: text().$type<"melhor_envio" | "pickup">().notNull(),
    serviceName: text().notNull(),
    providerShipmentId: text().unique(),
    trackingCode: text(),
    labelUrl: text(),
    status: text().$type<ShipmentStatus>().notNull().default("quoted"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("ix_shipments_order_id").on(t.orderId),
    // Um envio ativo por pedido: gerar etiqueta duas vezes não compra duas (RN-04-005, TO-13).
    uniqueIndex("uq_shipments_active_order")
      .on(t.orderId)
      .where(sql`${t.status} <> 'canceled'`),
    check("shipments_status_check", sql`${t.status} in (${inList(SHIPMENT_STATUSES)})`),
  ],
);
