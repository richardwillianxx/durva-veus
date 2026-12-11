import type { Metadata } from "next";
import { Search } from "lucide-react";
import { CatalogView } from "@/components/loja/catalog-view";
import { parseCatalogParams } from "@/components/loja/catalog-params";
import { listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar véus",
  robots: { index: false, follow: true },
};

export default async function BuscaPage({ searchParams }: PageProps<"/busca">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const { sort, filters, shown } = parseCatalogParams(sp);
  const [rows, categories] = await Promise.all([
    q ? listProducts({ q, sort, ...filters, limit: shown + 1 }) : Promise.resolve([]),
    listCategories(),
  ]);
  const products = rows.slice(0, shown);
  return (
    <>
      <form action="/busca" role="search" className="mx-auto max-w-7xl px-4 pt-8 lg:px-12">
        <label className="border-border bg-surface flex h-12 items-center gap-2 rounded-full border px-3">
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
        filters={filters}
        hasMore={rows.length > shown}
        searchParams={sp}
      />
    </>
  );
}
