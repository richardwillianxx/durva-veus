import type { Metadata } from "next";
import { Prose } from "@/components/loja/prose";

export const metadata: Metadata = {
  title: "Sobre a Durva",
  description:
    "Conheça a Durva Véus: véus para missa, noivas, primeira comunhão e infantil, escolhidos com cuidado.",
  alternates: { canonical: "/sobre" },
};

/** LOJ-11. Texto definitivo depende da dona (PD-03). */
export default function SobrePage() {
  return (
    <Prose title="Sobre a Durva" intro="Véus escolhidos com carinho para acompanhar momentos de fé.">
      <p>[História da Durva Véus contada pela dona — PD-03.]</p>
      <p>
        Começamos vendendo pessoalmente, de mão em mão, e agora levamos nossos véus para todo o Brasil. Cada
        peça é conferida antes do envio e embalada com cuidado.
      </p>
      <h2>O que você encontra aqui</h2>
      <ul>
        <li>Mantilhas e véus para a Santa Missa</li>
        <li>Véus de noiva</li>
        <li>Véus para a primeira comunhão</li>
        <li>Véus infantis</li>
      </ul>
    </Prose>
  );
}
