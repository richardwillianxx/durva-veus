# Documentação — Durva Véus

> **Status:** vigente — estrutura inicial criada em 08/12/2026 ([CHG-20261208-01](changelog/README.md#chg-20261208-01)).
> Regras de uso e atualização: [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) (seções 2, 7 e 9).

**Comece por aqui:** [visão geral](00-contexto/visao-geral.md) → [pendências](00-contexto/pendencias.md) → [registro de decisões](02-arquitetura/registro-de-decisoes.md) → [segurança](06-seguranca/seguranca.md) → o [módulo](01-requisitos/modulos.md) da sua tarefa.

Legenda de status: **Vigente** = pode ser usado · **Parcial** = tem itens que dependem de uma pendência (PD-xx) · **Alvo** = descreve como vai ser; o código ainda não existe.

## 00 — Contexto
| Documento | Conteúdo | Status |
|---|---|---|
| [visao-geral](00-contexto/visao-geral.md) | Projeto, objetivo, público, limites, arquitetura | Vigente |
| [escopo-e-marcos](00-contexto/escopo-e-marcos.md) | O que entra no lançamento e depois, marcos, custos | Vigente |
| [pendencias](00-contexto/pendencias.md) | Pendências abertas (PD-xx) e divergências (DV-xx) | Vigente (itens abertos) |

## 01 — Requisitos
| Documento | Conteúdo | Status |
|---|---|---|
| [perfis-de-usuario](01-requisitos/perfis-de-usuario.md) | USR-01 Visitante, USR-02 Cliente, USR-03 Dona (admin) | Vigente |
| [modulos](01-requisitos/modulos.md) | MOD-01..09 do lançamento e os módulos de depois | Vigente |
| [regras-de-negocio](01-requisitos/regras-de-negocio.md) | Regras `RN-<mód>-xxx` | Parcial (valores dependem da PD-03) |
| [telas](01-requisitos/telas.md) | LOJ-01..14 (loja) e ADM-01..07 (painel) | Vigente |

## 02 — Arquitetura
| Documento | Conteúdo | Status |
|---|---|---|
| [registro-de-decisoes](02-arquitetura/registro-de-decisoes.md) | Índice de AT-xx e DC-xx | Vigente |
| [stack](02-arquitetura/stack.md) | Stack oficial, versões, o que está fora | Vigente |
| [adr/](02-arquitetura/adr/) | AT-01..09 | Vigente |

## 03 — Dados
| Documento | Conteúdo | Status |
|---|---|---|
| [modelo-de-dados](03-dados/modelo-de-dados.md) | Tabelas, colunas principais, DER (Mermaid), convenções | Alvo |
| [estados](03-dados/estados.md) | Pedido, pagamento, envio, avaliação | Vigente |

## 04 a 06
| Documento | Conteúdo | Status |
|---|---|---|
| [api](04-api/api.md) | Rotas, Server Actions, webhooks, erros | Alvo |
| [integracoes](05-integracoes/integracoes.md) | Mercado Pago, Melhor Envio, Resend, Telegram, Cloudflare R2/Turnstile, Google | Vigente |
| [seguranca](06-seguranca/seguranca.md) | Controles SEG-xx (servidor, borda, aplicação, pagamentos, operação) | Vigente |
| [lgpd](06-seguranca/lgpd.md) | LGPD, CDC, Decreto 7.962, incidentes | Vigente (revisão jurídica pendente, PD-06) |

## 07 a 13
| Documento | Conteúdo | Status |
|---|---|---|
| [testes-obrigatorios](07-qualidade-testes/testes-obrigatorios.md) | Estratégia e TO-01..20 | Vigente |
| [08-infra-deploy](08-infra-deploy/README.md) | Ambientes, VPS, Coolify, Cloudflare, variáveis, backups, custos | Vigente |
| [runbooks](09-operacao/runbooks.md) | Backup e restauração, incidente com dados, chaves, falhas de integração | Vigente |
| [design-system](10-design/design-system.md) | Identidade Minimalista, tokens, componentes, link do canvas | Vigente |
| [skills](11-agentes/skills.md) · [fluxos-de-trabalho](11-agentes/fluxos-de-trabalho.md) | Skills do projeto; fluxo e definição de pronto | Vigente |
| [decisoes-do-cliente](12-comunicacao/decisoes-do-cliente.md) | DC-01..12 (08/12/2026) | Vigente |
| [13-sessoes](13-sessoes/README.md) | Handoffs | Vigente |
| [changelog](changelog/README.md) | Todas as mudanças | Vigente |
| [templates](templates/README.md) | Modelos: ADR, CHG, SES, RN, tela, módulo, integração, PD/DV, spec, plano, runbook | Vigente |

## Documentos externos de referência
| Documento | O que é |
|---|---|
| [Plano do site de vendas (Claude Docs)](https://claude.ai/artifact/EZypJJ368AyBbCFmDB1vpA) | Plano original de 08/12/2026 (stack, segurança, LGPD, SEO, fluxo, custos). Esta pasta `docs/` é a versão oficial e mais atual. |
| [Canvas de design](https://claude.ai/artifact/Hue5cEY3r4iNMLPvJDpmnp) | Identidade visual e as 20 telas em celular, tablet e notebook |
