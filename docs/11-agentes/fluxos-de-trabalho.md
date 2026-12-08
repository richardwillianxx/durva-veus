# Fluxos de trabalho

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Vale para qualquer agente e para o dev. Regras de detalhe no [`CLAUDE.md`](../../.claude/CLAUDE.md).

## 1. Fluxo de toda tarefa (`CLAUDE.md` §3)

```mermaid
flowchart TD
  A[1. ENTENDER<br/>MOD, RN, tela, AT, segurança, LGPD] --> Q{Dúvida, pendência<br/>ou decisão nova?}
  Q -- sim --> P[Parar e perguntar ao humano<br/>registrar PD/DV]
  P --> A
  Q -- não --> B[2. PLANEJAR<br/>arquivos, dados pessoais, testes, docs]
  B --> C[3. SKILL?<br/>CLAUDE.md §5.3]
  C --> D[4. TESTAR 1º<br/>teste falhando com o ID]
  D --> E[5. IMPLEMENTAR<br/>menor mudança]
  E --> F[6. VERIFICAR<br/>lint, typecheck, testes, build]
  F -- falhou --> E
  F -- verde --> G[7. DOCUMENTAR<br/>matriz CLAUDE.md §7]
  G --> H[8. REGISTRAR<br/>CHG + commit]
  H --> I{Trabalho aberto?}
  I -- sim --> J[9. PASSAR<br/>SES em docs/13-sessoes/]
  I -- não --> K[Definição de pronto]
  J --> K
```

## 2. Onde cada artefato é gravado
| Artefato | Caminho |
|---|---|
| Spec (`brainstorming`) | `docs/11-agentes/specs/AAAA-MM-DD-<tema>-design.md` |
| Plano (`writing-plans`) | `docs/11-agentes/planos/AAAA-MM-DD-<feature>.md` |
| ADR | `docs/02-arquitetura/adr/AT-xx-<tema>.md` + [registro](../02-arquitetura/registro-de-decisoes.md) |
| Decisão da cliente | [`decisoes-do-cliente.md`](../12-comunicacao/decisoes-do-cliente.md) |
| Pendência / divergência | [`pendencias.md`](../00-contexto/pendencias.md) |
| Mudança | seção CHG no fim de [`changelog/README.md`](../changelog/README.md) |
| Passagem de sessão | `docs/13-sessoes/SES-AAAAMMDD-nn.md` |
| Auditoria de segurança | `docs/06-seguranca/auditorias/AAAA-MM-DD-<tema>.md` |
| Incidente | `docs/06-seguranca/incidentes/AAAA-MM-DD-<tema>.md` |

As pastas `specs/`, `planos/`, `auditorias/` e `incidentes/` são criadas no primeiro uso.

## 3. Sequência de skills por tipo de pedido
| Pedido | Sequência |
|---|---|
| Funcionalidade nova | `brainstorming` → `writing-plans` → `tdd` → skills da área → `security-review` |
| Tela nova | `ui-ux-pro-max` → `tailwind-design-system` → `vercel-composition-patterns` → `vitest` |
| Mudança no banco | `supabase-postgres-best-practices` → `tdd` |
| Integração / webhook | `api-and-interface-design` → `security-and-hardening` → `tdd` |
| Bug | `tdd` (teste de regressão) → correção → `security-review` se sensível |
| Revisão de PR | `security-review` + `clean-code` + `typescript-best-practices` |

## Commits, branches e pull requests
- Branches curtas a partir da `main`: `feat/<slug>`, `fix/<slug>`, `docs/<slug>`, `chore/<slug>`.
- Commits em Conventional Commits citando os IDs: `feat(checkout): frete por CEP [MOD-04, RN-04-002, TO-03]`.
- PR com o template [`.github/pull_request_template.md`](../../.github/pull_request_template.md) e checks verdes. A `main` é protegida.

## Definição de pronto
- [ ] Comportamento respaldado em documento (MOD, RN, tela, AT, DC); nada inventado.
- [ ] Teste escrito antes, visto falhando, agora verde, com o ID no `describe`.
- [ ] Lint, typecheck, testes e build verdes; cobertura não caiu.
- [ ] Autorização conferida no servidor (admin com 2FA; cliente dona do recurso), com teste permitido **e** negado.
- [ ] Dinheiro em centavos e recalculado no servidor (se houver).
- [ ] Nenhum dado pessoal novo sem atualizar a `lgpd.md`; nenhum dado pessoal em log.
- [ ] Funciona em 390, 820 e 1280 px (se for tela).
- [ ] Documentação atualizada pela matriz do `CLAUDE.md` §7 e CHG criado.
- [ ] Nenhum segredo, `.env` ou dado pessoal real no commit.
- [ ] `security-review` feito se tocar autorização, pagamentos, webhooks, uploads ou dados pessoais.
