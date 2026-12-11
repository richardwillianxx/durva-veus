# Telas

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Desenho de referência: [canvas de design](https://claude.ai/artifact/Hue5cEY3r4iNMLPvJDpmnp) (abas "Telas do site" e "Painel da dona"). Todas as telas são responsivas: celular (390 px), tablet (820 px) e notebook (1280 px+).

## Loja (LOJ)

| ID | Tela | Rota (alvo) | Módulo | Desenhada |
|---|---|---|---|---|
| LOJ-01 | Página inicial no visual moderno (DC-13): abertura com título e vídeo do véu, faixa em movimento, coleções em mosaico, "O véu que se revela" (vídeo ligado à rolagem no notebook), novidades, detalhe da renda e garantias. Sem vídeo enviado, mostra um painel claro com o desenho da marca | `/` | MOD-01 | celular, tablet, notebook (canvas: página "Visual moderno (branco)") |
| LOJ-02 | Catálogo e busca | `/veus`, `/colecoes/[slug]`, `/busca` | MOD-01 | celular, tablet, notebook |
| LOJ-03 | Página do véu | `/veus/[slug]` | MOD-01, 04, 07 | celular, notebook |
| LOJ-04 | Carrinho: página `/carrinho` e carrinho lateral (abre ao adicionar um véu ou pelo ícone da sacola; preços do servidor; "Finalizar compra", "Continuar comprando", "Ver carrinho completo") | `/carrinho` | MOD-02 | celular, notebook (canvas: "Loja · véu + sacola lateral") |
| LOJ-05 | Checkout | `/checkout` | MOD-02, 03, 04 | celular, notebook |
| LOJ-06 | Pedido confirmado (QR do Pix) | `/pedido/[id]/confirmado` | MOD-03 | — |
| LOJ-07 | Entrar / criar conta / recuperar senha | `/entrar`, `/criar-conta` | MOD-06 | — |
| LOJ-08 | Meus pedidos e rastreio | `/conta/pedidos` | MOD-05, 06 | — |
| LOJ-09 | Meus dados (LGPD) | `/conta/dados` | MOD-06 | — |
| LOJ-10 | Favoritos | `/conta/favoritos` | MOD-07 | — |
| LOJ-11 | Sobre a Durva | `/sobre` | MOD-09 | — |
| LOJ-12 | Como usar e cuidar (guia de medidas) | `/como-usar` | MOD-09 | — |
| LOJ-13 | Contato e dúvidas | `/contato` | MOD-09 | — |
| LOJ-14 | Políticas (privacidade, cookies, trocas, termos) | `/politicas/[slug]` | MOD-09 | — |

## Painel (ADM)

| ID | Tela | Rota (alvo) | Desenhada |
|---|---|---|---|
| ADM-01 | Resumo | `/admin` | celular, notebook |
| ADM-02 | Pedidos | `/admin/pedidos` | celular, notebook |
| ADM-03 | Detalhe do pedido (etiqueta, cancelar, reembolsar) | `/admin/pedidos/[id]` | celular, notebook |
| ADM-04 | Véus (lista e cadastro) | `/admin/veus`, `/admin/veus/novo` | cadastro: celular, notebook |
| ADM-05 | Avaliações | `/admin/avaliacoes` | celular, notebook |
| ADM-06 | Clientes e pedidos LGPD | `/admin/clientes` | — (segue o padrão de pedidos) |
| ADM-07 | Entrar com 2FA | `/admin/entrar` | — |

## Padrões de layout por tamanho

| Elemento | Celular | Tablet | Notebook |
|---|---|---|---|
| Menu da loja | Ícone de menu + logo central | Ícone de menu + logo + busca/favoritos/carrinho | Links das coleções, busca, conta, favoritos, carrinho |
| Grade de véus | 2 colunas | 3 colunas | 3 (com filtros laterais) ou 4 colunas |
| Filtros do catálogo | Botão "Filtrar" + chips | Botão + chips | Barra lateral |
| Página do véu | Galeria em cima, compra embaixo | Igual ao celular, mais larga | Galeria à esquerda, compra à direita |
| Checkout | Uma coluna | Uma coluna | Formulário + resumo fixo à direita |
| Menu do painel | Barra inferior (Resumo, Pedidos, Véus, Avaliações) | Barra inferior | Barra lateral fixa (+ Clientes) |

## Regras comuns
- Alvos de toque ≥ 44 px; contraste de texto ≥ 4,5:1; formulários com `<label>`; navegação por teclado.
- Estados de carregamento, vazio e erro em toda lista e formulário.
- Textos entre colchetes no design (ex.: `[PREÇO]`) são marcadores de conteúdo real ([PD-03](../00-contexto/pendencias.md#pd-03--conteúdo-e-valores-da-loja)).
