import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/badge";
import { ProductGrid } from "@/components/loja/product-card";
import { listCategories, listProducts } from "@/server/modules/catalogo/queries";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Durva Véus — véus para missa, noivas e primeira comunhão" },
  description:
    "Véus de missa, mantilhas, véus de noiva, primeira comunhão e infantil. Feitos com cuidado e entregues em todo o Brasil.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [products, categories] = await Promise.all([listProducts({ limit: 8 }), listCategories()]);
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
      <section className="border-border border-b bg-[#EFEFEA]">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 py-20 text-center lg:py-28">
          <p className="text-accent-strong text-xs tracking-[0.3em] uppercase">
            Véus para cada momento de fé
          </p>
          <h1 className="max-w-2xl text-3xl leading-tight font-light lg:text-5xl">
            Delicadeza para a missa, o altar e a primeira comunhão
          </h1>
          <p className="text-muted-foreground max-w-xl">
            Mantilhas e véus escolhidos com carinho, com entrega para todo o Brasil ou retirada em mãos.
          </p>
          <Link href="/veus" className={buttonVariants({ size: "lg" })}>
            Ver todos os véus
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 lg:px-12">
          <SectionTitle className="mb-6 text-center">Coleções</SectionTitle>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/colecoes/${c.slug}`}
                  className="border-border bg-surface hover:border-foreground flex aspect-[4/3] items-center justify-center border text-lg font-light tracking-wide"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-12">
        <div className="mb-6 flex items-end justify-between">
          <SectionTitle>Novidades</SectionTitle>
          <Link href="/veus" className="text-sm underline">
            Ver todos
          </Link>
        </div>
        <ProductGrid products={products} emptyText="Em breve, novos véus por aqui." />
      </section>

      <section className="border-border bg-surface border-t">
        <ul className="mx-auto grid max-w-7xl gap-6 px-6 py-10 text-center text-sm sm:grid-cols-3 lg:px-12">
          <li>
            <strong className="block font-medium">Entrega para todo o Brasil</strong>
            <span className="text-muted-foreground">Correios e transportadoras, com rastreio</span>
          </li>
          <li>
            <strong className="block font-medium">Pix ou cartão</strong>
            <span className="text-muted-foreground">Pagamento seguro pelo Mercado Pago</span>
          </li>
          <li>
            <strong className="block font-medium">7 dias para desistir</strong>
            <span className="text-muted-foreground">Devolução simples pelo próprio site</span>
          </li>
        </ul>
      </section>
    </>
  );
}
