# Modelo de dados

> **Status:** alvo — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). O schema real fica em `src/server/db/schema/` (Drizzle) e as migrations em `drizzle/`. Quando o código existir, este documento é atualizado a partir do schema.

## Convenções
- Tabelas no plural, `snake_case`, em inglês. PK `id uuid` (v7 gerado na aplicação).
- Dinheiro em centavos: `*_cents integer` (BRL). Nunca `numeric` com reais nem ponto flutuante.
- Datas: `created_at`, `updated_at` como `timestamptz` (UTC); exibição em `America/Sao_Paulo`.
- Booleanos `is_*`. Estados como `text` com `CHECK` (ou enum do Postgres) conforme [`estados.md`](estados.md).
- Índice para toda FK e para toda coluna de filtro frequente (`status`, `slug`, `created_at`).
- Dados pessoais marcados com **(DP)**: entram no inventário da [`lgpd.md`](../06-seguranca/lgpd.md) e na anonimização.

## Tabelas

| Tabela | Colunas principais | Observações |
|---|---|---|
| `users` | id, name (DP), email (DP, único), email_verified, phone (DP), cpf (DP), role (`customer`/`admin`), is_anonymized, created_at | Better Auth + campos da loja |
| `sessions`, `accounts`, `verifications`, `two_factors` | (Better Auth) | Gerenciadas pela biblioteca |
| `addresses` | id, user_id, recipient_name (DP), zip_code, street, number, complement, district, city, state (DP) | Endereços salvos da cliente |
| `categories` | id, name, slug (único), sort_order | Missa, Noivas, Primeira comunhão, Infantil |
| `products` | id, category_id, name, slug (único), description, care_instructions, is_published, seo_title, seo_description, created_at | Véu |
| `product_variants` | id, product_id, color, size, sku (único), price_cents, stock, weight_grams, length_cm, width_cm, height_cm, is_active | Estoque por variação; `CHECK (stock >= 0)` |
| `product_images` | id, product_id, url, alt_text, sort_order | Primeira = capa |
| `orders` | id, order_number (identity), user_id (nulo = convidada), status, customer_name (DP), customer_email (DP), customer_phone (DP), customer_cpf (DP), shipping_address (jsonb snapshot, DP), shipping_method, shipping_cents, gift_wrap_cents, gift_message, items_subtotal_cents, discount_cents, total_cents, idempotency_key (único), guest_access_token_hash, created_at | Snapshot; `CHECK (total_cents = items_subtotal_cents + shipping_cents + gift_wrap_cents - discount_cents)` |
| `order_items` | id, order_id, variant_id, product_name, variant_label, unit_price_cents, quantity, line_total_cents | Snapshot |
| `order_events` | id, order_id, from_status, to_status, actor (`system`/`admin`/`customer`), note, created_at | Histórico de estados |
| `payments` | id, order_id, provider (`mercado_pago`), provider_payment_id (único), method (`pix`/`card`), status, amount_cents, installments, pix_expires_at, created_at | Sem dados de cartão |
| `webhook_events` | id, provider, provider_event_id (único), type, received_at, processed_at, status | Idempotência |
| `shipments` | id, order_id, provider (`melhor_envio`/`pickup`), service_name, provider_shipment_id (único), tracking_code, label_url, status, created_at | |
| `reviews` | id, product_id, order_id, user_id, rating (1–5), text, photo_url, display_name, status (`pending`/`approved`/`rejected`), created_at | Único (order_id, product_id) |
| `favorites` | user_id, product_id, created_at | PK composta |
| `stock_alerts` | id, product_id, email (DP), consent_id, notified_at | Avise-me |
| `consents` | id, user_id (ou email DP), type (`newsletter`/`stock_alert`/`cookies_analytics`/`cookies_marketing`), granted, policy_version, ip_hash, created_at | Prova do consentimento |
| `data_requests` | id, user_id, type (`export`/`delete`/`correct`), status, created_at, completed_at | Pedidos LGPD |
| `stock_adjustments` | id, variant_id, delta, reason, admin_id, created_at | Vendas presenciais e correções |
| `audit_logs` | id, actor_id, action, entity, entity_id, before (jsonb sanitizado), after (jsonb sanitizado), created_at | Só inclusão |

## DER resumido

```mermaid
erDiagram
  categories ||--o{ products : agrupa
  products ||--o{ product_variants : tem
  products ||--o{ product_images : tem
  users ||--o{ addresses : tem
  users ||--o{ orders : faz
  orders ||--|{ order_items : contem
  product_variants ||--o{ order_items : vendida_em
  orders ||--o{ order_events : historico
  orders ||--o{ payments : pago_por
  orders ||--o{ shipments : enviado_por
  products ||--o{ reviews : recebe
  orders ||--o{ reviews : origina
  users ||--o{ favorites : marca
  products ||--o{ favorites : favoritado
  users ||--o{ consents : concede
  users ||--o{ data_requests : solicita
  product_variants ||--o{ stock_adjustments : ajustada
```

## Retenção (resumo; detalhe em [`lgpd.md`](../06-seguranca/lgpd.md))
| Dado | Retenção |
|---|---|
| Pedidos, itens, pagamentos | Mantidos (obrigação fiscal e CDC); dados pessoais anonimizados se a conta for excluída |
| Conta da cliente | Até a exclusão pedida pela cliente |
| Logs de acesso (IP) | 6 meses (Marco Civil da Internet, art. 15) |
| Consentimentos | Enquanto valerem + prazo de prova |
| Backups | 30 dias |
