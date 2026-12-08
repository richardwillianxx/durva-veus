import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orderItems, orders } from "@/server/db/schema";
import { formatBRL } from "@/lib/money";
import { site } from "@/lib/site";
import { emailLayout, escapeHtml, sendEmail } from "@/server/integrations/email";
import { sendTelegram } from "@/server/integrations/telegram";

type Order = typeof orders.$inferSelect;

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}

/** Texto do aviso para a dona: número, valor, entrega e primeiro nome — nada mais (RN-08-003). */
export function ownerPaidMessage(
  order: Pick<
    Order,
    "orderNumber" | "totalCents" | "shippingMethod" | "shippingServiceName" | "customerName" | "needsReview"
  >,
): string {
  const delivery = order.shippingMethod === "pickup" ? "Retirada em mãos" : order.shippingServiceName;
  return [
    `Novo pedido pago! #${order.orderNumber}`,
    `Valor: ${formatBRL(order.totalCents)}`,
    `Entrega: ${delivery}`,
    `Cliente: ${firstName(order.customerName)}`,
    ...(order.needsReview ? ["Atenção: estoque insuficiente, revise no painel."] : []),
  ].join("\n");
}

async function itemsHtml(orderId: string) {
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  return `<table role="presentation" width="100%" style="font-size:14px;border-collapse:collapse">${items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.quantity}× ${escapeHtml(i.productName)}<br><span style="color:#555">${escapeHtml(i.variantLabel)}</span></td><td style="text-align:right">${formatBRL(i.lineTotalCents)}</td></tr>`,
    )
    .join("")}</table>`;
}

function orderLink(order: Order, token?: string) {
  return `${site.url}/pedido/${order.id}${token ? `?t=${encodeURIComponent(token)}` : ""}`;
}

/** E-mail do pedido recebido, com o link de acompanhamento (RN-02-007). */
export async function sendOrderReceivedEmail(order: Order, accessToken: string) {
  const link = orderLink(order, accessToken);
  const pix =
    order.paymentMethod === "pix"
      ? "<p>Se ainda não pagou o Pix, use o link abaixo para ver o QR code.</p>"
      : "";
  await sendEmail({
    to: order.customerEmail,
    subject: `Recebemos seu pedido #${order.orderNumber} — Durva Véus`,
    text: `Olá, ${firstName(order.customerName)}! Recebemos seu pedido #${order.orderNumber}, total ${formatBRL(order.totalCents)}. Acompanhe: ${link}`,
    html: emailLayout(
      `Recebemos seu pedido #${order.orderNumber}`,
      `<p>Olá, ${escapeHtml(firstName(order.customerName))}!</p>${pix}${await itemsHtml(order.id)}
<p style="font-size:16px"><strong>Total: ${formatBRL(order.totalCents)}</strong></p>
<p><a href="${escapeHtml(link)}">Acompanhar pedido</a></p>
<p style="font-size:12px;color:#555">Você tem 7 dias após receber para desistir da compra pelo próprio site.</p>`,
    ),
  });
}

export async function sendOrderPaidEmail(order: Order) {
  await sendEmail({
    to: order.customerEmail,
    subject: `Pagamento confirmado — pedido #${order.orderNumber}`,
    text: `Olá, ${firstName(order.customerName)}! O pagamento do pedido #${order.orderNumber} foi confirmado. ${order.shippingMethod === "pickup" ? "Vamos falar com você para combinar a retirada." : "Avisaremos quando for enviado."}`,
    html: emailLayout(
      "Pagamento confirmado",
      `<p>Olá, ${escapeHtml(firstName(order.customerName))}! O pagamento do pedido <strong>#${order.orderNumber}</strong> foi confirmado.</p>
<p>${order.shippingMethod === "pickup" ? "Vamos falar com você para combinar a retirada." : "Avisaremos com o código de rastreio quando for enviado."}</p>
${await itemsHtml(order.id)}`,
    ),
  });
}

export async function sendOrderStatusEmail(order: Order, title: string, body: string) {
  await sendEmail({
    to: order.customerEmail,
    subject: `${title} — pedido #${order.orderNumber}`,
    text: `${body}`,
    html: emailLayout(title, `<p>${escapeHtml(body)}</p>`),
  });
}

/** Efeitos do pagamento confirmado. Falha aqui não desfaz o pedido (docs/04-api: eventos internos). */
export async function onOrderPaid(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return;
  const results = await Promise.allSettled([
    sendOrderPaidEmail(order),
    sendTelegram(ownerPaidMessage(order)),
  ]);
  for (const r of results)
    if (r.status === "rejected")
      console.error(`[pedido ${order.orderNumber}] aviso falhou: ${(r.reason as Error).message}`);
}
