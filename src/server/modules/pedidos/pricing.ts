import { and, asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, type Tx } from "@/server/db";
import { productImages, products, productVariants } from "@/server/db/schema";
import { lineTotal, sumCents } from "@/lib/money";
import {
  quoteMelhorEnvio,
  ShippingUnavailableError,
  type ShippingOption,
} from "@/server/modules/frete/melhor-envio";

export const cartLinesSchema = z
  .array(z.object({ variantId: z.uuid(), quantity: z.int().min(1).max(10) }))
  .min(1, "O carrinho está vazio.")
  .max(30);
export type CartLinesInput = z.infer<typeof cartLinesSchema>;

export const zipSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .pipe(z.string().length(8, "CEP deve ter 8 dígitos."));

export type PricedLine = {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  stock: number;
  imageUrl: string | null;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
};

export type CartProblem = {
  variantId: string;
  kind: "unavailable" | "insufficient_stock";
  available?: number;
};

export type PricedCart = { lines: PricedLine[]; problems: CartProblem[]; subtotalCents: number };

/** Junta linhas repetidas da mesma variação. */
export function mergeLines(lines: CartLinesInput): CartLinesInput {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.variantId, (map.get(l.variantId) ?? 0) + l.quantity);
  return [...map].map(([variantId, quantity]) => ({ variantId, quantity }));
}

/**
 * Relê preço e estoque do banco (RN-02-001, RN-01-003). Nada do navegador além de ID e quantidade.
 * Variação inexistente, inativa ou de véu não publicado vira problema "unavailable".
 */
export async function priceCart(input: CartLinesInput, tx: Tx | typeof db = db): Promise<PricedCart> {
  const lines = mergeLines(input);
  const ids = lines.map((l) => l.variantId);
  const rows = await tx
    .select({
      variant: productVariants,
      product: { id: products.id, name: products.name, slug: products.slug },
    })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .where(
      and(
        inArray(productVariants.id, ids),
        eq(productVariants.isActive, true),
        eq(products.isPublished, true),
      ),
    );
  const byId = new Map(rows.map((r) => [r.variant.id, r]));

  const productIds = [...new Set(rows.map((r) => r.product.id))];
  const imgs = productIds.length
    ? await tx
        .select({ productId: productImages.productId, url: productImages.url })
        .from(productImages)
        .where(inArray(productImages.productId, productIds))
        .orderBy(asc(productImages.sortOrder))
    : [];
  const cover = new Map<string, string>();
  for (const i of imgs) if (!cover.has(i.productId)) cover.set(i.productId, i.url);

  const priced: PricedLine[] = [];
  const problems: CartProblem[] = [];
  for (const l of lines) {
    const r = byId.get(l.variantId);
    if (!r) {
      problems.push({ variantId: l.variantId, kind: "unavailable" });
      continue;
    }
    if (r.variant.stock < l.quantity) {
      problems.push({ variantId: l.variantId, kind: "insufficient_stock", available: r.variant.stock });
    }
    priced.push({
      variantId: r.variant.id,
      productId: r.product.id,
      productName: r.product.name,
      productSlug: r.product.slug,
      variantLabel: `${r.variant.color} · ${r.variant.size}`,
      unitPriceCents: r.variant.priceCents,
      quantity: l.quantity,
      lineTotalCents: lineTotal(r.variant.priceCents, l.quantity),
      stock: r.variant.stock,
      imageUrl: cover.get(r.product.id) ?? null,
      weightGrams: r.variant.weightGrams,
      lengthCm: r.variant.lengthCm,
      widthCm: r.variant.widthCm,
      heightCm: r.variant.heightCm,
    });
  }
  return { lines: priced, problems, subtotalCents: sumCents(priced.map((p) => p.lineTotalCents)) };
}

export type DeliveryOption =
  | { id: "pickup"; kind: "pickup"; name: string; priceCents: 0; deliveryDays: null }
  | {
      id: `me:${number}`;
      kind: "melhor_envio";
      serviceId: number;
      name: string;
      priceCents: number;
      deliveryDays: number;
    };

export const PICKUP_OPTION: DeliveryOption = {
  id: "pickup",
  kind: "pickup",
  name: "Retirada em mãos (grátis)",
  priceCents: 0,
  deliveryDays: null,
};

/** Opções de entrega: Melhor Envio (se disponível) + retirada em mãos (RN-04-001, RN-04-003). */
export async function deliveryOptions(
  zip: string,
  lines: PricedLine[],
  quote: typeof quoteMelhorEnvio = quoteMelhorEnvio,
): Promise<{ options: DeliveryOption[]; shippingUnavailable: boolean }> {
  let quoted: ShippingOption[] = [];
  let shippingUnavailable = false;
  try {
    quoted = await quote(
      zip,
      lines.map((l) => ({
        id: l.variantId,
        widthCm: l.widthCm,
        heightCm: l.heightCm,
        lengthCm: l.lengthCm,
        weightGrams: l.weightGrams,
        unitPriceCents: l.unitPriceCents,
        quantity: l.quantity,
      })),
    );
  } catch (err) {
    if (!(err instanceof ShippingUnavailableError)) throw err;
    shippingUnavailable = true;
  }
  return {
    shippingUnavailable,
    options: [
      ...quoted.map<DeliveryOption>((q) => ({
        id: `me:${q.serviceId}`,
        kind: "melhor_envio",
        serviceId: q.serviceId,
        name: q.company ? `${q.company} ${q.name}` : q.name,
        priceCents: q.priceCents,
        deliveryDays: q.deliveryDays,
      })),
      PICKUP_OPTION,
    ],
  };
}
