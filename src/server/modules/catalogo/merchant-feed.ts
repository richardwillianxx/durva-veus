import { and, asc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { categories, productImages, products, productVariants } from "@/server/db/schema";
import { site } from "@/lib/site";

const xml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
const price = (cents: number) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")} BRL`;

/** Feed do Google Merchant Center: uma entrada por variação ativa de véu publicado (RN-01-001), preço e estoque reais. */
export async function buildMerchantFeed(): Promise<string> {
  const rows = await db
    .select({ p: products, v: productVariants, category: categories.name })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.isPublished, true), eq(productVariants.isActive, true)))
    .orderBy(asc(products.name));
  const imgs = await db.select().from(productImages).orderBy(asc(productImages.sortOrder));
  const imagesBy = new Map<string, string[]>();
  for (const i of imgs) imagesBy.set(i.productId, [...(imagesBy.get(i.productId) ?? []), i.url]);

  const items = rows
    .map(({ p, v, category }) => {
      const images = imagesBy.get(p.id) ?? [];
      return `<item>
<g:id>${xml(v.sku)}</g:id>
<g:item_group_id>${xml(p.id)}</g:item_group_id>
<title>${xml(`${p.name} — ${v.color} ${v.size}`)}</title>
<description>${xml(p.description || p.name)}</description>
<link>${xml(`${site.url}/veus/${p.slug}`)}</link>
${images[0] ? `<g:image_link>${xml(images[0])}</g:image_link>` : ""}
${images
  .slice(1, 10)
  .map((u) => `<g:additional_image_link>${xml(u)}</g:additional_image_link>`)
  .join("")}
<g:availability>${v.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
<g:price>${price(v.priceCents)}</g:price>
<g:condition>new</g:condition>
<g:brand>${xml(site.name)}</g:brand>
<g:identifier_exists>no</g:identifier_exists>
<g:color>${xml(v.color)}</g:color>
<g:size>${xml(v.size)}</g:size>
<g:product_type>${xml(category)}</g:product_type>
<g:google_product_category>Apparel &amp; Accessories &gt; Clothing Accessories</g:google_product_category>
<g:shipping_weight>${v.weightGrams} g</g:shipping_weight>
</item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${xml(site.name)}</title>
<link>${xml(site.url)}</link>
<description>Véus da ${xml(site.name)}</description>
${items}
</channel>
</rss>`;
}
