import type { Metadata } from "next";
import { Prose } from "@/components/loja/prose";
import { site, whatsappLink } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contato e dúvidas",
  description:
    "Fale com a Durva Véus por e-mail ou WhatsApp. Dúvidas sobre véus, pedidos, trocas e entregas.",
  alternates: { canonical: "/contato" },
};

/** LOJ-13. Atendimento eletrônico (Decreto 7.962, art. 4º). */
const faq = [
  [
    "Quanto tempo leva a entrega?",
    "O prazo aparece no checkout, conforme o CEP e a transportadora escolhida, contado a partir da postagem.",
  ],
  [
    "Posso retirar pessoalmente?",
    "Sim, a retirada em mãos é grátis; depois do pagamento combinamos local e horário.",
  ],
  [
    "E se eu me arrepender?",
    "Você tem 7 dias após receber para desistir pelo próprio site, com reembolso integral.",
  ],
] as const;

export default function ContatoPage() {
  const wa = whatsappLink("Olá! Tenho uma dúvida sobre os véus.");
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  }).replace(/</g, "\\u003c");
  return (
    <Prose title="Contato e dúvidas" intro="Respondemos em até 5 dias úteis — normalmente bem antes.">
      <p>
        E-mail:{" "}
        <a href={`mailto:${site.email}`} className="underline">
          {site.email}
        </a>
        {wa && (
          <>
            <br />
            WhatsApp:{" "}
            <a href={wa} className="underline">
              clique para conversar
            </a>
          </>
        )}
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <h2>Perguntas frequentes</h2>
      {faq.map(([q, a]) => (
        <p key={q}>
          <strong>{q}</strong> {a}
        </p>
      ))}
      <h2>Mande uma mensagem</h2>
      <ContactForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""} />
    </Prose>
  );
}
