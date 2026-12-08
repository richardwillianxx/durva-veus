import type { CatalogFilters, SortOption } from "@/server/modules/catalogo/queries";

export const PAGE_SIZE = 24;
type SP = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : []).map((x) => x.slice(0, 40)).slice(0, 20);
const reais = (v: string | string[] | undefined) => {
  const n = typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) && n >= 0 && n < 1_000_000 ? Math.round(n) * 100 : undefined;
};

export function parseSort(value: string | string[] | undefined): SortOption {
  return value === "menor-preco" || value === "maior-preco" ? value : "recentes";
}

/** Lê filtros da URL (formulário GET, funciona sem JavaScript). Preço em reais inteiros. */
export function parseCatalogParams(sp: SP): { sort: SortOption; filters: CatalogFilters; shown: number } {
  const page = Math.min(20, Math.max(1, Number(sp.mostrar) || 1));
  return {
    sort: parseSort(sp.ordem),
    filters: {
      colors: list(sp.cor),
      sizes: list(sp.tamanho),
      minPriceCents: reais(sp.de),
      maxPriceCents: reais(sp.ate),
    },
    shown: page * PAGE_SIZE,
  };
}

export function withParam(sp: SP, key: string, value: string): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp))
    for (const x of Array.isArray(v) ? v : v ? [v] : []) if (k !== key) params.append(k, x);
  params.set(key, value);
  return `?${params.toString()}`;
}
