import { and, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import {
  productImages,
  products,
  productSlugRedirects,
  productVariants,
  reviews,
  stockAdjustments,
} from "@/server/db/schema";
import { isOwnImageUrl } from "@/server/integrations/r2";
import { notifyStockAlerts } from "@/server/modules/avaliacoes/reviews";
import { audit } from "./audit";
import type { AdminResult } from "./orders";

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Preço digitado em reais ("189,90") → centavos, sem ponto flutuante. */
export function parsePriceToCents(value: string): number | null {
  const m = /^\s*(\d{1,6})(?:[.,](\d{1,2}))?\s*$/.exec(
    value.replace(/^R\$\s*/, "").replace(/\.(?=\d{3}(\D|$))/g, ""),
  );
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}

export const productSchema = z.object({
  categoryId: z.uuid("Escolha a coleção."),
  name: z.string().trim().min(3, "Informe o nome.").max(120),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(5000),
  careInstructions: z.string().trim().max(2000),
  seoTitle: z
    .string()
    .trim()
    .max(70)
    .optional()
    .transform((v) => v || null),
  seoDescription: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((v) => v || null),
  isPublished: z.boolean(),
});

export const variantSchema = z.object({
  id: z.uuid().optional(),
  color: z.string().trim().min(1, "Informe a cor.").max(40),
  size: z.string().trim().min(1, "Informe o tamanho.").max(40),
  sku: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[A-Za-z0-9_-]+$/, "SKU só com letras, números, - e _."),
  priceCents: z.int().min(1, "Preço inválido.").max(10_000_000),
  initialStock: z.int().min(0).max(10_000).optional(),
  weightGrams: z.int().min(1).max(30_000),
  lengthCm: z.int().min(1).max(100),
  widthCm: z.int().min(1).max(100),
  heightCm: z.int().min(1).max(100),
  isActive: z.boolean(),
});

export async function createProduct(
  adminId: string,
  input: z.infer<typeof productSchema>,
): Promise<AdminResult & { id?: string }> {
  const slug = slugify(input.slug || input.name);
  if (!slug) return { ok: false, message: "Nome inválido." };
  const [taken] = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug));
  if (taken)
    return { ok: false, message: "Já existe um véu com esse endereço (slug). Mude o nome ou o slug." };
  const [p] = await db.transaction(async (tx) => {
    const rows = await tx
      .insert(products)
      .values({ ...input, slug })
      .returning();
    await audit(tx, {
      actorId: adminId,
      action: "product.create",
      entity: "product",
      entityId: rows[0]!.id,
      after: { name: input.name, slug },
    });
    return rows;
  });
  return { ok: true, id: p!.id };
}

/** Edita o véu. Mudou o slug: guarda o antigo para redirecionar com 301 (RN-01-004). */
export async function updateProduct(
  adminId: string,
  id: string,
  input: z.infer<typeof productSchema>,
): Promise<AdminResult> {
  const [current] = await db.select().from(products).where(eq(products.id, id));
  if (!current) return { ok: false, message: "Véu não encontrado." };
  const slug = slugify(input.slug || current.slug);
  if (slug !== current.slug) {
    const [taken] = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (taken) return { ok: false, message: "Já existe um véu com esse slug." };
  }
  await db.transaction(async (tx) => {
    await tx
      .update(products)
      .set({ ...input, slug })
      .where(eq(products.id, id));
    if (slug !== current.slug) {
      await tx.delete(productSlugRedirects).where(eq(productSlugRedirects.oldSlug, slug));
      await tx
        .insert(productSlugRedirects)
        .values({ oldSlug: current.slug, productId: id })
        .onConflictDoUpdate({ target: productSlugRedirects.oldSlug, set: { productId: id } });
    }
    await audit(tx, {
      actorId: adminId,
      action: "product.update",
      entity: "product",
      entityId: id,
      before: { name: current.name, slug: current.slug, isPublished: current.isPublished },
      after: { name: input.name, slug, isPublished: input.isPublished },
    });
  });
  if (input.isPublished && !current.isPublished) await notifyStockAlerts(id).catch(() => 0);
  return { ok: true };
}

/** Cria ou edita variação. Estoque só muda por ajuste com motivo (RN-08-004); preço editado vai para a auditoria (RN-08-002). */
export async function saveVariant(
  adminId: string,
  productId: string,
  input: z.infer<typeof variantSchema>,
): Promise<AdminResult> {
  const [dupe] = await db
    .select({ id: productVariants.id })
    .from(productVariants)
    .where(eq(productVariants.sku, input.sku));
  if (dupe && dupe.id !== input.id) return { ok: false, message: "SKU já usado em outra variação." };
  const { id, initialStock, ...data } = input;
  await db.transaction(async (tx) => {
    if (id) {
      const [before] = await tx
        .select()
        .from(productVariants)
        .where(and(eq(productVariants.id, id), eq(productVariants.productId, productId)));
      if (!before) throw new Error("Variação não encontrada.");
      await tx.update(productVariants).set(data).where(eq(productVariants.id, id));
      await audit(tx, {
        actorId: adminId,
        action: "variant.update",
        entity: "variant",
        entityId: id,
        before: { priceCents: before.priceCents, isActive: before.isActive },
        after: { priceCents: data.priceCents, isActive: data.isActive },
      });
    } else {
      const [v] = await tx
        .insert(productVariants)
        .values({ ...data, productId, stock: 0 })
        .returning();
      await audit(tx, {
        actorId: adminId,
        action: "variant.create",
        entity: "variant",
        entityId: v!.id,
        after: { sku: data.sku, priceCents: data.priceCents },
      });
      if (initialStock) {
        await tx.update(productVariants).set({ stock: initialStock }).where(eq(productVariants.id, v!.id));
        await tx
          .insert(stockAdjustments)
          .values({ variantId: v!.id, delta: initialStock, reason: "Estoque inicial", adminId });
      }
    }
  });
  return { ok: true };
}

export const adjustStockSchema = z.object({
  variantId: z.uuid(),
  delta: z
    .int()
    .min(-10_000)
    .max(10_000)
    .refine((v) => v !== 0, "Informe uma quantidade diferente de zero."),
  reason: z.string().trim().min(3, "Informe o motivo (ex.: venda presencial).").max(200),
});

/** Ajuste manual de estoque (vendas presenciais e correções): atômico, nunca negativo, com motivo e auditoria (RN-08-004). */
export async function adjustStock(
  adminId: string,
  input: z.infer<typeof adjustStockSchema>,
): Promise<AdminResult> {
  const result = await db.transaction(async (tx) => {
    const [before] = await tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, input.variantId))
      .for("update");
    if (!before) return { ok: false as const, message: "Variação não encontrada." };
    const updated = await tx
      .update(productVariants)
      .set({ stock: sql`${productVariants.stock} + ${input.delta}` })
      .where(and(eq(productVariants.id, input.variantId), gte(productVariants.stock, -input.delta)))
      .returning({ stock: productVariants.stock, productId: productVariants.productId });
    if (updated.length === 0)
      return { ok: false as const, message: `Estoque insuficiente: há ${before.stock} unidade(s).` };
    await tx
      .insert(stockAdjustments)
      .values({ variantId: input.variantId, delta: input.delta, reason: input.reason, adminId });
    await audit(tx, {
      actorId: adminId,
      action: "stock.adjust",
      entity: "variant",
      entityId: input.variantId,
      before: { stock: before.stock },
      after: { stock: updated[0]!.stock, reason: input.reason },
    });
    return {
      ok: true as const,
      productId: updated[0]!.productId,
      restocked: before.stock === 0 && updated[0]!.stock > 0,
    };
  });
  if (result.ok && result.restocked) await notifyStockAlerts(result.productId).catch(() => 0);
  return result.ok ? { ok: true } : result;
}

export async function addImage(
  adminId: string,
  productId: string,
  url: string,
  altText: string,
): Promise<AdminResult> {
  if (!isOwnImageUrl(url, "product")) return { ok: false, message: "Foto inválida." };
  const [{ max } = { max: -1 }] = await db
    .select({ max: sql<number>`coalesce(max(${productImages.sortOrder}), -1)` })
    .from(productImages)
    .where(eq(productImages.productId, productId));
  await db
    .insert(productImages)
    .values({
      productId,
      url,
      altText: altText.trim().slice(0, 200) || "Foto do véu",
      sortOrder: Number(max) + 1,
    });
  await audit(db, { actorId: adminId, action: "image.add", entity: "product", entityId: productId });
  return { ok: true };
}

export async function removeImage(adminId: string, imageId: string) {
  const [img] = await db.delete(productImages).where(eq(productImages.id, imageId)).returning();
  if (img)
    await audit(db, { actorId: adminId, action: "image.remove", entity: "product", entityId: img.productId });
  return img ?? null;
}

export async function moveImageToCover(adminId: string, imageId: string) {
  const [img] = await db.select().from(productImages).where(eq(productImages.id, imageId));
  if (!img) return;
  const [{ min } = { min: 0 }] = await db
    .select({ min: sql<number>`coalesce(min(${productImages.sortOrder}), 0)` })
    .from(productImages)
    .where(eq(productImages.productId, img.productId));
  await db
    .update(productImages)
    .set({ sortOrder: Number(min) - 1 })
    .where(eq(productImages.id, imageId));
  await audit(db, { actorId: adminId, action: "image.cover", entity: "product", entityId: img.productId });
}

/** Moderação (RN-07-002): aprovar, recusar ou remover a pedido da cliente. */
export async function moderateReview(
  adminId: string,
  reviewId: string,
  status: "approved" | "rejected" | "removed",
): Promise<AdminResult> {
  const [before] = await db.select().from(reviews).where(eq(reviews.id, reviewId));
  if (!before) return { ok: false, message: "Avaliação não encontrada." };
  await db.transaction(async (tx) => {
    await tx
      .update(reviews)
      .set({ status, moderatedAt: new Date(), ...(status === "removed" ? { photoUrl: null } : {}) })
      .where(eq(reviews.id, reviewId));
    await audit(tx, {
      actorId: adminId,
      action: `review.${status}`,
      entity: "review",
      entityId: reviewId,
      before: { status: before.status },
      after: { status },
    });
  });
  return { ok: true };
}
