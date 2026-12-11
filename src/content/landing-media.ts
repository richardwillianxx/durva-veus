/**
 * Vídeos da página inicial (LOJ-01, PD-09). Enquanto um vídeo for `null`, a página mostra um painel
 * claro com o desenho da marca no lugar dele.
 *
 * Para ligar um vídeo: coloque o .mp4 e o pôster (.webp, primeiro quadro) em `public/landing/` e
 * preencha a entrada. O vídeo da rolagem (`story`) precisa de quadros-chave frequentes para
 * acompanhar o dedo sem travar; o comando está em docs/10-design/design-system.md (Vídeos).
 * O véu mostrado precisa ser um modelo que a Durva vende (CDC art. 37).
 */
export type LandingVideo = {
  /** Caminho em `public/`, por exemplo "/landing/veu-flutuando.mp4". */
  src: string;
  /** Primeiro quadro em .webp: aparece antes do vídeo carregar e para quem prefere menos movimento. */
  poster: string;
  /** Descrição do que o vídeo mostra, para quem usa leitor de tela. */
  alt: string;
};

export const landingMedia: {
  /** Abertura: véu flutuando em loop (primeiro quadro igual ao último). */
  hero: LandingVideo | null;
  /** Seção presa à tela: a rolagem avança o vídeo (véu inteiro → close na renda). */
  story: LandingVideo | null;
  /** Detalhe: close da renda em loop. */
  lace: LandingVideo | null;
} = {
  hero: null,
  story: null,
  lace: null,
};
