import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CatalogFilters, ProductCard, SortOption } from "@/server/modules/catalogo/queries";
import { withParam } from "./catalog-params";
import { ProductGrid } from "./product-card";

const sorts: { value: SortOption; label: string }[] = [
  { value: "recentes", label: "Mais recentes" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
];

export { parseSort } from "./catalog-params";

/** Catálogo (LOJ-02): chips de coleção + ordenação por formulário GET (funciona sem JavaScript). */
export function CatalogView({
  title,
  intro,
  products,
  categories,
  activeCategory,
  sort,
  basePath,
  hiddenQuery,
  facets,
  filters,
  hasMore,
  searchParams,
}: {
  title: string;
  intro?: string;
  products: ProductCard[];
  categories: { slug: string; name: string }[];
  activeCategory?: string;
  sort: SortOption;
  basePath: string;
  hiddenQuery?: string;
  facets?: { colors: string[]; sizes: string[] };
  filters?: CatalogFilters;
  hasMore?: boolean;
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-12 lg:py-12">
      <h1 className="text-2xl font-light tracking-wide lg:text-3xl">{title}</h1>
      {intro && <p className="text-muted-foreground mt-2 max-w-2xl">{intro}</p>}
      <div className="border-border mt-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <nav aria-label="Coleções" className="flex flex-wrap gap-2">
          <Chip href="/veus" active={!activeCategory}>
            Todos
          </Chip>
          {categories.map((c) => (
            <Chip key={c.slug} href={`/colecoes/${c.slug}`} active={activeCategory === c.slug}>
              {c.name}
            </Chip>
          ))}
        </nav>
        <details
          className="w-full lg:w-auto"
          open={
            !!(
              filters?.colors?.length ||
              filters?.sizes?.length ||
              filters?.minPriceCents ||
              filters?.maxPriceCents
            )
          }
        >
          <summary className="border-border bg-surface flex min-h-11 cursor-pointer items-center border px-4 text-sm">
            Filtrar e ordenar
          </summary>
          <form
            action={basePath}
            className="border-border bg-surface mt-3 flex flex-col gap-4 border p-4 text-sm lg:min-w-96"
          >
            {hiddenQuery !== undefined && <input type="hidden" name="q" value={hiddenQuery} />}
            {facets && facets.colors.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-xs tracking-[0.2em] uppercase">Cor</legend>
                <div className="flex flex-wrap gap-3">
                  {facets.colors.map((c) => (
                    <label key={c} className="flex min-h-11 items-center gap-2">
                      <input
                        type="checkbox"
                        name="cor"
                        value={c}
                        defaultChecked={filters?.colors?.includes(c)}
                      />{" "}
                      {c}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {facets && facets.sizes.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-xs tracking-[0.2em] uppercase">Tamanho</legend>
                <div className="flex flex-wrap gap-3">
                  {facets.sizes.map((t) => (
                    <label key={t} className="flex min-h-11 items-center gap-2">
                      <input
                        type="checkbox"
                        name="tamanho"
                        value={t}
                        defaultChecked={filters?.sizes?.includes(t)}
                      />{" "}
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <fieldset className="flex items-end gap-2">
              <legend className="mb-2 text-xs tracking-[0.2em] uppercase">Preço (R$)</legend>
              <label className="flex flex-col gap-1">
                De
                <input
                  name="de"
                  inputMode="numeric"
                  defaultValue={filters?.minPriceCents ? filters.minPriceCents / 100 : ""}
                  className="border-border h-11 w-24 border px-2"
                />
              </label>
              <label className="flex flex-col gap-1">
                Até
                <input
                  name="ate"
                  inputMode="numeric"
                  defaultValue={filters?.maxPriceCents ? filters.maxPriceCents / 100 : ""}
                  className="border-border h-11 w-24 border px-2"
                />
              </label>
            </fieldset>
            <label className="flex flex-col gap-1">
              Ordenar
              <select name="ordem" defaultValue={sort} className="border-border bg-surface h-11 border px-2">
                {sorts.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-foreground text-background h-11 px-5 text-xs tracking-widest uppercase"
              >
                Aplicar
              </button>
              <Link
                href={hiddenQuery ? `${basePath}?q=${encodeURIComponent(hiddenQuery)}` : basePath}
                className="flex h-11 items-center underline"
              >
                Limpar
              </Link>
            </div>
          </form>
        </details>
      </div>
      <p className="text-muted-foreground my-4 text-sm" aria-live="polite">
        {products.length} {products.length === 1 ? "véu" : "véus"}
      </p>
      <ProductGrid products={products} />
      {hasMore && searchParams && (
        <div className="mt-10 flex justify-center">
          <Link
            href={withParam(searchParams, "mostrar", String((Number(searchParams.mostrar) || 1) + 1))}
            scroll={false}
            className="border-foreground flex min-h-11 items-center border px-6 text-xs tracking-widest uppercase"
          >
            Carregar mais
          </Link>
        </div>
      )}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center border px-4 text-sm",
        active ? "border-foreground bg-foreground text-background" : "border-border bg-surface",
      )}
    >
      {children}
    </Link>
  );
}
