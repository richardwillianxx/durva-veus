"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { dataRequests } from "@/server/db/schema";
import { deleteImage } from "@/server/integrations/r2";
import { audit } from "@/server/modules/admin/audit";
import { advanceOrder, cancelAndRefund, clearReview, resyncPayment } from "@/server/modules/admin/orders";
import {
  addImage,
  adjustStock,
  adjustStockSchema,
  createProduct,
  moderateReview,
  moveImageToCover,
  productSchema,
  removeImage,
  saveVariant,
  updateProduct,
  variantSchema,
} from "@/server/modules/admin/products";
import { createLabel, setTrackingCode } from "@/server/modules/admin/shipping";

/** Toda ação começa conferindo admin + 2FA no servidor (SEG-15, TO-06). */

const uuid = z.uuid();
const fail = (message: string) => ({ ok: false as const, message });

export async function advanceOrderAction(
  orderId: string,
  to: "ready_for_pickup" | "delivered" | "shipped",
  trackingCode?: string,
) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(orderId).success || !["ready_for_pickup", "delivered", "shipped"].includes(to))
    return fail("Dados inválidos.");
  const code = trackingCode?.trim().slice(0, 40);
  if (to === "shipped" && code) await setTrackingCode(userId, orderId, code);
  const r = await advanceOrder(userId, orderId, to, { trackingCode: code });
  revalidatePath(`/admin/pedidos/${orderId}`);
  return r;
}

export async function cancelOrderAction(orderId: string, reason: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(orderId).success) return fail("Pedido inválido.");
  const r = await cancelAndRefund(userId, orderId, String(reason ?? "").slice(0, 300));
  revalidatePath(`/admin/pedidos/${orderId}`);
  return r;
}

export async function createLabelAction(orderId: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(orderId).success) return fail("Pedido inválido.");
  const r = await createLabel(userId, orderId);
  revalidatePath(`/admin/pedidos/${orderId}`);
  return r;
}

export async function clearReviewAction(orderId: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(orderId).success) return fail("Pedido inválido.");
  await clearReview(userId, orderId);
  revalidatePath(`/admin/pedidos/${orderId}`);
  return { ok: true as const };
}

export async function saveProductAction(id: string | null, input: unknown) {
  const { userId } = await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  if (id) {
    if (!uuid.safeParse(id).success) return fail("Véu inválido.");
    const r = await updateProduct(userId, id, parsed.data);
    revalidatePath(`/admin/veus/${id}`);
    return r;
  }
  const r = await createProduct(userId, parsed.data);
  if (r.ok && r.id) redirect(`/admin/veus/${r.id}`);
  return r;
}

export async function saveVariantAction(productId: string, input: unknown) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(productId).success) return fail("Véu inválido.");
  const parsed = variantSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  const r = await saveVariant(userId, productId, parsed.data);
  revalidatePath(`/admin/veus/${productId}`);
  return r;
}

export async function adjustStockAction(productId: string, input: unknown) {
  const { userId } = await requireAdmin();
  const parsed = adjustStockSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  const r = await adjustStock(userId, parsed.data);
  revalidatePath(`/admin/veus/${productId}`);
  return r;
}

export async function addImageAction(productId: string, url: string, altText: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(productId).success) return fail("Véu inválido.");
  const r = await addImage(userId, productId, String(url), String(altText ?? ""));
  revalidatePath(`/admin/veus/${productId}`);
  return r;
}

export async function removeImageAction(imageId: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(imageId).success) return fail("Foto inválida.");
  const img = await removeImage(userId, imageId);
  if (img) {
    await deleteImage(img.url).catch(() => {});
    revalidatePath(`/admin/veus/${img.productId}`);
  }
  return { ok: true as const };
}

export async function coverImageAction(imageId: string, productId: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(imageId).success) return fail("Foto inválida.");
  await moveImageToCover(userId, imageId);
  revalidatePath(`/admin/veus/${productId}`);
  return { ok: true as const };
}

export async function moderateReviewAction(reviewId: string, status: "approved" | "rejected" | "removed") {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(reviewId).success || !["approved", "rejected", "removed"].includes(status))
    return fail("Dados inválidos.");
  const r = await moderateReview(userId, reviewId, status);
  revalidatePath("/admin/avaliacoes");
  return r;
}

export async function closeDataRequestAction(requestId: string, status: "done" | "rejected", note: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(requestId).success || !["done", "rejected"].includes(status))
    return fail("Dados inválidos.");
  await db.transaction(async (tx) => {
    await tx
      .update(dataRequests)
      .set({ status, note: String(note ?? "").slice(0, 500), completedAt: new Date() })
      .where(eq(dataRequests.id, requestId));
    await audit(tx, {
      actorId: userId,
      action: `data_request.${status}`,
      entity: "data_request",
      entityId: requestId,
    });
  });
  revalidatePath("/admin/clientes");
  return { ok: true as const };
}

export async function resyncPaymentAction(orderId: string) {
  const { userId } = await requireAdmin();
  if (!uuid.safeParse(orderId).success) return fail("Pedido inválido.");
  const r = await resyncPayment(userId, orderId);
  revalidatePath(`/admin/pedidos/${orderId}`);
  return r;
}
