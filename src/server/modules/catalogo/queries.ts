import { and, asc, avg, count, desc, eq, inArray, min, sql, sum } from "drizzle-orm";
import { db } from "@/server/db";
import {
  categories,
  productImages,
  products,
  productSlugRedirects,
  productVariants,
  reviews,
} from "@/server/db/schema";

export type SortOption = "recentes" | "menor-preco" | "maior-preco";

export type ProductCard = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  fromPriceCents: number;
  inStock: boolean;
  imageUrl: string | null;
  imageAlt: string;
};

const activeVariant = and(eq(productVariants.productId, products.id), eq(productVariants.isActive, true));

/** Véus publicados (RN-01-001) com menor preço e disponibilidade calculados no banco (RN-01-003). */
export type CatalogFilters = {
  colors?: string[];
  sizes?: string[];
  minPriceCents?: number;
  maxPriceCents?: number;
};

export async function listProducts(
  opts: {
    categorySlug?: string;
    q?: string;
    sort?: SortOption;
    limit?: number;
    offset?: number;
  } & CatalogFilters = {},
) {
  const filters = [eq(products.isPublished, true)];
  // Filtros por variação: o véu aparece se alguma variação ativa combina (cor, tamanho, faixa de preço).
  const variantFilters = [eq(productVariants.isActive, true)];
  if (opts.colors?.length) variantFilters.push(inArray(productVariants.color, opts.colors));
  if (opts.sizes?.length) variantFilters.push(inArray(productVariants.size, opts.sizes));
  if (opts.minPriceCents !== undefined)
    variantFilters.push(sql`${productVariants.priceCents} >= ${opts.minPriceCents}`);
  if (opts.maxPriceCents !== undefined)
    variantFilters.push(sql`${productVariants.priceCents} <= ${opts.maxPriceCents}`);
  if (variantFilters.length > 1) {
    filters.push(
      sql`exists (select 1 from ${productVariants} where ${productVariants.productId} = ${products.id} and ${and(...variantFilters)})`,
    );
  }
  if (opts.categorySlug) filters.push(eq(categories.slug, opts.categorySlug));
  const term = opts.q?.trim().slice(0, 80);
  if (term) {
    const pattern = `%${term.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    filters.push(
      sql`(immutable_unaccent(${products.name}) ilike immutable_unaccent(${pattern}) or immutable_unaccent(${products.description}) ilike immutable_unaccent(${pattern}) or immutable_unaccent(${categories.name}) ilike immutable_unaccent(${pattern}))`,
    );
  }

  const fromPrice = min(productVariants.priceCents);
  const order =
    opts.sort === "menor-preco"
      ? [asc(fromPrice), asc(products.name)]
      : opts.sort === "maior-preco"
        ? [desc(fromPrice), asc(products.name)]
        : [desc(products.createdAt)];

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      categoryName: categories.name,
      fromPriceCents: fromPrice,
      totalStock: sum(productVariants.stock).mapWith(Number),
    })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .innerJoin(productVariants, activeVariant)
    .where(and(...filters))
    .groupBy(products.id, categories.name)
    .orderBy(...order)
    .limit(opts.limit ?? 60)
    .offset(opts.offset ?? 0);

  const covers = await coverImages(rows.map((r) => r.id));
  return rows.map<ProductCard>((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    fromPriceCents: r.fromPriceCents ?? 0,
    inStock: (r.totalStock ?? 0) > 0,
    imageUrl: covers.get(r.id)?.url ?? null,
    imageAlt: covers.get(r.id)?.altText ?? r.name,
  }));
}

async function coverImages(productIds: string[]) {
  const map = new Map<string, { url: string; altText: string }>();
  if (productIds.length === 0) return map;
  const imgs = await db
    .select()
    .from(productImages)
    .where(inArray(productImages.productId, productIds))
    .orderBy(asc(productImages.sortOrder));
  for (const img of imgs) if (!map.has(img.productId)) map.set(img.productId, img);
  return map;
}

export async function listCategories() {
  return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function getCategory(slug: string) {
  const [c] = await db.select().from(categories).where(eq(categories.slug, slug));
  return c ?? null;
}

/** Página do véu: só publicado, com variações ativas, fotos e avaliações aprovadas (RN-07-002). */
export async function getProductBySlug(slug: string) {
  const [row] = await db
    .select({ product: products, category: categories })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.slug, slug), eq(products.isPublished, true)));
  if (!row) return null;

  const [variants, images, approved, [stats]] = await Promise.all([
    db
      .select()
      .from(productVariants)
      .where(and(eq(productVariants.productId, row.product.id), eq(productVariants.isActive, true)))
      .orderBy(asc(productVariants.priceCents), asc(productVariants.color), asc(productVariants.size)),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, row.product.id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        text: reviews.text,
        photoUrl: reviews.photoUrl,
        displayName: reviews.displayName,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(and(eq(reviews.productId, row.product.id), eq(reviews.status, "approved")))
      .orderBy(desc(reviews.createdAt))
      .limit(20),
    db
      .select({ total: count(), average: avg(reviews.rating).mapWith(Number) })
      .from(reviews)
      .where(and(eq(reviews.productId, row.product.id), eq(reviews.status, "approved"))),
  ]);
  if (variants.length === 0) return null;

  return {
    ...row.product,
    category: row.category,
    variants,
    images,
    reviews: approved,
    reviewCount: stats?.total ?? 0,
    reviewAverage: stats?.total ? Math.round((stats.average ?? 0) * 10) / 10 : null,
  };
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

/** Slug antigo → slug atual, para 301 (RN-01-004). */
export async function findRedirect(oldSlug: string): Promise<string | null> {
  const [r] = await db
    .select({ slug: products.slug })
    .from(productSlugRedirects)
    .innerJoin(products, eq(products.id, productSlugRedirects.productId))
    .where(and(eq(productSlugRedirects.oldSlug, oldSlug), eq(products.isPublished, true)));
  return r?.slug ?? null;
}

/** Para sitemap e feed: só publicados (RN-01-001). */
export async function listPublishedSlugs() {
  return db
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(eq(products.isPublished, true));
}

/** Opções de filtro: cores e tamanhos que existem em véus publicados (da coleção, se informada). */
export async function catalogFacets(categorySlug?: string) {
  const where = [eq(products.isPublished, true), eq(productVariants.isActive, true)];
  if (categorySlug) where.push(eq(categories.slug, categorySlug));
  const rows = await db
    .selectDistinct({ color: productVariants.color, size: productVariants.size })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(...where));
  const collator = new Intl.Collator("pt-BR");
  return {
    colors: [...new Set(rows.map((r) => r.color))].sort(collator.compare),
    sizes: [...new Set(rows.map((r) => r.size))].sort(collator.compare),
  };
}
