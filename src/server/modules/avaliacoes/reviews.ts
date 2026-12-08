import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import {
  consents,
  favorites,
  orderItems,
  orders,
  products,
  productVariants,
  reviews,
  stockAlerts,
} from "@/server/db/schema";
import { commerce } from "@/lib/config";
import { emailSchema } from "@/lib/validation";
import { site } from "@/lib/site";
import { actionEmail, sendEmail } from "@/server/integrations/email";
import { isOwnImageUrl } from "@/server/integrations/r2";
import { firstName } from "@/server/modules/notificacoes/pedidos";

export const reviewSchema = z.object({
  orderId: z.uuid(),
  productId: z.uuid(),
  rating: z.int().min(1).max(5),
  text: z.string().trim().min(10, "Escreva pelo menos 10 caracteres.").max(1000),
  photoUrl: z.string().url().max(500).optional(),
  publishConsent: z.literal(true, "Para publicar, aceite a exibição do primeiro nome e da foto."),
});

/** Nome exibido: primeiro nome + inicial do sobrenome (RN-07-003). */
export function displayNameFor(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0] ?? "Cliente";
  const last = parts.length > 1 ? parts.at(-1)! : "";
  return last ? `${first} ${last[0]!.toUpperCase()}.` : first;
}

export type ReviewResult = { ok: true } | { ok: false; message: string };

/** Avaliação (RN-07-001, RN-07-002): pedido entregue com o véu, uma por véu por pedido, nasce pendente. */
export async function submitReview(
  input: z.infer<typeof reviewSchema>,
  userId: string | null,
): Promise<ReviewResult> {
  if (input.photoUrl && !isOwnImageUrl(input.photoUrl, "review"))
    return { ok: false, message: "Foto inválida." };
  const [order] = await db.select().from(orders).where(eq(orders.id, input.orderId));
  if (!order || order.status !== "delivered")
    return { ok: false, message: "Só é possível avaliar pedidos entregues." };
  const [item] = await db
    .select({ id: orderItems.id })
    .from(orderItems)
    .where(and(eq(orderItems.orderId, input.orderId), eq(orderItems.productId, input.productId)));
  if (!item) return { ok: false, message: "Este véu não faz parte do pedido." };
  const inserted = await db
    .insert(reviews)
    .values({
      orderId: input.orderId,
      productId: input.productId,
      userId,
      rating: input.rating,
      text: input.text,
      photoUrl: input.photoUrl,
      displayName: displayNameFor(order.customerName),
    })
    .onConflictDoNothing()
    .returning({ id: reviews.id });
  if (inserted.length === 0) return { ok: false, message: "Você já avaliou este véu neste pedido." };
  return { ok: true };
}

export async function toggleFavorite(userId: string, productId: string): Promise<boolean> {
  const deleted = await db
    .delete(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)))
    .returning();
  if (deleted.length > 0) return false;
  await db.insert(favorites).values({ userId, productId }).onConflictDoNothing();
  return true;
}

export const stockAlertSchema = z.object({
  productId: z.uuid(),
  email: emailSchema,
  consent: z.literal(true, "Marque a caixa para receber o aviso."),
});

/** Avise-me (RN-07-004): consentimento explícito, um e-mail quando voltar. */
export async function createStockAlert(
  input: z.infer<typeof stockAlertSchema>,
  userId: string | null,
  ipHash: string,
) {
  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, input.productId), eq(products.isPublished, true)));
  if (!product) return { ok: false as const, message: "Véu não encontrado." };
  const [existing] = await db
    .select({ id: stockAlerts.id })
    .from(stockAlerts)
    .where(
      and(
        eq(stockAlerts.productId, input.productId),
        eq(stockAlerts.email, input.email),
        isNull(stockAlerts.notifiedAt),
      ),
    );
  if (existing) return { ok: true as const };
  await db.transaction(async (tx) => {
    const [consent] = await tx
      .insert(consents)
      .values({
        userId,
        email: input.email,
        type: "stock_alert",
        granted: true,
        policyVersion: commerce.policyVersion,
        ipHash,
      })
      .returning();
    await tx
      .insert(stockAlerts)
      .values({ productId: input.productId, email: input.email, consentId: consent!.id });
  });
  return { ok: true as const };
}

/** Quando o véu volta ao estoque: um e-mail por pedido de aviso, marcado como enviado. */
export async function notifyStockAlerts(productId: string, send: typeof sendEmail = sendEmail) {
  const [product] = await db.select().from(products).where(eq(products.id, productId));
  if (!product?.isPublished) return 0;
  const variants = await db
    .select({ stock: productVariants.stock })
    .from(productVariants)
    .where(and(eq(productVariants.productId, productId), eq(productVariants.isActive, true)));
  if (!variants.some((v) => v.stock > 0)) return 0;
  const pending = await db
    .select()
    .from(stockAlerts)
    .where(and(eq(stockAlerts.productId, productId), isNull(stockAlerts.notifiedAt)));
  let sent = 0;
  for (const alert of pending) {
    // Marca antes de enviar: na dúvida, prefere não repetir o e-mail.
    const claimed = await db
      .update(stockAlerts)
      .set({ notifiedAt: new Date() })
      .where(and(eq(stockAlerts.id, alert.id), isNull(stockAlerts.notifiedAt)))
      .returning();
    if (claimed.length === 0) continue;
    const url = `${site.url}/veus/${product.slug}`;
    await send({
      to: alert.email,
      subject: `${product.name} voltou — Durva Véus`,
      text: `O véu ${product.name} voltou ao estoque: ${url}`,
      html: actionEmail(
        `${product.name} voltou`,
        "O véu que você pediu para avisar está disponível de novo.",
        "Ver o véu",
        url,
      ),
    }).catch(() => {});
    sent++;
  }
  return sent;
}

export { firstName };
