# Skills do projeto

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01), [CHG-20261208-02](../changelog/README.md#chg-20261208-02)). Registro oficial das skills. Mapa de uso rápido: [`CLAUDE.md` §5.3](../../.claude/CLAUDE.md#53-mapa-rápido-situação--skill-na-ordem-de-uso).

## 1. Onde ficam
- `.agents/skills/<nome>/`: cópia versionada de cada skill (lida por qualquer agente).
- `.claude/skills/<nome>`: link para `.agents/skills/<nome>` (lido pelo Claude Code).
- `.claude/skills/security-audit/`: skill local (sem link).
- `skills-lock.json`: origem, commit e hash de cada skill instalada (o mesmo formato do CLI `skills`).

São 31 skills: 22 vieram do repositório Oggi Sorvetes, do mesmo autor, com as versões já travadas lá (mantidas só as que servem à stack da Durva; sem Java, Spring, AWS, React Router ou Vite), e 9 foram baixadas dos repositórios de origem em 08/12/2026 (CHG-20261208-02), depois de revisar o conteúdo: nenhuma tem script executável. O `computedHash` dessas 9 é o SHA-256 dos arquivos da pasta, calculado na instalação manual.

## 2. Skills instaladas

| Skill | Origem | Use para | Não use para |
|---|---|---|---|
| `brainstorming` | obra/superpowers | Ideia nova ou pedido vago, antes de codar | Tarefa clara e pequena |
| `writing-plans` | obra/superpowers | Plano passo a passo de requisito com várias etapas | — |
| `tdd` | mattpocock/skills | Teste primeiro; teste de regressão de bug | — |
| `vitest` | antfu/skills | Testes unitários, integração e componentes | E2E (Playwright) |
| `api-and-interface-design` | addyosmani/agent-skills | Desenho de Server Actions, Route Handlers e módulos | — |
| `api-design-principles` | wshobson/agents | Revisão de contratos de rota e webhook | GraphQL (fora da stack) |
| `auth-implementation-patterns` | wshobson/agents | Sessão, papéis, autorização | Trocar Better Auth por outra lib |
| `two-factor-authentication-best-practices` | better-auth/skills | 2FA do admin com Better Auth | — |
| `security-and-hardening` | addyosmani/agent-skills | Webhooks, entradas externas, dados pessoais, uploads | — |
| `security-review` | getsentry/skills | Revisão de PR que toca autorização, pagamentos, webhooks ou dados pessoais | — |
| `supabase-postgres-best-practices` | supabase/agent-skills | Schema, índices, queries e migrations no PostgreSQL | `auth.uid()`, RLS e roles do Supabase (não usamos Supabase) |
| `typescript-best-practices` | cursor/plugins | Código TypeScript em geral, revisão | — |
| `typescript-advanced-types` | wshobson/agents | Tipos complexos (genéricos, inferência do Drizzle/Zod) | — |
| `tailwind-design-system` | wshobson/agents | Tokens, tema e componentes Tailwind | Outra biblioteca de UI |
| `ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill | Tela nova ou revisão de UX | Mudar a identidade aprovada sem pedido |
| `vercel-react-best-practices` | vercel-labs/agent-skills | Performance e padrões React/Next.js | — |
| `vercel-composition-patterns` | vercel-labs/agent-skills | Composição de componentes | — |
| `clean-code` | sickn33/agentic-awesome-skills | Revisão e refatoração local | Refatoração grande sem teste |
| `documentation-and-adrs` | addyosmani/agent-skills | ADR, documentação desatualizada | — |
| `improve-codebase-architecture` | mattpocock/skills | Revisão de arquitetura (**só o humano chama**) | — |
| `caveman` | JuliusBrussee/caveman | Respostas curtas no chat, quando pedido | Arquivos e documentação |
| `find-skills` | vercel-labs/skills | Sugerir skill quando nenhuma cobre a tarefa | Instalar sem aprovação |
| `better-auth-best-practices` | better-auth/skills | Configuração do Better Auth (servidor, cliente, adaptador Drizzle, sessões, plugins) | Trocar Better Auth por outra lib |
| `better-auth-security-best-practices` | better-auth/skills | Rate limit, segredo, CSRF, origens confiáveis, cookies, auditoria de login | — |
| `email-and-password-best-practices` | better-auth/skills | Verificação de e-mail, recuperação de senha, política de senha | OAuth social (não usamos no MVP) |
| `drizzle-orm` | terminalskills/skills | Schema, queries, transações e migrations com Drizzle 0.45 / drizzle-kit 0.31 | `drizzle-kit push` em produção; linha 1.0-rc |
| `playwright-best-practices` | currents-dev/playwright-best-practices-skill | E2E, testes estáveis, axe, CI, mocks de API, autenticação nos testes | Testes unitários (use `vitest`) |
| `web-design-guidelines` | vercel-labs/agent-skills | Revisão de UI: acessibilidade, UX, boas práticas de interface | Baixar regras novas sem aprovação (o arquivo de regras já vem em `references/`) |
| `next-cache-components-adoption` | vercel/next.js | Ligar Cache Components e resolver as rotas que bloqueiam | Projeto sem Cache Components ligado sem decisão |
| `next-performance` | vercel/next.js | Ponto de partida quando uma rota ou navegação está lenta | — |
| `next-bundle-optimizer` | vercel/next.js | Reduzir JavaScript enviado ao navegador | — |
| `security-audit` (local) | projeto | Auditoria completa (**só se pedida**) | Revisão rotineira |

## 3. Regras do projeto por skill
- Decisões do projeto (AT, DC, `CLAUDE.md` §4 e §9) vencem qualquer sugestão de skill.
- `brainstorming`: grava a spec em `docs/11-agentes/specs/AAAA-MM-DD-<tema>-design.md` (não use o caminho padrão da skill).
- `writing-plans`: grava o plano em `docs/11-agentes/planos/AAAA-MM-DD-<feature>.md`.
- `supabase-postgres-best-practices`: obrigatória antes de mexer no banco; ignore o que é do Supabase.
- `security-audit`: resultado em `docs/06-seguranca/auditorias/AAAA-MM-DD-<tema>.md`.
- Registre no CHG as skills usadas.

## 4. Skills recomendadas (ainda não instaladas)
Instalar só com aprovação do humano, conferindo nome exato e auditorias em skills.sh ([`CLAUDE.md` §5.6](../../.claude/CLAUDE.md#56-instalar-ou-remover-skills)):

| Necessidade | Situação |
|---|---|
| Boas práticas gerais do Next.js | **Não é mais skill**: a partir do Next.js 16.3 o `next dev` gera `AGENTS.md`/`CLAUDE.md` com a documentação da versão instalada (`next/dist/docs/`). Conferir no M1 como convive com os arquivos do projeto (AT-10) |
| `next-dev-loop` (vercel/next.js) | Não instalada: depende do `agent-browser` e do MCP do Next.js; reavaliar no M1 |
| SEO técnico | Nenhuma skill de fonte confiável escolhida; seguir [`modulos.md` MOD-09](../01-requisitos/modulos.md#mod-09--conteúdo-seo-e-institucional) |

## 5. Como instalar (quando aprovado)
```bash
npx skills add <dono/repositório> --skill <nome>   # instala em .agents/skills e atualiza skills-lock.json
ln -s ../../.agents/skills/<nome> .claude/skills/<nome>
```
Depois: atualizar este arquivo, o mapa do `CLAUDE.md` §5.3 e criar um CHG `chore(agentes)`.
