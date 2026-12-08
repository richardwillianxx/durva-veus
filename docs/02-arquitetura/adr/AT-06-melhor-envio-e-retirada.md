# AT-06 — Melhor Envio + retirada em mãos

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-01, DC-07 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
O véu é leve e pequeno; o frete precisa ser cotado para todo o Brasil e a etiqueta gerada sem trabalho manual. Parte das clientes é da comunidade local.

## Decisão
Usar a API do Melhor Envio (gratuita; paga-se só a etiqueta) para cotar Correios e transportadoras por CEP e comprar etiquetas pelo painel. Oferecer retirada em mãos com frete zero.

## Alternativas consideradas
### Correios direto (contrato)
- Exige contrato e volume. Descartada.

### Tabela fixa de frete
- Imprecisa. Descartada.

## Consequências
- Peso e medidas da embalagem obrigatórios no cadastro da variação.
- Frete sempre recotado no servidor (TO-03).
- Geração de etiqueta idempotente (TO-13).

## Verificação
- Cotação e etiqueta testadas no sandbox do Melhor Envio.
