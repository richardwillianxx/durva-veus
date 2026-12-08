import type { Metadata } from "next";
import { Prose } from "@/components/loja/prose";

export const metadata: Metadata = {
  title: "Como usar e cuidar do seu véu",
  description: "Guia de medidas, como colocar e como lavar e guardar seu véu ou mantilha.",
  alternates: { canonical: "/como-usar" },
};

/** LOJ-12. Medidas reais dependem da dona (PD-03). */
export default function ComoUsarPage() {
  return (
    <Prose title="Como usar e cuidar" intro="Dicas para escolher o tamanho, colocar e conservar seu véu.">
      <h2 id="medidas">Guia de medidas</h2>
      <table>
        <thead>
          <tr>
            <th>Tamanho</th>
            <th>Medidas aproximadas</th>
            <th>Indicado para</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Infantil</td>
            <td>[medidas — PD-03]</td>
            <td>Crianças</td>
          </tr>
          <tr>
            <td>Médio</td>
            <td>[medidas — PD-03]</td>
            <td>Cobre a cabeça e os ombros</td>
          </tr>
          <tr>
            <td>Grande</td>
            <td>[medidas — PD-03]</td>
            <td>Cai até o meio das costas</td>
          </tr>
        </tbody>
      </table>
      <h2>Como colocar</h2>
      <p>
        Apoie o centro da borda reta no alto da cabeça, deixe as laterais caírem por igual e prenda com
        grampos discretos, se quiser.
      </p>
      <h2>Como lavar e guardar</h2>
      <ul>
        <li>Lave à mão, em água fria, com sabão neutro. Não torça.</li>
        <li>Seque à sombra, estendido sobre uma toalha.</li>
        <li>Se precisar passar, use ferro morno com um pano por cima.</li>
        <li>Guarde dobrado em um saquinho de tecido, longe da luz do sol.</li>
      </ul>
    </Prose>
  );
}
