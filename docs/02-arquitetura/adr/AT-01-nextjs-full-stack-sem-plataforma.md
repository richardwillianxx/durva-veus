# AT-01 — Next.js full-stack próprio, sem Medusa nem plataforma pronta

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-02, DC-03 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
A loja vende poucos produtos (véus), só no Brasil, e precisa de SEO forte, design próprio e custo baixo. O dev é um só e vai manter o código.

## Decisão
Uma única aplicação Next.js (App Router, TypeScript) contém a loja, o painel da dona e a API (Route Handlers e Server Actions), com Tailwind CSS, shadcn/ui, Lucide, React Hook Form, Zod e Zustand no carrinho.

## Alternativas consideradas
### Medusa (headless) + Next.js
- Pronto para carrinho, pedidos e admin; porém exige um segundo servidor (Node + Postgres + Redis), curva de aprendizado, integrações brasileiras não prontas e recursos (multimoeda, regiões) que não serão usados. Descartada.

### Plataforma pronta (Nuvemshop, Loja Integrada, Shopify)
- Menos código, porém taxas por venda ou mensalidade, SEO e design limitados; a cliente preferiu site próprio. Descartada.

### Shopify headless
- Maduro, mas cobra em dólar e soma taxa de transação ao gateway no Brasil. Descartada.

## Consequências
- Carrinho, pedidos, estoque e painel são escritos no projeto (módulos em `src/server/modules`).
- Um só deploy e um só banco.
- Testes obrigatórios de dinheiro, estoque e estados (TO-01..05).

## Verificação
- Estrutura de pastas da seção 2.1 do `CLAUDE.md`; `pnpm build` verde.
