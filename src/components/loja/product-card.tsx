import Link from "next/link";
import { formatBRL } from "@/lib/money";
import type { ProductCard as Card } from "@/server/modules/catalogo/queries";
import { VeilImage } from "./veil-image";

export function ProductCard({ product, priority }: { product: Card; priority?: boolean }) {
  return (
    <Link href={`/veus/${product.slug}`} className="group flex flex-col gap-2">
      <div className="relative">
        <VeilImage
          src={product.imageUrl}
          alt={product.imageAlt}
          priority={priority}
          className="transition-opacity group-hover:opacity-90"
        />
        {!product.inStock && (
          <span className="bg-surface absolute top-2 left-2 px-2 py-0.5 text-xs tracking-wide">Esgotado</span>
        )}
      </div>
      <span className="text-muted-foreground text-xs tracking-[0.15em] uppercase">
        {product.categoryName}
      </span>
      <span className="text-[0.95rem] leading-snug">{product.name}</span>
      <span className="text-sm">
        <span className="sr-only">A partir de </span>
        {formatBRL(product.fromPriceCents)}
      </span>
    </Link>
  );
}

export function ProductGrid({
  products,
  emptyText = "Nenhum véu encontrado.",
}: {
  products: Card[];
  emptyText?: string;
}) {
  if (products.length === 0) {
    return <p className="text-muted-foreground py-16 text-center">{emptyText}</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
