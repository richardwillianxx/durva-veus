import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { listCategories, listPublishedSlugs } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

/** Sitemap só com páginas públicas e véus publicados (RN-01-001). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([listPublishedSlugs(), listCategories()]);
  const fixed = [
    "",
    "/veus",
    "/sobre",
    "/como-usar",
    "/contato",
    "/politicas/trocas-e-devolucoes",
    "/politicas/privacidade",
    "/politicas/cookies",
    "/politicas/termos",
  ];
  return [
    ...fixed.map((path) => ({
      url: `${site.url}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.5,
    })),
    ...categories.map((c) => ({
      url: `${site.url}/colecoes/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${site.url}/veus/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
