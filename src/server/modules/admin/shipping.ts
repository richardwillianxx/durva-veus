import { and, eq, isNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { orderItems, orders, productVariants, shipments } from "@/server/db/schema";
import { ShippingUnavailableError } from "@/server/modules/frete/melhor-envio";
import { addLabelToCart, packageVolume, purchaseAndPrint } from "@/server/modules/frete/melhor-envio-label";
import { transitionOrder } from "@/server/modules/pedidos/states";
import { audit } from "./audit";
import type { AdminResult } from "./orders";

type Deps = { addLabelToCart?: typeof addLabelToCart; purchaseAndPrint?: typeof purchaseAndPrint };

/**
 * Gera a etiqueta (RN-04-005, TO-13): só pedido pago com transportadora; um envio ativo por pedido
 * (índice único parcial). Repetir continua do passo em que parou, sem comprar outra etiqueta.
 */
export async function createLabel(
  adminId: string,
  orderId: string,
  deps: Deps = {},
): Promise<AdminResult & { labelUrl?: string }> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return { ok: false, message: "Pedido não encontrado." };
  if (order.shippingMethod !== "melhor_envio" || !order.shippingServiceId || !order.shippingAddress) {
    return { ok: false, message: "Este pedido é de retirada em mãos." };
  }
  if (order.status !== "paid" && order.status !== "label_created") {
    return { ok: false, message: "A etiqueta só pode ser gerada para pedido pago." };
  }

  // Reserva o envio (ou retoma o existente). O índice único impede dois envios ativos.
  await db
    .insert(shipments)
    .values({ orderId, provider: "melhor_envio", serviceName: order.shippingServiceName })
    .onConflictDoNothing();
  const [shipment] = await db
    .select()
    .from(shipments)
    .where(and(eq(shipments.orderId, orderId), ne(shipments.status, "canceled")));
  if (!shipment) return { ok: false, message: "Não foi possível reservar o envio." };
  if (shipment.labelUrl) return { ok: true, labelUrl: shipment.labelUrl, message: "Etiqueta já gerada." };

  if (shipment.providerShipmentId?.startsWith("pending:")) {
    return { ok: false, message: "A etiqueta já está sendo gerada. Aguarde alguns segundos e recarregue." };
  }
  let claimedMarker: string | null = null;
  if (!shipment.providerShipmentId) {
    // Só um processo chama o Melhor Envio: quem marcar primeiro segue; o outro espera.
    claimedMarker = `pending:${crypto.randomUUID()}`;
    const claimed = await db
      .update(shipments)
      .set({ providerShipmentId: claimedMarker })
      .where(and(eq(shipments.id, shipment.id), isNull(shipments.providerShipmentId)))
      .returning({ id: shipments.id });
    if (claimed.length === 0)
      return { ok: false, message: "A etiqueta já está sendo gerada. Aguarde alguns segundos e recarregue." };
  }

  try {
    let providerId = claimedMarker ? null : shipment.providerShipmentId;
    if (!providerId) {
      const items = await db
        .select({ item: orderItems, v: productVariants })
        .from(orderItems)
        .innerJoin(productVariants, eq(productVariants.id, orderItems.variantId))
        .where(eq(orderItems.orderId, orderId));
      const a = order.shippingAddress;
      providerId = await (deps.addLabelToCart ?? addLabelToCart)({
        orderId,
        serviceId: order.shippingServiceId,
        to: {
          name: a.recipientName,
          phone: order.customerPhone,
          document: order.customerCpf,
          email: order.customerEmail,
          address: a.street,
          number: a.number,
          complement: a.complement,
          district: a.district,
          city: a.city,
          state: a.state,
          zipCode: a.zipCode,
        },
        items: items.map(({ item }) => ({
          name: item.productName,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        })),
        volume: packageVolume(
          items.map(({ item, v }) => ({
            quantity: item.quantity,
            weightGrams: v.weightGrams,
            widthCm: v.widthCm,
            heightCm: v.heightCm,
            lengthCm: v.lengthCm,
          })),
        ),
        insuranceCents: order.itemsSubtotalCents,
      });
      await db.update(shipments).set({ providerShipmentId: providerId }).where(eq(shipments.id, shipment.id));
    }
    const { labelUrl } = await (deps.purchaseAndPrint ?? purchaseAndPrint)(providerId);
    await db.transaction(async (tx) => {
      await tx.update(shipments).set({ status: "purchased", labelUrl }).where(eq(shipments.id, shipment.id));
      if (order.status === "paid") {
        await transitionOrder(tx, { orderId, from: "paid", to: "label_created", actor: "admin" });
      }
      await audit(tx, {
        actorId: adminId,
        action: "shipment.label_created",
        entity: "order",
        entityId: orderId,
        after: { shipmentId: shipment.id },
      });
    });
    return { ok: true, labelUrl };
  } catch (err) {
    if (claimedMarker) {
      // Falhou antes de ter o ID no Melhor Envio: libera para tentar de novo.
      await db
        .update(shipments)
        .set({ providerShipmentId: null })
        .where(and(eq(shipments.id, shipment.id), eq(shipments.providerShipmentId, claimedMarker)));
    }
    if (err instanceof ShippingUnavailableError)
      return { ok: false, message: `Não foi possível gerar a etiqueta: ${err.message}. Tente de novo.` };
    throw err;
  }
}

export async function setTrackingCode(adminId: string, orderId: string, trackingCode: string) {
  await db.transaction(async (tx) => {
    await tx
      .update(shipments)
      .set({ trackingCode, status: "posted" })
      .where(and(eq(shipments.orderId, orderId), ne(shipments.status, "canceled")));
    await audit(tx, { actorId: adminId, action: "shipment.tracking", entity: "order", entityId: orderId });
  });
}
