"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { fieldErrors } from "@/lib/validation";
import { getSession } from "@/server/auth/guards";
import { verifyTurnstile } from "@/server/integrations/turnstile";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";
import { orderCookieName } from "@/server/modules/pedidos/access";
import { cartLinesSchema, zipSchema } from "@/server/modules/pedidos/cart-schema";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { sendOrderReceivedEmail } from "@/server/modules/notificacoes/pedidos";
import { computeCheckout, createOrder } from "@/server/modules/pedidos/create-order";

const previewSchema = z.object({
  lines: cartLinesSchema,
  deliveryOptionId: z.string().regex(/^(pickup|me:\d{1,6})$/),
  zipCode: zipSchema.optional(),
  giftWrap: z.boolean(),
});

/** Resumo do checkout calculado no servidor (RN-02-007). */
export async function previewCheckoutAction(input: unknown) {
  const parsed = previewSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Dados inválidos." };
  if (!rateLimit(`preview:${await clientIp()}`, 40, 60_000)) {
    return { ok: false as const, message: "Muitas tentativas. Aguarde um minuto." };
  }
  const q = await computeCheckout(parsed.data);
  if (!q.ok) return { ok: false as const, message: q.message };
  return {
    ok: true as const,
    amounts: q.amounts,
    totalCents: q.totalCents,
    shippingName: q.shipping.serviceName,
  };
}

export type SubmitResult =
  | { ok: true; orderId: string; paymentError?: string }
  | { ok: false; message: string; fields?: Record<string, string> };

export async function submitCheckoutAction(input: unknown): Promise<SubmitResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Confira os campos destacados.", fields: fieldErrors(parsed.error) };
  }
  const ip = await clientIp();
  if (!rateLimit(`checkout:${ip}`, 10, 60_000)) {
    return { ok: false, message: "Muitas tentativas seguidas. Aguarde um minuto." };
  }
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return { ok: false, message: "Não conseguimos confirmar que você não é um robô. Tente de novo." };
  }
  const session = await getSession();
  const result = await createOrder(parsed.data, { userId: session?.user.id ?? null, ip });
  if (!result.ok) return { ok: false, message: result.message };

  // Acesso ao pedido sem conta: cookie httpOnly restrito à página do pedido (SEG-23).
  (await cookies()).set(orderCookieName(result.orderId), result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/pedido/${result.orderId}`,
    maxAge: 60 * 86_400,
  });
  if (result.created && result.status !== "canceled") {
    const [order] = await db.select().from(orders).where(eq(orders.id, result.orderId));
    // O e-mail leva o link com token; falha no envio não desfaz o pedido.
    if (order) await sendOrderReceivedEmail(order, result.accessToken).catch(() => {});
  }
  return { ok: true, orderId: result.orderId, paymentError: result.paymentError };
}
