# Sessões (handoff)

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fonte: [`CLAUDE.md` §3 passo 9](../../.claude/CLAUDE.md#3-fluxo-obrigatório-de-toda-tarefa-obrigatório).

Passagem de trabalho entre agentes e o dev. Quem para com trabalho aberto deixa aqui o que o próximo precisa para continuar sem reler a conversa.

## Convenção
- **Nome:** `SES-AAAAMMDD-nn.md` (`nn` sequencial no dia). IDs nunca são reaproveitados.
- **Modelo:** [modelo `ses`](../templates/README.md#ses).
- O SES lista os CHG gerados; o CHG diz o que mudou, o SES diz o que falta.
- Sem segredos nem dados pessoais.
- Handoff que não descreve mais o estado atual vai para `arquivo/`, com aviso no topo.

## Como retomar
1. Leia o SES mais recente e os CHG que ele cita.
2. Confira em [`pendencias.md`](../00-contexto/pendencias.md) se alguma pendência citada foi resolvida.
3. Siga os próximos passos na ordem; o que exigir decisão humana, pergunte antes.

## Índice
| SES | Data | Tema | CHG |
|---|---|---|---|
| [SES-20261208-01](SES-20261208-01.md) | 08/12/2026 | Planejamento, design e criação do repositório; próximo: esqueleto do código (M1) | [CHG-20261208-01](../changelog/README.md#chg-20261208-01) |
| [SES-20261208-02](SES-20261208-02.md) | 08/12/2026 | MVP desenvolvido (MOD-01..09); próximo: sandbox, homologação e conteúdo real | [CHG-20261208-03](../changelog/README.md#chg-20261208-03) |
