# Skills do projeto

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Registro oficial das skills. Mapa de uso rápido: [`CLAUDE.md` §5.3](../../.claude/CLAUDE.md#53-mapa-rápido-situação--skill-na-ordem-de-uso).

## 1. Onde ficam
- `.agents/skills/<nome>/`: cópia versionada de cada skill (lida por qualquer agente).
- `.claude/skills/<nome>`: link para `.agents/skills/<nome>` (lido pelo Claude Code).
- `.claude/skills/security-audit/`: skill local (sem link).
- `skills-lock.json`: origem, commit e hash de cada skill instalada (o mesmo formato do CLI `skills`).

As 22 skills vieram do repositório Oggi Sorvetes, do mesmo autor, com as versões já travadas lá. Foram mantidas só as que servem à stack da Durva (sem Java, Spring, AWS, React Router ou Vite).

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

| Necessidade | Onde procurar |
|---|---|
| Boas práticas do Next.js (App Router, cache, Server Actions) | vercel-labs (skills de Next.js) |
| Boas práticas do Better Auth (além do 2FA) | better-auth/skills |
| Drizzle ORM | buscar com `find-skills` |
| Playwright (E2E e responsividade) | buscar com `find-skills` |
| Acessibilidade e diretrizes de interface web | vercel-labs/agent-skills |
| SEO técnico | buscar com `find-skills` |

## 5. Como instalar (quando aprovado)
```bash
npx skills add <dono/repositório> --skill <nome>   # instala em .agents/skills e atualiza skills-lock.json
ln -s ../../.agents/skills/<nome> .claude/skills/<nome>
```
Depois: atualizar este arquivo, o mapa do `CLAUDE.md` §5.3 e criar um CHG `chore(agentes)`.
