import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { products, productSlugRedirects, productVariants } from "@/server/db/schema";
import { findRedirect, getProductBySlug, listProducts } from "@/server/modules/catalogo/queries";
import { resetDb, seedVariant } from "./helpers";

describe("RN-01-001 vitrine só com véus publicados", () => {
  beforeEach(resetDb);

  it("não deve listar nem abrir véu não publicado", async () => {
    const { product } = await seedVariant({ published: false });
    expect(await listProducts()).toHaveLength(0);
    expect(await getProductBySlug(product.slug)).toBeNull();
  });

  it("deve listar véu publicado com o menor preço das variações ativas", async () => {
    const { product } = await seedVariant({ priceCents: 18990 });
    await db.insert(productVariants).values({
      productId: product.id,
      color: "Preto",
      size: "Grande",
      sku: "SKU-PRETO",
      priceCents: 15990,
      stock: 0,
      weightGrams: 150,
      lengthCm: 25,
      widthCm: 20,
      heightCm: 3,
    });
    const [card] = await listProducts();
    expect(card!.fromPriceCents).toBe(15990);
    expect(card!.inStock).toBe(true);
  });

  it("RN-01-002 deve marcar véu sem estoque como esgotado", async () => {
    await seedVariant({ stock: 0 });
    const [card] = await listProducts();
    expect(card!.inStock).toBe(false);
  });

  it("deve encontrar o véu na busca sem acento", async () => {
    await seedVariant();
    expect(await listProducts({ q: "veu mantilha" })).toHaveLength(1);
    expect(await listProducts({ q: "renda" })).toHaveLength(1);
    expect(await listProducts({ q: "inexistente" })).toHaveLength(0);
    expect(await listProducts({ q: "%" })).toHaveLength(0);
  });

  it("RN-01-004 deve achar o slug novo quando o antigo é acessado", async () => {
    const { product } = await seedVariant();
    await db.insert(productSlugRedirects).values({ oldSlug: "veu-antigo", productId: product.id });
    expect(await findRedirect("veu-antigo")).toBe(product.slug);
    await db.update(products).set({ isPublished: false }).where(eq(products.id, product.id));
    expect(await findRedirect("veu-antigo")).toBeNull();
  });
});

describe("RN-01-001 feed do Merchant Center", () => {
  beforeEach(resetDb);

  it("deve listar só variações ativas de véus publicados, com preço e estoque reais", async () => {
    const { buildMerchantFeed } = await import("@/server/modules/catalogo/merchant-feed");
    const pub = await seedVariant({ priceCents: 18990, stock: 2 });
    await seedVariant({ published: false });
    const feed = await buildMerchantFeed();
    expect(feed.match(/<item>/g)).toHaveLength(1);
    expect(feed).toContain(`<g:id>${pub.variant.sku}</g:id>`);
    expect(feed).toContain("<g:price>189.90 BRL</g:price>");
    expect(feed).toContain("<g:availability>in_stock</g:availability>");
  });
});

describe("MOD-01 filtros do catálogo", () => {
  beforeEach(resetDb);

  it("deve filtrar por cor, tamanho e faixa de preço e listar as opções", async () => {
    const { catalogFacets } = await import("@/server/modules/catalogo/queries");
    const a = await seedVariant({ priceCents: 10000 }); // Branco · Médio
    const b = await seedVariant({ priceCents: 30000 });
    await db
      .update(productVariants)
      .set({ color: "Preto", size: "Grande" })
      .where(eq(productVariants.id, b.variant.id));
    expect((await listProducts({ colors: ["Preto"] })).map((p) => p.id)).toEqual([b.product.id]);
    expect((await listProducts({ sizes: ["Médio"] })).map((p) => p.id)).toEqual([a.product.id]);
    expect((await listProducts({ maxPriceCents: 15000 })).map((p) => p.id)).toEqual([a.product.id]);
    expect((await listProducts({ minPriceCents: 20000 })).map((p) => p.id)).toEqual([b.product.id]);
    expect(await listProducts({ colors: ["Preto"], sizes: ["Médio"] })).toHaveLength(0);
    expect(await catalogFacets()).toEqual({ colors: ["Branco", "Preto"], sizes: ["Grande", "Médio"] });
    expect(await listProducts({ limit: 1, offset: 1 })).toHaveLength(1);
  });
});
