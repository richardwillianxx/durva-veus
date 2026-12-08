"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { getSession } from "@/server/auth/guards";
import { sendTelegram } from "@/server/integrations/telegram";
import { getOrderForViewer, orderCookieName } from "@/server/modules/pedidos/access";
import { requestReturn } from "@/server/modules/pedidos/returns";

const schema = z.object({
  orderId: z.uuid(),
  token: z.string().max(200).nullable(),
  reason: z.string().max(500).optional(),
});

/** Arrependimento pelo site (RN-05-003, TO-17). Confere o acesso ao pedido no servidor (TO-07, TO-08). */
export async function requestReturnAction(input: unknown) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Pedido inválido." };
  const { orderId, token, reason } = parsed.data;
  const session = await getSession();
  const cookieToken = (await cookies()).get(orderCookieName(orderId))?.value ?? null;
  const view = await getOrderForViewer(orderId, {
    userId: session?.user.id ?? null,
    token: token ?? cookieToken,
  });
  if (!view) return { ok: false as const, message: "Pedido não encontrado." };
  const result = await requestReturn(orderId, reason);
  if (result.ok) {
    await sendTelegram(`Desistência solicitada no pedido #${view.order.orderNumber}. Veja no painel.`).catch(
      () => {},
    );
    revalidatePath(`/pedido/${orderId}`);
  }
  return result;
}

/** Avaliação a partir do pedido entregue (RN-07-001). Acesso conferido pelo pedido. */
export async function submitReviewAction(input: unknown, token: string | null) {
  const { reviewSchema, submitReview } = await import("@/server/modules/avaliacoes/reviews");
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const session = await getSession();
  const cookieToken = (await cookies()).get(orderCookieName(parsed.data.orderId))?.value ?? null;
  const view = await getOrderForViewer(parsed.data.orderId, {
    userId: session?.user.id ?? null,
    token: token ?? cookieToken,
  });
  if (!view) return { ok: false as const, message: "Pedido não encontrado." };
  const r = await submitReview(parsed.data, session?.user.id ?? null);
  if (r.ok) revalidatePath(`/pedido/${parsed.data.orderId}`);
  return r;
}
