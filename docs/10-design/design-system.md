# Design system

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Identidade escolhida pela dona: **Minimalista** (DC-10). Referência visual: [canvas de design](https://claude.ai/artifact/Hue5cEY3r4iNMLPvJDpmnp) (abas Identidade, Telas do site, Painel da dona).

## Princípios
1. Muito espaço em branco; as fotos dos véus são as protagonistas.
2. Tipografia leve e espaçada; poucas cores.
3. Botões com contorno fino ou preenchidos em grafite; cantos retos.
4. Mobile first; tudo funciona em 390, 820 e 1280 px.
5. Acessível: contraste ≥ 4,5:1, alvos ≥ 44 px, foco visível.

## Logo
- "DURVA" em Jost 300, caixa alta, espaçamento largo (≈ 0,3em); "véus" menor embaixo.
- Símbolo: duas linhas curvas em forma de véu acima do nome (externa em sálvia, interna em grafite).
- Versões: clara (grafite sobre off-white) e escura (off-white sobre grafite). Arquivos SVG/PNG, favicon e foto de perfil a gerar no M1.

## Cores (tokens)
| Token | Hex | Uso |
|---|---|---|
| `--background` | `#FAFAF8` | Fundo (off-white) |
| `--foreground` | `#2E2E2E` | Texto principal, botões, rodapé (grafite) |
| `--muted-foreground` | `#555555` | Texto secundário |
| `--accent` | `#6E7F6A` | Destaque (sálvia): símbolo, detalhes |
| `--accent-strong` | `#4F5F4B` | Sálvia escura para texto (ex.: "Grátis"), contraste AA |
| `--border` | `#E6E6E1` | Bordas, fundos secundários (névoa) |
| `--surface` | `#FFFFFF` | Cartões e campos |
| `--danger` | `#8A4B2A` | Estoque baixo, ações destrutivas |

## Tipografia
- **Jost** (Google Fonts, via `next/font`), pesos 300, 400 e 500.
- Títulos: 300; rótulos de seção: 500, caixa alta, `letter-spacing` 0,25em, 13 px.
- Corpo: 14–17 px, `line-height` 1,5–1,6.

## Landing editorial (`/`)
- **Cores:** fundo `#171512` (abertura do véu: `#0F0906`, no tom da foto), texto `#F6F2EA`, sálvia clara `#C9D1C5`, apoio `#D8D2C6`; seções claras `#F6F2EA` e `#ECE5D8`.
- **Títulos:** Cormorant Garamond 300/400 (normal e itálico), hospedada no projeto (`src/fonts/`, licença OFL), via `next/font/local` só no layout da landing. Corpo e rótulos seguem com Jost.
- **Botões:** pílula 52 px, caixa alta, `letter-spacing` 0,28em (claro sobre fundo escuro; contorno no cabeçalho).
- **Movimento:** curva `cubic-bezier(0.2, 0.7, 0.2, 1)`; nada se mexe com `prefers-reduced-motion: reduce`, e a faixa em movimento tem botão de pausa.

## Componentes base (shadcn/ui adaptado)
Botão primário (grafite), botão de contorno, chip de filtro, cartão de véu (foto 3:4, nome, preço, parcelamento, favoritar), seletor de cor (círculos 44 px), seletor de tamanho, campo com rótulo, caixa de frete, acordeão (descrição, medidas, cuidados), selo "Esgotado", cartão de avaliação, barra inferior do painel, barra lateral do painel, tabela de pedidos, badge de status.

## Telas desenhadas
Ver [`telas.md`](../01-requisitos/telas.md) e o canvas. Ao mudar o visual de uma tela, atualize o canvas ou registre a diferença no CHG.
