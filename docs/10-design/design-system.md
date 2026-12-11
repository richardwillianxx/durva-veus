# Design system

> **Status:** vigente — 11/12/2026 ([CHG-20261211-02](../changelog/README.md#chg-20261211-02)). Marca **Minimalista** (DC-10) com o **visual moderno em fundo branco** (DC-13). Referência visual: [canvas de design](https://claude.ai/artifact/Hue5cEY3r4iNMLPvJDpmnp), página "Visual moderno (branco)"; as páginas Identidade, Telas do site e Painel da dona ficam como histórico.

## Princípios
1. Fundo branco e muito respiro; as fotos e os vídeos dos véus são os protagonistas.
2. Títulos grandes em serifa fina; texto em Jost leve; poucas cores (tinta quase preta e sálvia só como acento).
3. Formas suaves: fotos com cantos de 16 a 28 px, botões e campos em pílula, painéis em `soft`.
4. Movimento discreto e com sentido (subir ao passar o mouse, aparecer ao rolar, carrinho que desliza); nada se mexe com `prefers-reduced-motion: reduce`.
5. Mobile first; tudo funciona em 390, 820 e 1280 px.
6. Acessível: contraste ≥ 4,5:1 (o texto nunca fica transparente nas animações), alvos ≥ 44 px, foco visível.

## Logo
- "DURVA" em Jost 300, caixa alta, espaçamento largo (≈ 0,3em); "véus" menor embaixo.
- Símbolo: duas linhas curvas em forma de véu acima do nome (externa em sálvia, interna em grafite).

## Cores (tokens, `src/app/globals.css`)
| Token | Hex | Uso |
|---|---|---|
| `background` | `#FFFFFF` | Fundo |
| `foreground` | `#111111` | Texto principal e botões |
| `muted-foreground` | `#5F5F5F` | Texto secundário e rótulos |
| `muted` | `#F3F1ED` | Fundo de botões de ícone ao passar o mouse, busca |
| `soft` | `#F7F6F3` | Painéis (frete, garantias, avaliações) |
| `photo` | `#F4F2EE` | Fundo das fotos enquanto carregam e do painel no lugar dos vídeos |
| `accent` | `#5C6D58` | Sálvia: itálicos dos títulos, ícones |
| `accent-strong` | `#4A5947` | Sálvia para texto pequeno e foco |
| `accent-soft` | `#EEF2EC` | Confirmação ("Adicionado ao carrinho") |
| `border` | `#EBE8E3` | Linhas e contornos |
| `danger` | `#8A4B2A` | Estoque baixo, ações destrutivas |

## Tipografia
- **Cormorant Garamond** 300/400, normal e itálico (`font-display`): títulos de página (48 a 104 px), nomes de seção e do véu. Itálico em sálvia para destacar ("de fé", "um cuidado").
- **Jost** 300/400/500 (`font-sans`): corpo 15 a 18 px, `line-height` 1,6 a 1,7; rótulos (`eyebrow`) 12 px, caixa alta, `letter-spacing` 0,2em.
- As duas hospedadas no projeto (`src/fonts/`, licença OFL), sem requisição ao Google (LGPD).

## Movimento
- Curva padrão `--ease-soft`: `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Cartões: a foto sobe 6 px e aproxima 4% ao passar o mouse; aparece "Escolher tamanho".
- `.reveal`: sobe 40 px ao entrar na tela (CSS `animation-timeline: view()`, só movimento, sem transparência).
- Abertura: título sobe palavra por palavra (`.rise`); faixa em movimento com botão de pausa (WCAG 2.2.2).
- Carrinho lateral: `<dialog>` nativo que desliza da direita, fundo desfocado, Esc fecha.

## Vídeos da página inicial (PD-09)
- Gerados no Google Flow (Veo 3.1) a partir de uma foto real do véu tratada no Nano Banana Pro, **com fundo da mesma cor da página** (`#FFFFFF` a `#F4F2EE`) para não virar um quadro.
- Três tomadas: `hero` (véu flutuando em loop), `story` (ligado à rolagem) e `lace` (close da renda em loop). Configuração em `src/content/landing-media.ts`; arquivos em `public/landing/`.
- Formato: **em pé (9:16)**, como o Flow gera; a abertura e a rolagem mostram o vídeo inteiro em pé, sem cortar o véu. O close da renda é um recorte 4:5.
- Preparo dos vídeos de 11/12/2026 (fonte: 1080×1920, 24 quadros/s, 8 s, sem áudio no site):
  - `veu-flutuando.mp4`: segundos 1–8 com o último segundo fundido no início, para o loop não pular (`xfade` de 1 s), CRF 26, 1,8 MB.
  - `veu-revela.mp4`: vídeo inteiro em 720×1280, quadro-chave a cada 4 quadros (`-g 4`) para acompanhar a rolagem, CRF 27, 3 MB. Só baixa quando a seção chega perto da tela.
  - `renda.mp4`: segundos 6–8 recortados em 900×1125 a partir de (90, 700), ampliados para 864×1080, ida e volta (4 s), CRF 27, 1,6 MB. Só baixa perto da tela.
  - Pôsteres: primeiro quadro de cada um em `.webp`.
- Os vídeos em loop só tocam quando aparecem na tela e pausam ao sair; quem prefere menos movimento vê o pôster até apertar "Reproduzir".
- O vídeo da rolagem precisa de quadros-chave frequentes para acompanhar o dedo:
  `ffmpeg -i entrada.mp4 -an -vf "scale=1280:-2,fps=30" -c:v libx264 -preset veryfast -crf 22 -g 1 -pix_fmt yuv420p -movflags +faststart story.mp4`
  (os de loop podem usar `-g 60`). Pôster: o primeiro quadro em `.webp`.

## Componentes base (shadcn/ui adaptado)
Botão primário (grafite), botão de contorno, chip de filtro, cartão de véu (foto 3:4, nome, preço, parcelamento, favoritar), seletor de cor (círculos 44 px), seletor de tamanho, campo com rótulo, caixa de frete, acordeão (descrição, medidas, cuidados), selo "Esgotado", cartão de avaliação, barra inferior do painel, barra lateral do painel, tabela de pedidos, badge de status.

## Telas desenhadas
Ver [`telas.md`](../01-requisitos/telas.md) e o canvas. Ao mudar o visual de uma tela, atualize o canvas ou registre a diferença no CHG.
