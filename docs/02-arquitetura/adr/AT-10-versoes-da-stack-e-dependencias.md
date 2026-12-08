# AT-10 — Versões da stack e dependências

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) |
| Substitui | A versão do PostgreSQL da AT-03 (16 → 18). O restante da AT-03 continua valendo. |
| Fontes | Registro do npm (`npm view`, 08/12/2026), calendário de versões do Node.js, notas de versão do PostgreSQL |

## Contexto
Antes de criar o esqueleto do código (M1), as versões de cada parte da stack precisam ser fixadas e compatíveis entre si. Em 08/12/2026: o Node.js 26 entrou em LTS em outubro de 2026; o PostgreSQL 19 saiu em 19/11/2026 e o 18 está na versão 18.7; o TypeScript 7 (nova implementação nativa) é o `latest` do npm, mas o `eslint-config-next` 16.5.1 exige `typescript >=4.8.4 <6.1.0`.

## Decisão
Fixar as versões da tabela abaixo (última estável compatível em 08/12/2026), com `package.json` usando versões exatas e `pnpm-lock.yaml` versionado. Atualizações passam por PR com CI verde, uma vez por mês (SEG-21).

### Plataforma
| Item | Versão | Motivo |
|---|---|---|
| Node.js | **26 LTS** (Active LTS desde out/2026, suporte até abr/2029) | LTS mais nova; aceita por Next, Vitest, MSW e Sentry |
| pnpm | 12.26.0 (via `packageManager` + Corepack) | Última estável |
| PostgreSQL | **18** (imagem `postgres:18`, hoje 18.7) | Madura (1 ano), suporte até 2030; a 19 tem 3 semanas. Reavaliar a 19 em 2027 |
| Docker / Coolify | versão estável mais recente na instalação | Atualização contínua (SEG-05) |

### Dependências de produção
| Pacote | Versão |
|---|---|
| `next` | 16.5.1 |
| `react`, `react-dom` | 19.3.1 |
| `better-auth` | 1.7.30 |
| `drizzle-orm` | 0.45.4 |
| `pg` | 8.23.1 |
| `zod` | 4.6.7 |
| `react-hook-form` | 7.93.0 |
| `@hookform/resolvers` | 7.0.12 |
| `zustand` | 5.1.0 |
| `lucide-react` | 1.89.0 |
| `class-variance-authority` | 0.7.1 |
| `clsx` | 2.1.1 |
| `tailwind-merge` | 3.7.3 |
| `uuid` (v7) | 14.0.3 |
| `mercadopago` | 3.7.0 |
| `resend` | 6.43.0 |
| `@react-email/components` | 1.0.12 |
| `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` (R2) | 3.1186.0 |
| `@sentry/nextjs` | 11.24.0 |
| `@marsidev/react-turnstile` | 1.6.4 |

### Dependências de desenvolvimento
| Pacote | Versão | Observação |
|---|---|---|
| `typescript` | **6.0.3** | **Não usar o 7.x** até o `eslint-config-next` aceitar |
| `@types/node` | 24.19.4 → acompanhar a linha do Node 26 quando os tipos estabilizarem | |
| `@types/react`, `@types/react-dom` | 19.3.3, 19.3.0 | |
| `@types/pg` | 8.23.1 | |
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | |
| `tw-animate-css` | 1.4.0 | animações do shadcn/ui |
| `shadcn` (CLI) | 4.24.1 | só para gerar componentes |
| `drizzle-kit` | 0.31.11 | mesma linha 0.x do `drizzle-orm`; não usar o 1.0-rc |
| `eslint` | 10.16.0 | |
| `eslint-config-next` | 16.5.1 | |
| `prettier`, `prettier-plugin-tailwindcss` | 3.10.2, 0.8.1 | |
| `vitest`, `@vitest/coverage-v8` | 5.1.2 | |
| `vite`, `@vitejs/plugin-react` | 8.4.2, 6.3.1 | exigidos pelo Vitest 5 |
| `jsdom` | 31.0.1 | |
| `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom` | 16.3.3, 10.4.2, 14.6.14, 8.0.0 | |
| `msw` | 3.0.10 | simulação de APIs externas |
| `@playwright/test` | 1.65.2 | |
| `@axe-core/playwright` | 4.14.1 | |
| `testcontainers`, `@testcontainers/postgresql` | 12.2.2 | testes com PostgreSQL 18 real |
| `tsx` | 4.23.15 | scripts (seed, migrações) |
| `dotenv` | 18.0.10 | só em scripts locais |

## Alternativas consideradas
### TypeScript 7
- Mais rápido, mas incompatível com o `eslint-config-next` atual. Descartado por enquanto.
### PostgreSQL 19
- Recém-lançado; ferramentas e imagens ainda amadurecendo. Descartado por enquanto.
### PostgreSQL 16 (como estava na AT-03)
- Ainda suportado, mas o 18 traz melhorias de desempenho e de E/S e mais tempo de suporte para um projeto novo.
### `postgres` (postgres.js) em vez de `pg`
- Os dois funcionam com Drizzle; `pg` escolhido porque o Better Auth o declara como dependência opcional e tem mais material de referência.

## Consequências
- `compose.yaml`, CI e Coolify usam `postgres:18`; Testcontainers também.
- `package.json` com `"engines": { "node": ">=26" }` e `"packageManager": "pnpm@12.26.0"`.
- A partir do Next.js 16.3, o `next dev` gera `AGENTS.md`/`CLAUDE.md` com a documentação da versão instalada. No M1, conferir se isso conflita com o `AGENTS.md` da raiz e com o `.claude/CLAUDE.md`; se conflitar, manter os do projeto e apontar para a documentação gerada.

## Verificação
- `pnpm install` sem avisos de peer dependency incompatível; `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` verdes no CI com Node 26 e PostgreSQL 18.
