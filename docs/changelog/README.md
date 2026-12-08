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
