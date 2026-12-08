import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView, parseSort } from "@/components/loja/catalog-view";
import { getCategory, listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/colecoes/[slug]">): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};
  return {
    title: `Véus para ${category.name.toLowerCase()}`,
    description:
      category.description ??
      `Véus da coleção ${category.name} da Durva Véus. Entrega para todo o Brasil ou retirada em mãos.`,
    alternates: { canonical: `/colecoes/${category.slug}` },
  };
}

export default async function ColecaoPage({ params, searchParams }: PageProps<"/colecoes/[slug]">) {
  const { slug } = await params;
  const sort = parseSort((await searchParams).ordem);
  const [category, categories] = await Promise.all([getCategory(slug), listCategories()]);
  if (!category) notFound();
  const products = await listProducts({ categorySlug: slug, sort });
  return (
    <CatalogView
      title={category.name}
      intro={category.description ?? undefined}
      products={products}
      categories={categories}
      activeCategory={slug}
      sort={sort}
      basePath={`/colecoes/${slug}`}
    />
  );
}
