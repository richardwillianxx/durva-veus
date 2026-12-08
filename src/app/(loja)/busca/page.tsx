import type { Metadata } from "next";
import { Search } from "lucide-react";
import { CatalogView, parseSort } from "@/components/loja/catalog-view";
import { listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar véus",
  robots: { index: false, follow: true },
};

export default async function BuscaPage({ searchParams }: PageProps<"/busca">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const sort = parseSort(sp.ordem);
  const [products, categories] = await Promise.all([
    q ? listProducts({ q, sort }) : Promise.resolve([]),
    listCategories(),
  ]);
  return (
    <>
      <form action="/busca" role="search" className="mx-auto max-w-7xl px-4 pt-8 lg:px-12">
        <label className="border-border bg-surface flex h-12 items-center gap-2 border px-3">
          <Search className="text-muted-foreground size-4" aria-hidden />
          <span className="sr-only">Buscar véus</span>
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Ex.: mantilha, renda, noiva"
            className="w-full bg-transparent outline-none"
          />
        </label>
      </form>
      <CatalogView
        title={q ? `Resultados para “${q}”` : "Buscar véus"}
        products={products}
        categories={categories}
        sort={sort}
        basePath="/busca"
        hiddenQuery={q}
      />
    </>
  );
}
