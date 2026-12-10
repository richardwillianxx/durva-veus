import type { Metadata } from "next";
import { EnterStore } from "@/components/landing/enter-store";
import { Marquee } from "@/components/landing/marquee";
import { Collections } from "@/components/landing/scenes/collections";
import { KineticType, type LandingCollection } from "@/components/landing/scenes/kinetic-type";
import { Story } from "@/components/landing/scenes/story";
import { site } from "@/lib/site";
import { listCategories } from "@/server/modules/catalogo/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Durva Véus — véus para missa, noivas e primeira comunhão" },
  description:
    "Véus de missa, mantilhas, véus de noiva, primeira comunhão e infantil. Escolhidos com carinho e entregues em todo o Brasil.",
  alternates: { canonical: "/" },
};

const lines: Record<string, string> = {
  missa: "Mantilhas e véus para a Santa Missa.",
  noivas: "Para o dia do sim.",
  "primeira-comunhao": "Delicadeza para a primeira vez.",
  infantil: "Véus para as pequenas.",
};

const fallback: LandingCollection[] = [
  { slug: "missa", name: "Missa", line: lines.missa! },
  { slug: "noivas", name: "Noivas", line: lines.noivas! },
  { slug: "primeira-comunhao", name: "Primeira comunhão", line: lines["primeira-comunhao"]! },
  { slug: "infantil", name: "Infantil", line: lines.infantil! },
];

/** Landing imersiva "O véu que se revela" (LOJ-01; especificação 2026-12-10). */
export default async function LandingPage() {
  const categories = await listCategories().catch(() => []);
  const collections: LandingCollection[] = categories.length
    ? categories.map((c) => ({ slug: c.slug, name: c.name, line: c.description ?? lines[c.slug] ?? "" }))
    : fallback;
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
      <Story />
      <KineticType collections={collections} />
      <Marquee words={collections.map((c) => c.name).concat(["Renda", "Tule"])} />
      <Collections collections={collections} />

      <section aria-label="Como funciona" className="bg-[#ECE5D8] px-[5vw] py-28 text-[#1F1D1A]">
        <div className="mx-auto grid max-w-[1320px] gap-12 md:grid-cols-3">
          {[
            ["01", "Escolha o seu véu", "Cor, tamanho e guia de medidas para acertar de primeira."],
            [
              "02",
              "Receba ou retire",
              "Entrega para todo o Brasil com rastreio, ou retirada em mãos grátis.",
            ],
            ["03", "Presenteie", "Embalagem de presente com cartão escrito do seu jeito."],
          ].map(([n, t, d]) => (
            <div key={n} className="reveal flex flex-col gap-4 border-t border-[#CFC5B3] pt-6">
              <span className="landing-serif text-3xl text-[#5C6D58]">{n}</span>
              <h3 className="text-lg font-normal">{t}</h3>
              <p className="leading-relaxed text-[#5E584F]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="cta-titulo"
        className="relative overflow-hidden bg-[#171512] px-[5vw] py-40 text-center text-[#F6F2EA]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 44"
          className="absolute top-10 left-1/2 w-[min(900px,90vw)] -translate-x-1/2 opacity-20"
        >
          <path d="M10 40 C20 8 100 8 110 40" fill="none" stroke="#C9D1C5" strokeWidth="0.4" />
          <path d="M30 40 C38 20 82 20 90 40" fill="none" stroke="#F6F2EA" strokeWidth="0.3" />
        </svg>
        <div className="relative flex flex-col items-center gap-10">
          <p className="text-[11px] tracking-[0.45em] text-[#C9D1C5] uppercase">A loja está aberta</p>
          <h2 id="cta-titulo" className="landing-serif text-[clamp(48px,8vw,120px)] leading-none font-light">
            Encontre o <em className="text-[#C9D1C5]">seu véu</em>
          </h2>
          <EnterStore>Entrar na loja</EnterStore>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm text-[#D8D2C6]">
            <li>Entrega para todo o Brasil</li>
            <li>Pix ou cartão pelo Mercado Pago</li>
            <li>7 dias para desistir</li>
          </ul>
        </div>
      </section>
    </>
  );
}
