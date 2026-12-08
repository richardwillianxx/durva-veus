# Templates

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Todo documento novo em `docs/` parte de um destes modelos. Não deixe seção vazia: escreva "não se aplica" ou "[PENDENTE — PD-xx]" com o motivo.

| Modelo | Use para | Nome | Destino |
|---|---|---|---|
| [adr](#adr) | Decisão arquitetural | `AT-xx-<tema>.md` | `docs/02-arquitetura/adr/` + registro |
| [chg](#chg) | Toda mudança | seção `CHG-AAAAMMDD-nn` | fim de `docs/changelog/README.md` |
| [ses](#ses) | Passagem de sessão | `SES-AAAAMMDD-nn.md` | `docs/13-sessoes/` |
| [rn](#rn) | Regra de negócio | linha `RN-<mód>-xxx` | `docs/01-requisitos/regras-de-negocio.md` |
| [tela](#tela) | Tela LOJ/ADM | linha + seção | `docs/01-requisitos/telas.md` |
| [modulo](#modulo) | Módulo | seção `MOD-xx` | `docs/01-requisitos/modulos.md` |
| [integracao](#integracao) | Integração | seção `## <Serviço>` | `docs/05-integracoes/integracoes.md` |
| [pd](#pd) | Pendência ou divergência | seção `PD-xx`/`DV-xx` | `docs/00-contexto/pendencias.md` |
| [spec](#spec) | Desenho antes do código | `AAAA-MM-DD-<tema>-design.md` | `docs/11-agentes/specs/` |
| [plano](#plano) | Passos de implementação | `AAAA-MM-DD-<feature>.md` | `docs/11-agentes/planos/` |
| [runbook](#runbook) | Procedimento operacional | seção `## Runbook — <tarefa>` | `docs/09-operacao/runbooks.md` |

Regras comuns: português do Brasil; nomes técnicos exatamente como no código; diagramas em Mermaid; IDs nunca reaproveitados.

## adr
```markdown
# AT-xx — <Título>

| Campo | Valor |
|---|---|
| Status | Proposta · Aceita · Substituída por AT-yy |
| Data | AAAA-MM-DD |
| Decisores | <nomes> |
| Substitui | <ID ou —> |
| Fontes | <DC, RN, documentos> |

## Contexto
## Decisão
## Alternativas consideradas
### <Alternativa>
- Prós, contras, por que foi descartada.
## Consequências
## Verificação
```

## chg
```markdown
<a id="chg-AAAAMMDD-nn"></a>
## CHG-AAAAMMDD-nn — <título curto>

| Campo | Valor |
|---|---|
| Data | AAAA-MM-DD |
| Tipo | feat · fix · docs · chore · refactor · test · perf |
| Escopo | <módulo/área> |
| IDs relacionados | <MOD, RN, TO, SEG, AT, DC> |
| Autor | <nome/agente> |
| Skills utilizadas | <lista ou nenhuma> |

### O que mudou
### Por quê
### Arquivos afetados
### Testes
<comando e resumo do resultado; justificar teste alterado>
### Documentação atualizada
### Pendências e riscos
```

## ses
```markdown
# SES-AAAAMMDD-nn — <tema>

| Campo | Valor |
|---|---|
| Data | AAAA-MM-DD |
| Autor | <nome/agente> |
| CHG gerados | <links> |

## O que foi feito
## Estado atual
## Próximos passos (em ordem)
## Pendências que exigem decisão humana
## Como retomar
<arquivos, comandos, branch>
```

## rn
```markdown
| RN-<mód>-xxx | <regra verificável, com valores e unidades> | <onde é garantida: servidor, banco, UI> + <TO-xx se houver> |
```

## tela
```markdown
| LOJ-xx | <nome> | <rota> | <MOD-xx> | <tamanhos desenhados> |

### LOJ-xx — <nome>
- Objetivo:
- Quem acessa (USR-xx):
- Elementos:
- Estados (carregando, vazio, erro):
- Regras (RN-xx):
- Layout em celular / tablet / notebook:
```

## modulo
```markdown
## MOD-xx — <nome>
- **Objetivo:**
- **Funcionalidades:**
- **Dados:**
- **Integrações:**
- **Telas:**
- **Regras:** RN-xx-...
```

## integracao
```markdown
## <Serviço>
- **Uso:**
- **Como:** (SDK/API, autenticação, ambiente sandbox)
- **Webhook/eventos:**
- **Variáveis:**
- **Erros e tentativas:**
- **Testes:**
```

## pd
```markdown
### PD-xx — <título>
- **O quê:**
- **Por quê:**
- **Bloqueia:**
- **Responsável:**
```

## spec
```markdown
# <Tema> — desenho

| Campo | Valor |
|---|---|
| Data | AAAA-MM-DD |
| Módulos | MOD-xx |
| Status | Rascunho · Aprovada |

## Problema
## Proposta
## Fluxo (Mermaid)
## Dados afetados
## Segurança e LGPD
## Testes previstos
## Perguntas em aberto
```

## plano
```markdown
# <Feature> — plano

| Campo | Valor |
|---|---|
| Data | AAAA-MM-DD |
| Spec | <link> |

## Passos
1. [ ] <passo pequeno e verificável> — teste: <qual>
## Riscos
## Definição de pronto
```

## runbook
```markdown
## Runbook — <tarefa>
**Quando:** <situação>
1. <passo>
**Verificação:** <como saber que deu certo>
```
