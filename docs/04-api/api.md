# API

> **Status:** alvo — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). A aplicação é Next.js: mutações da interface usam **Server Actions**; integrações externas e chamadas de máquina usam **Route Handlers** em `src/app/api/`.

## Padrões
- Toda entrada validada com **Zod** no servidor; erro de validação devolve mensagens em português por campo.
- Toda Server Action e Route Handler confere autenticação e autorização **no servidor** (`requireAdmin()` com 2FA, `requireCustomer()`, dono do recurso).
- Respostas de erro dos Route Handlers no formato Problem Details (RFC 9457): `{ type, title, status, detail, code }`. Nunca vazar stack trace.
- Dinheiro sempre em centavos (inteiro) nos contratos.
- Idempotência: criação de pedido (`idempotency_key`), webhooks (`provider_event_id`), geração de etiqueta (um envio ativo por pedido).
- Limite de requisições (Cloudflare + aplicação) em login, checkout, cotação de frete e webhooks.

## Route Handlers (alvo)

| Método e rota | Quem chama | Proteção | Faz |
|---|---|---|---|
| `POST /api/webhooks/mercado-pago` | Mercado Pago | Assinatura `x-signature` + consulta à API | Atualiza pagamento e pedido (RN-03-001/002) |
| `POST /api/frete/cotar` | Loja (página do véu, checkout) | Rate limit + Turnstile no checkout | Cota no Melhor Envio (RN-04-001) |
| `POST /api/uploads/assinar` | Admin (fotos) e cliente (foto da avaliação) | Sessão + papel + tipo/tamanho | URL pré-assinada do R2 |
| `GET /api/health` | UptimeRobot / Coolify | Público, sem dados | Saúde da app e do banco |
| `GET /sitemap.xml`, `/robots.txt` | Buscadores | Público | Gerados pelo Next.js |
| `GET /api/merchant-feed` | Google Merchant Center | Público, só véus publicados | Feed de produtos |
| `/api/auth/*` | Better Auth | Biblioteca | Login, sessão, 2FA |

## Server Actions (alvo)

| Ação | Perfil | Regras |
|---|---|---|
| `createOrder` | Visitante/Cliente | RN-02-001..007, RN-04-002 |
| `requestReturn` | Cliente (ou link de convidada) | RN-05-003 |
| `updateProfile`, `saveAddress`, `exportMyData`, `deleteMyAccount`, `updateConsents` | Cliente | RN-06-001..004 |
| `toggleFavorite`, `createStockAlert`, `submitReview` | Cliente | RN-07-001..004 |
| `admin.createProduct`, `admin.updateProduct`, `admin.adjustStock` | Admin (2FA) | RN-08-002, RN-08-004 |
| `admin.createLabel` | Admin (2FA) | RN-04-005 |
| `admin.markPickedUp`, `admin.cancelOrder`, `admin.refundOrder` | Admin (2FA) | RN-03-004, estados |
| `admin.moderateReview` | Admin (2FA) | RN-07-002 |
| `admin.handleDataRequest` | Admin (2FA) | RN-06-002/003 |

## Eventos internos
Pedido pago → (1) baixa de estoque, (2) e-mail de confirmação, (3) aviso no Telegram. Os passos 2 e 3 não podem desfazer o pedido se falharem: são reprocessáveis.
