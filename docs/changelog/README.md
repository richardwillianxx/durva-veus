# Changelog

> **Status:** vigente — criado em 08/12/2026. Fonte: [`CLAUDE.md` §3 passo 8 e §7](../../.claude/CLAUDE.md#7-matriz-de-atualização-de-documentação-obrigatório).

**Toda mudança** (código ou documentação) gera uma entrada CHG no mesmo PR.

## Convenção
- **Onde:** cada CHG é uma seção **no fim deste arquivo**, com a âncora `<a id="chg-AAAAMMDD-nn"></a>` acima do título, e uma linha no índice.
- **ID:** `CHG-AAAAMMDD-nn` (`nn` sequencial no dia). IDs nunca são reaproveitados.
- **Modelo:** [modelo `chg`](../templates/README.md#chg). Campos obrigatórios: data, tipo (Conventional Commits), escopo, IDs relacionados, autor, **skills utilizadas**, testes executados.

## Índice
| CHG | Data | Tipo | Resumo |
|---|---|---|---|
| [CHG-20261208-01](#chg-20261208-01) | 08/12/2026 | `docs`, `chore` | Criação do repositório: `docs/` completo, `CLAUDE.md`, `AGENTS.md`, skills e template de PR |
| [CHG-20261208-02](#chg-20261208-02) | 08/12/2026 | `chore(agentes)`, `docs` | 9 skills novas (Better Auth, Drizzle, Playwright, Next.js, diretrizes de UI) e versões da stack fixadas (AT-10: Node 26, Next 16.5, TypeScript 6.0, PostgreSQL 18) |
| [CHG-20261210-01](#chg-20261210-01) | 10/12/2026 | `docs` | Especificação e plano da landing imersiva "O véu que se revela"; AT-12 (GSAP, Lenis, Three.js) proposta; PD-09 (vídeos) |
| [CHG-20261208-03](#chg-20261208-03) | 08/12/2026 | `feat`, `test`, `chore`, `docs` | MVP completo (MOD-01..09): loja, checkout com Mercado Pago, frete Melhor Envio, conta e LGPD, avaliações, painel com 2FA, SEO, testes TO-01..20 |

---

<a id="chg-20261208-01"></a>
## CHG-20261208-01 — Criação do repositório e da documentação

| Campo | Valor |
|---|---|
| Data | 2026-12-08 |
| Tipo | `docs`, `chore(agentes)` |
| Escopo | repositório inteiro |
| IDs relacionados | AT-01..09, DC-01..12, MOD-01..11, PD-01..06, TO-01..20, SEG-01..36 |
| Autor | Claude (com Richard) |
| Skills utilizadas | nenhuma (estrutura baseada no repositório Oggi Sorvetes do mesmo autor) |

### O que mudou
- Estrutura de `docs/` (00 a 13, changelog, templates) com contexto, requisitos, decisões, dados, API, integrações, segurança, LGPD, testes, infra, runbooks, design e agentes.
- `.claude/CLAUDE.md` (manual dos agentes) e `AGENTS.md` (aponta para ele).
- 22 skills copiadas do repositório Oggi Sorvetes para `.agents/skills/` com links em `.claude/skills/` e `skills-lock.json`; `security-audit` como skill local.
- `README.md`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.github/pull_request_template.md`.

### Por quê
Registrar todas as decisões do planejamento de 08/12/2026 e dar aos agentes de IA as regras do projeto antes de começar o código.

### Testes
Não se aplica (sem código). Links internos conferidos por script.

### Pendências e riscos
PD-01..06 abertas; próximos passos em [SES-20261208-01](../13-sessoes/SES-20261208-01.md).

---

<a id="chg-20261208-02"></a>
## CHG-20261208-02 — Skills novas e versões da stack

| Campo | Valor |
|---|---|
| Data | 2026-12-08 |
| Tipo | `chore(agentes)`, `docs` |
| Escopo | `.agents/skills`, `skills-lock.json`, arquitetura |
| IDs relacionados | AT-03, AT-10 |
| Autor | Claude (com Richard) |
| Skills utilizadas | `find-skills` (critérios de escolha) |

### O que mudou
- 9 skills instaladas em `.agents/skills/` com links em `.claude/skills/` e registro no `skills-lock.json`: `better-auth-best-practices`, `better-auth-security-best-practices`, `email-and-password-best-practices` (better-auth/skills), `drizzle-orm` (terminalskills/skills), `playwright-best-practices` (currents-dev), `web-design-guidelines` (vercel-labs/agent-skills), `next-cache-components-adoption`, `next-performance`, `next-bundle-optimizer` (vercel/next.js).
- Instalação manual: repositórios clonados como dados, conteúdo revisado (nenhum script executável), pastas copiadas; o CLI `npx skills` não foi usado.
- AT-10 criada com as versões da plataforma e de todas as dependências (consultadas no npm em 08/12/2026); substitui a versão do PostgreSQL da AT-03 (16 → 18).
- `stack.md`, `registro-de-decisoes.md`, `skills.md` e `CLAUDE.md` (§1, §5, §6) atualizados; menções a PostgreSQL 16 trocadas por 18.

### Por quê
Deixar ferramentas dos agentes e versões definidas antes de criar o esqueleto do código (M1). O `next-best-practices` deixou de ser skill: a documentação do Next.js 16.3+ vem gerada pelo `next dev`.

### Testes
Não se aplica (sem código). Links internos conferidos por script.

### Pendências e riscos
- No M1, conferir se o `AGENTS.md`/`CLAUDE.md` gerados pelo `next dev` conflitam com os do projeto.
- TypeScript fica na 6.0 até o `eslint-config-next` aceitar a 7.

<a id="chg-20261208-03"></a>
## CHG-20261208-03 — MVP da loja (MOD-01..09)

| Campo | Valor |
|---|---|
| Data | 2026-12-08 |
| Tipo | `feat`, `test`, `chore(deploy)`, `docs` |
| Escopo | código inteiro (`src/`, `drizzle/`, `tests/`, `scripts/`, `Dockerfile`, CI) e documentação afetada |
| IDs relacionados | MOD-01..09, LOJ-01..14, ADM-01..07, RN-01-001..RN-09-003, TO-01..20, SEG-07, SEG-11..27, AT-11 (proposta), PD-07, PD-08, DV-01 |
| Autor | Claude (pedido do Richard: "pode ir desenvolvendo tudo, cada tarefa um commit") |
| Skills utilizadas | `supabase-postgres-best-practices`, `drizzle-orm`, `better-auth-best-practices` |
| Branch / PR | `feat/mvp`, 23 commits (um por tarefa) |

### O que mudou
- **Base:** Next.js 16 + TypeScript 6 + Tailwind 4, design Minimalista (Jost local), ESLint/Prettier, Vitest (unit, componentes, integração com PostgreSQL real), Playwright + axe, CI com `postgres:18`.
- **Dados:** schema Drizzle (24 tabelas) e 4 migrations; `CHECK` do total do pedido, da retirada e do estoque; auditoria e histórico só de inclusão; busca sem acento.
- **Loja:** home, catálogo com filtros e "carregar mais", busca, página do véu (galeria, variações, frete, guia de medidas, avaliações, JSON-LD), carrinho recalculado no servidor, checkout (Pix e Card Brick), página do pedido com QR do Pix e arrependimento.
- **Pagamentos e frete:** criação idempotente do pedido; webhook com assinatura + consulta à API; baixa atômica de estoque; expiração do Pix; reembolso confirmado pelo Mercado Pago; cotação e etiqueta do Melhor Envio sem compra dupla.
- **Conta e LGPD:** senha, link mágico, recuperação; meus pedidos, endereços, meus dados (corrigir, baixar JSON, excluir com anonimização), consentimentos; banner de cookies (GA4/Pixel só após aceite); políticas em rascunho.
- **Painel:** 2FA obrigatório, resumo, pedidos (filtros, busca, ações), véus (fotos no R2, variações, estoque com motivo), avaliações, clientes/LGPD, auditoria, script `admin:create`.
- **Operação:** Dockerfile sem root com healthcheck, migrations ao subir, Sentry sem dados pessoais, rotina de Pix, aviso no Telegram.
- **Docs:** `CLAUDE.md` §2.1 e §6.5, `README.md`, modelo de dados, API, infra, runbooks, testes obrigatórios, LGPD, pendências (PD-07, PD-08, DV-01), AT-11.

### Por quê
Entregar o MVP planejado em 08/12/2026, seguindo as decisões AT-01..10 e as regras de segurança e LGPD.

### Testes executados
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm build`: sem erros.
- `pnpm test`: **164 testes verdes** (unitários, componentes e integração em PostgreSQL 16 local; o CI usa PostgreSQL 18). Regras de domínio (`src/server/modules`): 91% das linhas; pedidos/pagamentos: 92,5%.
- `pnpm test:e2e` (celular 390, tablet 820, notebook 1280): **39 verdes, 3 pulados** (pagamento real exige o sandbox do Mercado Pago).
- Verificação manual no navegador: compra até o pedido, painel com ativação de 2FA e login exigindo o código.

### Testes alterados
Nenhum teste existente foi afrouxado. Testes ajustados durante o trabalho: dados de teste (IDs únicos do Mercado Pago, admin real para chaves estrangeiras) e o payload do cartão passou a ser estrito (agora recusa `cardNumber`/`securityCode`).

<a id="chg-20261210-01"></a>
## CHG-20261210-01 — Especificação e plano da landing imersiva

| Campo | Valor |
|---|---|
| Data | 2026-12-10 |
| Tipo | `docs` |
| Escopo | `docs/11-agentes/specs/`, `docs/11-agentes/planos/`, `docs/02-arquitetura/`, `docs/00-contexto/pendencias.md` |
| IDs relacionados | LOJ-01, AT-12 (proposta), PD-09, TO-20 |
| Autor | Claude (pedido do Richard, com referências "ORYZO" e "Ele segue o seu mouse") |
| Skills utilizadas | `writing-plans` |
| Branch / PR | `docs/landing-imersiva` |

### O que mudou
- Especificação da landing com 6 cenas (véu em WebGL, véu caindo com a rolagem, rosto que acompanha o cursor, tipografia gigante, coleções de lado, transição para a loja), modos completo, celular e estático, orçamento de desempenho, SEO, acessibilidade e regras para vídeo gerado por IA.
- Plano em 8 tarefas com testes.
- AT-12 proposta: GSAP 3.15.1, Lenis 1.3.30 e Three 0.187.0, só na landing.
- PD-09: vídeos e fotos.

### Por quê
O Richard quer uma landing "extremamente chique e interativa" na página inicial, no nível das referências enviadas.

### Testes
Só documentação; links verificados.

### Pendências e riscos
AT-12 precisa de aprovação (inclusive a licença da GSAP, que não é MIT). A landing final depende dos vídeos (PD-09).

## CHG-20261210-02 — Landing imersiva com véu flutuando (sem bibliotecas novas)

| Campo | Valor |
|---|---|
| Data | 2026-12-10 |
| Tipo | `feat` |
| Escopo | `src/app/(landing)/`, `src/components/landing/`, `src/lib/landing/`, `src/fonts/`, `src/components/loja/header.tsx`, `tests/e2e/landing.spec.ts`, docs |
| IDs relacionados | LOJ-01, MOD-01, RN-09-001, TO-20, AT-12 (adiada), PD-09 |
| Autor | Claude (pedido do Richard: "quero ver sem a gsap primeiro" e "sem a pessoa, só o véu") |
| Skills utilizadas | `tdd`, `vitest`, `playwright-best-practices`, `tailwind-design-system` |
| Branch / PR | `feat/landing-imersiva` |

### O que mudou
- A página inicial (`/`) virou a landing "O véu que se revela", com layout próprio (`(landing)`) e a home antiga removida (`(loja)/page.tsx`).
- Véu de tule com borda de renda em **WebGL puro**: flutua, reage ao cursor (ou à inclinação no Android), gira e cai com a rolagem até a câmera chegar na renda. Carrega depois do primeiro desenho; se o WebGL falhar, fica o véu em SVG.
- Cenas: título palavra por palavra, três textos presos à tela, coleções em letras gigantes, faixa com botão de pausa, arcos das coleções correndo de lado (carrossel no celular), "como funciona" e chamada final com o arco que cresce até abrir `/veus`. Cursor próprio só com mouse.
- Menos movimento (`prefers-reduced-motion`): nada preso, nada se mexendo, todo o texto visível.
- Rodapé com a identificação da vendedora, banner de cookies e analytics mantidos (GA4/Pixel só após aceite). Cabeçalho da loja ganhou "Véus".
- Fonte Cormorant Garamond hospedada no projeto (OFL). **Nenhuma dependência nova**; AT-12 adiada.
- Docs: especificação e plano atualizados, PD-09 só com fotos, LOJ-01, design system (tokens da landing), TO-20, CLAUDE.md §2.1.

### Por quê
O Richard quis ver a landing sem GSAP antes de decidir e trocou a pessoa por um véu flutuando.

### Testes
- `pnpm test`: 36 arquivos, 177 testes passando (novos: modos, poses do véu, faixa com pausa, transição para a loja com e sem movimento, véu estático acessível).
- `playwright test landing.spec.ts acessibilidade.spec.ts` (celular, tablet, notebook): 54 passando, inclusive axe da landing com e sem movimento.
- `pnpm lint`, `pnpm typecheck` e `pnpm build` sem erros.

### Pendências e riscos
- Fotos das coleções (PD-09); textos da landing a revisar com a dona.
- O WebGL foi conferido em navegador sem placa de vídeo (SwiftShader); vale olhar num celular real.

## CHG-20261211-01 — Véu realista na abertura da landing

| Campo | Valor |
|---|---|
| Data | 2026-12-11 |
| Tipo | `feat` |
| Escopo | `src/components/landing/veil/`, `src/components/landing/scenes/story.tsx`, `src/app/(landing)/landing.css`, docs |
| IDs relacionados | LOJ-01, PD-09, TO-20 |
| Autor | Claude (pedido do Richard: "queria algo mais realista", com as imagens do véu) |
| Skills utilizadas | `tdd`, `vitest`, `playwright-best-practices` |
| Branch / PR | `feat/landing-imersiva` (PR #4) |

### O que mudou
- O véu desenhado em código (`veil-gl.ts`) e o SVG estático saíram. Entrou `photo-veil-gl.ts`: a foto do véu animada em WebGL puro (flutua, vento na barra, cursor empurra o tule e acende luz quente, rolagem gira e aproxima da renda, até 2,68×).
- A mesma foto é o modo estático e a imagem principal (`next/image` com `priority`), nas mesmas medidas do WebGL.
- Notebook: título à esquerda e foto à direita; ela volta ao centro quando a câmera se aproxima. Fundo da abertura no tom da foto e sombra nos textos.
- Imagem provisória gerada por IA, enviada pelo Richard (PD-09). Nenhuma dependência nova.

### Testes
- Vitest da landing: 7 passando (novos: posição da foto em tela deitada e em pé, limite da aproximação, foto no modo sem movimento).
- Playwright `landing.spec.ts` + `acessibilidade.spec.ts` (celular, tablet, notebook): 54 passando.
- `lint`, `typecheck`, `format:check` e `build` sem erros.

### Pendências e riscos
- Trocar a imagem por um véu real da Durva antes de publicar (CDC art. 37).

## CHG-20261211-02 — Visual moderno em fundo branco e carrinho lateral

| Campo | Valor |
|---|---|
| Data | 2026-12-11 |
| Tipo | `feat` |
| Escopo | `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/`, `src/components/loja/`, `src/components/home/`, `src/app/(loja)/`, `src/content/landing-media.ts`, `src/lib/`, `tests/e2e/`, docs, canvas de design |
| IDs relacionados | DC-13, LOJ-01, LOJ-02, LOJ-03, LOJ-04, TO-19, TO-20, PD-09, PD-10 |
| Autor | Claude (pedido do Richard: "visual mais moderno, fundo branco, mais chique e dinâmico também por dentro") |
| Skills utilizadas | `ui-ux-pro-max`, `tailwind-design-system`, `tdd`, `vitest`, `playwright-best-practices` |
| Branch / PR | `feat/visual-moderno` |

### O que mudou
- **Canvas:** nova página "Visual moderno (branco)" com página inicial (notebook e celular), catálogo, véu com carrinho lateral e véu no celular.
- **Tokens:** fundo branco, tinta `#111111`, sálvia só como acento, painéis `soft`, fundo de foto `photo`; Cormorant Garamond em toda a loja (`font-display`), rótulo `eyebrow`.
- **Componentes:** botões e campos em pílula com leve subida ao passar o mouse; cabeçalho fixo de vidro fosco com busca em pílula; cartões com foto arredondada que sobe e aproxima, e "Escolher tamanho"; catálogo com título grande e filtros em pílula; página do véu com galeria arredondada, coluna de compra fixa ao rolar e painéis suaves; rodapé claro; menu do celular em tela cheia com títulos grandes; caixas e controles das demais páginas arredondados; títulos das páginas em serifa.
- **Carrinho lateral (LOJ-04):** `<dialog>` nativo que abre ao adicionar um véu ou pelo ícone da sacola, com preços e subtotal recalculados no servidor (RN-02-001), quantidade, remover, "Finalizar compra" (ou "Revisar carrinho" se houver problema de estoque). Sem JavaScript, o ícone continua levando a `/carrinho`.
- **Página inicial (LOJ-01):** substitui a landing escura com véu em WebGL (removidos `(landing)/`, `components/landing/` e `lib/landing/mode.ts`). Abertura com título e vídeo, faixa em movimento, coleções em mosaico com a foto mais recente de cada uma, "O véu que se revela" com vídeo ligado à rolagem no notebook, novidades, detalhe da renda e garantias. Vídeos configurados em `src/content/landing-media.ts`; enquanto não chegam (PD-09), um painel claro com o desenho da marca. Vídeo com botão de pausa e parado para quem prefere menos movimento. Nenhuma dependência nova.
- **Testes alterados e por quê:** `compra.spec.ts` passa pelo carrinho lateral depois de adicionar; `landing.spec.ts` reescrito para a nova página (saem os testes do véu em WebGL e da transição de arco, que deixaram de existir); `sequence.test.ts` perde as poses do véu e ganha `videoTimeFor`; o teste da faixa foi para `components/home/marquee.test.tsx`. O axe agora espera as animações de entrada terminarem (`tests/e2e/helpers.ts`), sem afrouxar as regras: durante a animação o texto ainda está semitransparente.
- Docs: DC-13, design system (tokens, tipografia, movimento, vídeos com o comando do ffmpeg), telas LOJ-01 e LOJ-04, PD-09 e nova PD-10, TO-20, especificação e plano da landing marcados como substituídos, CLAUDE.md §1 e §2.1.

### Testes
- `pnpm test`: 37 arquivos, 176 testes passando (novos: carrinho lateral, vídeos da página inicial, tempo do vídeo pela rolagem).
- Playwright (celular, tablet e notebook): 51 passando, 3 pulados (dependem do sandbox do Mercado Pago, como antes).
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check` e `pnpm build` sem erros.

### Pendências e riscos
- Confirmar o visual com a dona (PD-10).
- Vídeos do Flow e fotos reais (PD-09, PD-03).

## CHG-20261211-03 — Vídeos do Flow na página inicial

| Campo | Valor |
|---|---|
| Data | 2026-12-11 |
| Tipo | `feat` |
| Escopo | `public/landing/`, `src/content/landing-media.ts`, `src/components/home/`, `src/app/(loja)/page.tsx`, docs |
| IDs relacionados | LOJ-01, PD-09, TO-20 |
| Autor | Claude (vídeos gerados pelo Richard no Google Flow: "melhore, ajuste, faça acontecer") |
| Skills utilizadas | `tdd`, `vitest`, `playwright-best-practices` |
| Branch / PR | `feat/visual-moderno` (PR #5) |

### O que mudou
- Dos três arquivos enviados, dois eram idênticos; ficaram duas fontes: véu flutuando e véu que vira mantilha.
- **Abertura:** véu com capuz flutuando em loop sem pulo (último segundo fundido no início).
- **"O véu que se revela":** a rolagem avança o vídeo (véu flutuando → mantilha de renda de rosas). No notebook a seção fica presa à tela; no celular o vídeo acompanha a rolagem sem prender.
- **Detalhe da renda:** close recortado do fim do segundo vídeo, em ida e volta; a seção passou a ter texto à esquerda e vídeo à direita (sem ampliar demais o vídeo).
- Vídeos em pé (9:16) mostrados inteiros; áudio removido; arquivos de 1,6 a 3 MB; os de baixo da dobra só baixam perto da tela; loops só tocam visíveis.

### Testes
- `pnpm test`: 37 arquivos, 179 testes passando (novos: vídeo só toca quando aparece na tela; os três vídeos e pôsteres existem em `public/landing/`).
- Playwright (celular, tablet e notebook): 51 passando, 3 pulados (sandbox do Mercado Pago).
- `pnpm lint`, `pnpm typecheck` e `pnpm build` sem erros.

### Pendências e riscos
- Confirmar que o véu com capuz e a mantilha de rosas são modelos da Durva (CDC art. 37, PD-09).

