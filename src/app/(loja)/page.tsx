import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CreditCard, RotateCcw, Truck } from "lucide-react";
import { HeroMedia } from "@/components/home/hero-media";
import { Marquee } from "@/components/home/marquee";
import { ScrollVideo } from "@/components/home/scroll-video";
import { ProductGrid } from "@/components/loja/product-card";
import { VeilImage } from "@/components/loja/veil-image";
import { buttonVariants } from "@/components/ui/button";
import { landingMedia } from "@/content/landing-media";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { listCategories, listProducts } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Durva Véus — véus para missa, noivas e primeira comunhão" },
  description:
    "Véus de missa, mantilhas, véus de noiva, primeira comunhão e infantil. Escolhidos com carinho e entregues em todo o Brasil.",
  alternates: { canonical: "/" },
};

const steps = [
  ["01", "Tule leve", "Cai com suavidade e acompanha cada gesto, da entrada na igreja ao último amém."],
  ["02", "Renda de acabamento", "Escolhemos peça por peça e conferimos cada borda antes de embalar."],
  ["03", "Pronto para presentear", "Embalagem de presente com cartão escrito do seu jeito."],
] as const;

const trust = [
  {
    icon: Truck,
    title: "Entrega para todo o Brasil",
    text: "Frete calculado pelo CEP, com rastreio. Ou retirada em mãos, grátis.",
  },
  {
    icon: CreditCard,
    title: "Pix ou cartão",
    text: "Pagamento seguro pelo Mercado Pago, com parcelamento no cartão.",
  },
  {
    icon: RotateCcw,
    title: "7 dias para desistir",
    text: "Mudou de ideia? Peça a devolução pelo site, sem complicação.",
  },
];

/** Página inicial (LOJ-01): visual moderno em fundo branco, com espaço para os vídeos do véu (PD-09). */
export default async function Home() {
  const [categories, featured] = await Promise.all([listCategories(), listProducts({ limit: 4 })]);
  // Capa de cada coleção: a foto do véu mais recente dela.
  const covers = await Promise.all(
    categories.slice(0, 4).map(async (c) => {
      const [first] = await listProducts({ categorySlug: c.slug, limit: 1 });
      return { ...c, imageUrl: first?.imageUrl ?? null, imageAlt: first?.imageAlt ?? c.name };
    }),
  );
  const orgJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: site.email,
    sameAs: site.instagram ? [site.instagram] : [],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgJsonLd }} />

      <section aria-label="Abertura" className="mx-auto max-w-[1360px] px-4 pt-4 lg:px-10 lg:pt-10">
        <div className="flex flex-col-reverse gap-8 lg:flex-row lg:items-stretch lg:gap-10">
          <div className="flex flex-col justify-between gap-10 px-2 lg:flex-1 lg:py-10 lg:pr-8">
            <div className="flex flex-col gap-6 lg:gap-7">
              <p className="eyebrow rise">Véus para missa · noiva · primeira comunhão</p>
              <h1
                className="font-display rise text-[3.4rem] leading-[0.95] text-balance lg:text-[clamp(4.5rem,6.6vw,6.5rem)]"
                style={{ "--delay": "0.1s" } as React.CSSProperties}
              >
                Delicadeza para os momentos <em className="text-accent">de&nbsp;fé</em>
              </h1>
              <p
                className="text-muted-foreground rise max-w-md text-[1.05rem] leading-relaxed"
                style={{ "--delay": "0.2s" } as React.CSSProperties}
              >
                Véus de tule e renda escolhidos peça por peça, com entrega para todo o Brasil.
              </p>
            </div>
            <div
              className="rise flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ "--delay": "0.3s" } as React.CSSProperties}
            >
              <Link href="/veus" className={buttonVariants({ size: "lg" })}>
                Entrar na loja <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
              </Link>
              <Link href="#colecoes" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Ver coleções
              </Link>
            </div>
          </div>
          {/* Vídeo em pé (9:16), como foi gerado, para não cortar o véu. */}
          <HeroMedia
            media={landingMedia.hero}
            label="Vídeo do véu"
            className="mx-auto aspect-[9/16] h-[min(72svh,680px)] rounded-[28px] lg:mx-0 lg:h-[min(780px,calc(100dvh-150px))] lg:shrink-0"
          />
        </div>
      </section>

      <div className="mt-16 lg:mt-20">
        <Marquee words={["Mantilhas", "Véus de noiva", "Primeira comunhão", "Infantil", "Tule e renda"]} />
      </div>

      {covers.length > 0 && (
        <section
          id="colecoes"
          aria-labelledby="colecoes-titulo"
          className="mx-auto max-w-[1360px] scroll-mt-24 px-4 pt-24 lg:px-10 lg:pt-32"
        >
          <div className="mb-10 flex items-end justify-between gap-6">
            <div className="flex flex-col gap-3">
              <p className="eyebrow">Coleções</p>
              <h2 id="colecoes-titulo" className="font-display text-[2.75rem] leading-none lg:text-7xl">
                Para cada momento
              </h2>
            </div>
            <Link
              href="/veus"
              className="hidden text-sm tracking-wide underline-offset-8 hover:underline sm:block"
            >
              Ver todos os véus →
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:grid-rows-[340px_340px] lg:gap-5">
            {covers.map((c, i) => (
              <li key={c.id} className={cn("reveal", i < 2 && "lg:row-span-2")}>
                <Link
                  href={`/colecoes/${c.slug}`}
                  className="group relative block h-full min-h-72 overflow-hidden rounded-3xl"
                >
                  <VeilImage
                    src={c.imageUrl}
                    alt={c.imageAlt}
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="absolute inset-0 aspect-auto h-full rounded-none [&_img]:transition-transform [&_img]:duration-[1.2s] [&_img]:ease-(--ease-soft) motion-safe:group-hover:[&_img]:scale-[1.04]"
                  />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 lg:inset-x-7 lg:bottom-7">
                    <span className="font-display bg-background/80 rounded-full px-5 py-2 text-[1.9rem] leading-none backdrop-blur-md lg:text-[2.2rem]">
                      {c.name}
                    </span>
                    <span
                      aria-hidden
                      className="bg-background flex size-12 shrink-0 items-center justify-center rounded-full transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                    >
                      <ArrowRight className="size-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="pt-24 lg:pt-32">
        <ScrollVideo media={landingMedia.story} label="O véu que se revela">
          <h2 className="font-display text-[2.6rem] leading-[1.02] lg:text-[4rem]">
            O véu que se revela <em className="text-accent">em cada detalhe</em>
          </h2>
          <ol className="flex flex-col gap-6">
            {steps.map(([n, title, text]) => (
              <li key={n} className="border-border flex gap-6 border-t pt-6">
                <span className="font-display text-accent text-[1.75rem] leading-none">{n}</span>
                <div>
                  <h3 className="mb-2 text-lg font-normal">{title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </ScrollVideo>
      </div>

      <section
        aria-labelledby="destaques-titulo"
        className="mx-auto max-w-[1360px] px-4 pt-24 lg:px-10 lg:pt-32"
      >
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 id="destaques-titulo" className="font-display text-[2.6rem] leading-none lg:text-6xl">
            Novidades
          </h2>
          <Link href="/veus" className="text-sm tracking-wide underline-offset-8 hover:underline">
            Ver todos →
          </Link>
        </div>
        <ProductGrid products={featured} emptyText="Em breve, novos véus por aqui." />
      </section>

      <section aria-label="Detalhe da renda" className="mx-auto max-w-[1360px] px-4 pt-24 lg:px-10 lg:pt-32">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-20">
          <div className="order-2 flex flex-col gap-5 lg:order-1">
            <p className="eyebrow">A renda</p>
            <p className="font-display text-[2.6rem] leading-[1.02] lg:text-[4.25rem]">
              Cada detalhe, <em className="text-accent">um cuidado</em>
            </p>
            <p className="text-muted-foreground max-w-md text-[1.05rem] leading-relaxed">
              Escolhemos peça por peça e conferimos cada borda antes de embalar.
            </p>
            <Link
              href="/veus"
              className="mt-2 self-start text-sm tracking-wide underline-offset-8 hover:underline"
            >
              Ver os véus →
            </Link>
          </div>
          <HeroMedia
            media={landingMedia.lace}
            label="Vídeo da renda"
            lazy
            className="order-1 aspect-[4/5] rounded-[28px] lg:order-2"
          />
        </div>
      </section>

      <section aria-label="Como funciona" className="mx-auto max-w-[1360px] px-4 py-24 lg:px-10 lg:py-32">
        <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {trust.map(({ icon: Icon, title, text }) => (
            <li key={title} className="bg-soft reveal flex flex-col gap-3 rounded-3xl p-7 lg:p-8">
              <Icon className="text-accent size-7" strokeWidth={1.3} aria-hidden />
              <h3 className="text-lg font-normal">{title}</h3>
              <p className="text-muted-foreground leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
