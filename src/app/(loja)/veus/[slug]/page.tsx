import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BuyBox } from "@/components/loja/buy-box";
import { Gallery } from "@/components/loja/gallery";
import { Stars } from "@/components/loja/stars";
import { FavoriteButton } from "@/components/loja/favorite-button";
import { StockAlertForm } from "@/components/loja/stock-alert-form";
import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { favorites } from "@/server/db/schema";
import { getSession } from "@/server/auth/guards";
import { commerce } from "@/lib/config";
import { site } from "@/lib/site";
import { findRedirect, getProductBySlug, type ProductDetail } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const product = await getProductBySlug(slug);
  if (product) return product;
  const target = await findRedirect(slug);
  if (target) permanentRedirect(`/veus/${target}`); // RN-01-004
  notFound();
}

export async function generateMetadata({ params }: PageProps<"/veus/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  const description = product.seoDescription ?? product.description.slice(0, 155);
  const image = product.images[0];
  return {
    title: product.seoTitle ?? product.name,
    description,
    alternates: { canonical: `/veus/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      images: image ? [{ url: image.url, alt: image.altText }] : undefined,
    },
  };
}

/** JSON-LD Product com preço e disponibilidade reais (RN-09-003). */
function productJsonLd(p: ProductDetail) {
  const prices = p.variants.map((v) => v.priceCents);
  const inStock = p.variants.some((v) => v.stock > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: p.variants[0]?.sku,
    brand: { "@type": "Brand", name: site.name },
    image: p.images.map((i) => i.url),
    category: p.category.name,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BRL",
      lowPrice: (Math.min(...prices) / 100).toFixed(2),
      highPrice: (Math.max(...prices) / 100).toFixed(2),
      offerCount: p.variants.length,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/veus/${p.slug}`,
    },
    ...(p.reviewCount > 0 && p.reviewAverage
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: p.reviewAverage,
            reviewCount: p.reviewCount,
          },
        }
      : {}),
  };
}

export default async function VeuPage({ params }: PageProps<"/veus/[slug]">) {
  const p = await load((await params).slug);
  const session = await getSession();
  const isFavorite = session
    ? (
        await db
          .select()
          .from(favorites)
          .where(and(eq(favorites.userId, session.user.id), eq(favorites.productId, p.id)))
      ).length > 0
    : false;
  const jsonLd = JSON.stringify([
    productJsonLd(p),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Véus", item: `${site.url}/veus` },
        {
          "@type": "ListItem",
          position: 2,
          name: p.category.name,
          item: `${site.url}/colecoes/${p.category.slug}`,
        },
        { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}/veus/${p.slug}` },
      ],
    },
  ]).replace(/</g, "\\u003c");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-12 lg:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <nav aria-label="Trilha" className="text-muted-foreground mb-4 text-xs">
        <Link href="/veus">Véus</Link> / <Link href={`/colecoes/${p.category.slug}`}>{p.category.name}</Link>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={p.images} name={p.name} />
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-muted-foreground text-xs tracking-[0.2em] uppercase">{p.category.name}</p>
            <div className="mt-1 flex items-start justify-between gap-4">
              <h1 className="text-2xl font-light lg:text-3xl">{p.name}</h1>
              <FavoriteButton productId={p.id} initial={isFavorite} slug={p.slug} />
            </div>
            {p.reviewAverage && (
              <a href="#avaliacoes" className="mt-2 flex items-center gap-2 text-sm">
                <Stars value={p.reviewAverage} /> ({p.reviewCount})
              </a>
            )}
          </div>
          <BuyBox
            variants={p.variants.map((v) => ({
              id: v.id,
              color: v.color,
              size: v.size,
              priceCents: v.priceCents,
              stock: v.stock,
            }))}
            maxInstallments={commerce.maxInstallments}
            stockAlert={<StockAlertForm productId={p.id} />}
          />
          <ul className="border-border text-muted-foreground flex flex-col gap-1 border-y py-4 text-sm">
            <li>Entrega para todo o Brasil — calcule o frete no carrinho</li>
            <li>Retirada em mãos grátis</li>
            <li>Embalagem de presente com cartão opcional</li>
            <li>
              7 dias para desistir após receber —{" "}
              <Link href="/politicas/trocas-e-devolucoes" className="underline">
                trocas e devoluções
              </Link>
            </li>
          </ul>
          {p.description && (
            <section>
              <h2 className="mb-2 text-xs tracking-[0.2em] uppercase">Descrição</h2>
              <p className="leading-relaxed whitespace-pre-line">{p.description}</p>
            </section>
          )}
          {p.careInstructions && (
            <section>
              <h2 className="mb-2 text-xs tracking-[0.2em] uppercase">Como cuidar</h2>
              <p className="leading-relaxed whitespace-pre-line">{p.careInstructions}</p>
            </section>
          )}
        </div>
      </div>

      <section id="avaliacoes" className="border-border mt-14 border-t pt-8">
        <h2 className="text-xl font-light">Avaliações</h2>
        {p.reviews.length === 0 ? (
          <p className="text-muted-foreground mt-3">Ainda não há avaliações deste véu.</p>
        ) : (
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {p.reviews.map((r) => (
              <li key={r.id} className="border-border bg-surface border p-4">
                <div className="flex items-center justify-between">
                  <Stars value={r.rating} />
                  <span className="text-muted-foreground text-xs">{r.displayName}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed">{r.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
