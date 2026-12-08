import type { Metadata } from "next";
import { CatalogView, parseSort } from "@/components/loja/catalog-view";
import { listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Todos os véus",
  description:
    "Véus de missa, noivas, primeira comunhão e infantil. Compre online com entrega para todo o Brasil.",
  alternates: { canonical: "/veus" },
};

export default async function VeusPage({ searchParams }: PageProps<"/veus">) {
  const sort = parseSort((await searchParams).ordem);
  const [products, categories] = await Promise.all([listProducts({ sort }), listCategories()]);
  return (
    <CatalogView
      title="Todos os véus"
      products={products}
      categories={categories}
      sort={sort}
      basePath="/veus"
    />
  );
}
