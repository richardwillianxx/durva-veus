# AT-05 — Mercado Pago (Pix e cartão), confirmação só por webhook

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-04 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
A cliente brasileira paga principalmente com Pix e cartão parcelado. O projeto não pode tocar em dados de cartão.

## Decisão
Integrar o Mercado Pago com Pix (QR code e copia-e-cola) e cartão de qualquer bandeira tokenizado no navegador (Bricks ou Checkout Pro). O pedido só vira pago quando o webhook tem assinatura válida e a consulta à API confirma o pagamento aprovado com o mesmo valor e referência.

## Alternativas consideradas
### Pagar.me / PagBank
- Viáveis; Mercado Pago escolhido pela familiaridade das clientes e da dona.

### Stripe
- Melhor para internacional; venda é só nacional. Descartada.

## Consequências
- Tabelas `payments` e `webhook_events` (idempotência).
- Dinheiro cai na conta Mercado Pago da dona; prazo de liberação no cartão depende do plano escolhido por ela.
- TO-02, TO-04, TO-10.

## Verificação
- Webhook com assinatura inválida rejeitado; duplicado sem efeito duplo.
