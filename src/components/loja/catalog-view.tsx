import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ProductCard, SortOption } from "@/server/modules/catalogo/queries";
import { ProductGrid } from "./product-card";

const sorts: { value: SortOption; label: string }[] = [
  { value: "recentes", label: "Mais recentes" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
];

export function parseSort(value: string | string[] | undefined): SortOption {
  return sorts.some((s) => s.value === value) ? (value as SortOption) : "recentes";
}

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
}: {
  title: string;
  intro?: string;
  products: ProductCard[];
  categories: { slug: string; name: string }[];
  activeCategory?: string;
  sort: SortOption;
  basePath: string;
  hiddenQuery?: string;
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
        <form action={basePath} className="flex items-center gap-2 text-sm">
          {hiddenQuery !== undefined && <input type="hidden" name="q" value={hiddenQuery} />}
          <label htmlFor="ordenar" className="text-muted-foreground">
            Ordenar
          </label>
          <select
            id="ordenar"
            name="ordem"
            defaultValue={sort}
            className="border-border bg-surface h-11 border px-2"
          >
            {sorts.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="border-foreground h-11 border px-3 text-xs tracking-widest uppercase"
          >
            Aplicar
          </button>
        </form>
      </div>
      <p className="text-muted-foreground my-4 text-sm" aria-live="polite">
        {products.length} {products.length === 1 ? "véu" : "véus"}
      </p>
      <ProductGrid products={products} />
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
