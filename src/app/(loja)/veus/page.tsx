import type { Metadata } from "next";
import { CatalogView } from "@/components/loja/catalog-view";
import { parseCatalogParams } from "@/components/loja/catalog-params";
import { catalogFacets, listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Todos os véus",
  description:
    "Véus de missa, noivas, primeira comunhão e infantil. Compre online com entrega para todo o Brasil.",
  alternates: { canonical: "/veus" },
};

export default async function VeusPage({ searchParams }: PageProps<"/veus">) {
  const sp = await searchParams;
  const { sort, filters, shown } = parseCatalogParams(sp);
  const [rows, categories, facets] = await Promise.all([
    listProducts({ sort, ...filters, limit: shown + 1 }),
    listCategories(),
    catalogFacets(),
  ]);
  return (
    <CatalogView
      title="Todos os véus"
      products={rows.slice(0, shown)}
      hasMore={rows.length > shown}
      categories={categories}
      sort={sort}
      basePath="/veus"
      facets={facets}
      filters={filters}
      searchParams={sp}
    />
  );
}
