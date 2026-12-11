import Link from "next/link";
import { formatBRL } from "@/lib/money";
import type { ProductCard as Card } from "@/server/modules/catalogo/queries";
import { VeilImage } from "./veil-image";

/** Cartão do véu: foto arredondada que sobe ao passar o mouse e convite para escolher o tamanho. */
export function ProductCard({ product, priority }: { product: Card; priority?: boolean }) {
  return (
    <Link href={`/veus/${product.slug}`} className="group flex flex-col gap-3">
      <div className="relative transition-transform duration-700 ease-(--ease-soft) motion-safe:group-hover:-translate-y-1.5">
        <VeilImage
          src={product.imageUrl}
          alt={product.imageAlt}
          priority={priority}
          className="[&_img]:transition-transform [&_img]:duration-[1.2s] [&_img]:ease-(--ease-soft) motion-safe:group-hover:[&_img]:scale-[1.04]"
        />
        {!product.inStock && (
          <span className="bg-background text-muted-foreground absolute top-3 left-3 rounded-full px-3 py-1 text-[0.7rem] tracking-[0.15em] uppercase">
            Esgotado
          </span>
        )}
        <span
          aria-hidden
          className="bg-background/90 absolute inset-x-3 bottom-3 hidden h-11 items-center justify-center rounded-full text-[0.7rem] tracking-[0.2em] uppercase opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 motion-safe:translate-y-2 motion-safe:group-hover:translate-y-0 lg:flex"
        >
          {product.inStock ? "Escolher tamanho" : "Ver detalhes"}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="eyebrow text-[0.68rem]">{product.categoryName}</span>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[0.95rem] leading-snug">{product.name}</span>
          <span className="shrink-0 text-[0.95rem]">
            <span className="sr-only">A partir de </span>
            {formatBRL(product.fromPriceCents)}
          </span>
        </div>
      </div>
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
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
      {products.map((p, i) => (
        <li key={p.id} className="reveal">
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
