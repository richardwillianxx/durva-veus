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
