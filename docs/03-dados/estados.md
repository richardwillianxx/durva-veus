# Máquinas de estado

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Regra geral: transição fora do diagrama é recusada; evento externo atrasado não regride estado (RN-05-005, TO-04).

## Pedido (`orders.status`)

```mermaid
stateDiagram-v2
  [*] --> awaiting_payment: checkout enviado
  awaiting_payment --> paid: webhook aprovado + consulta à API
  awaiting_payment --> canceled: Pix expirado / cartão recusado
  paid --> ready_for_pickup: retirada em mãos
  paid --> label_created: etiqueta gerada
  label_created --> shipped: postado
  shipped --> delivered: entregue (rastreio)
  ready_for_pickup --> delivered: retirado
  paid --> canceled: dona cancela (reembolso)
  label_created --> canceled: dona cancela (reembolso)
  delivered --> return_requested: arrependimento (≤ 7 dias)
  return_requested --> refunded: devolução recebida + reembolso
  canceled --> refunded: reembolso confirmado
  delivered --> [*]
  refunded --> [*]
```

| Estado | Rótulo na tela | Quem muda |
|---|---|---|
| `awaiting_payment` | Aguardando pagamento | sistema |
| `paid` | Pago — a enviar | sistema (webhook) |
| `ready_for_pickup` | Pronto para retirada | dona |
| `label_created` | Etiqueta gerada | dona (ação no painel) |
| `shipped` | Enviado | sistema (rastreio) ou dona |
| `delivered` | Entregue | sistema (rastreio) ou dona |
| `canceled` | Cancelado | sistema ou dona |
| `return_requested` | Devolução solicitada | cliente (site) |
| `refunded` | Reembolsado | sistema (confirmação do Mercado Pago) |

## Pagamento (`payments.status`)

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> approved
  pending --> rejected
  pending --> expired: Pix não pago
  approved --> refunded: reembolso confirmado
  approved --> charged_back: contestação
```

## Envio (`shipments.status`)

```mermaid
stateDiagram-v2
  [*] --> quoted
  quoted --> purchased: etiqueta comprada
  purchased --> posted
  posted --> in_transit
  in_transit --> delivered
  in_transit --> returned
  purchased --> canceled
```

## Avaliação (`reviews.status`)
`pending` → `approved` (aparece na loja) ou `rejected`. `approved` → `removed` a pedido da cliente (LGPD).
