# API

> **Status:** vigente — 08/12/2026 ([CHG-20261208-03](../changelog/README.md#chg-20261208-03)) ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). A aplicação é Next.js: mutações da interface usam **Server Actions**; integrações externas e chamadas de máquina usam **Route Handlers** em `src/app/api/`.

## Padrões
- Toda entrada validada com **Zod** no servidor; erro de validação devolve mensagens em português por campo.
- Toda Server Action e Route Handler confere autenticação e autorização **no servidor** (`requireAdmin()` com 2FA, `requireCustomer()`, dono do recurso).
- Respostas de erro dos Route Handlers no formato Problem Details (RFC 9457): `{ type, title, status, detail, code }`. Nunca vazar stack trace.
- Dinheiro sempre em centavos (inteiro) nos contratos.
- Idempotência: criação de pedido (`idempotency_key`), webhooks (`provider_event_id`), geração de etiqueta (um envio ativo por pedido).
- Limite de requisições (Cloudflare + aplicação) em login, checkout, cotação de frete e webhooks.

## Route Handlers

| Método e rota | Quem chama | Proteção | Faz |
|---|---|---|---|
| `POST /api/webhooks/mercado-pago` | Mercado Pago | Assinatura `x-signature` (HMAC, 10 min) + consulta à API | Atualiza pagamento e pedido (RN-03-001/002); 401 assinatura inválida, 5xx falha temporária |
| `POST /api/uploads/assinar` | Admin (fotos de véu) e cliente (foto da avaliação) | Véu: admin + 2FA; avaliação: limite por IP; tipo e tamanho na assinatura | URL pré-assinada do R2 (5 min) |
| `GET /api/conta/exportar` | Cliente | Sessão (dona) | JSON "Baixar meus dados" (RN-06-003) |
| `POST /api/cron/expirar-pix` | Tarefa agendada do Coolify | `Authorization: Bearer CRON_SECRET` | Cancela Pix vencido, conferindo antes no Mercado Pago |
| `GET /api/health` | UptimeRobot / Coolify | Público, sem dados | Saúde da app e do banco |
| `GET /api/merchant-feed` | Google Merchant Center | Público, só véus publicados | Feed RSS com preço e estoque reais |
| `GET /sitemap.xml`, `/robots.txt` | Buscadores | Público | Gerados pelo Next.js |
| `/api/auth/*` | Better Auth | Biblioteca + limite por rota | Login, link mágico, sessão, 2FA |

## Server Actions

| Ação (arquivo) | Perfil | Regras |
|---|---|---|
| `priceCartAction`, `quoteShippingAction` (`(loja)/carrinho/actions.ts`) | Todos | RN-02-001, RN-04-001; limite por IP |
| `previewCheckoutAction`, `submitCheckoutAction` (`(loja)/checkout/actions.ts`) | Visitante/Cliente | RN-02-001..007, RN-04-002; Turnstile; limite por IP |
| `requestReturnAction`, `submitReviewAction` (`(loja)/pedido/[id]/actions.ts`) | Dona do pedido (sessão ou link) | RN-05-003, RN-07-001 |
| `toggleFavoriteAction`, `createStockAlertAction` (`(loja)/veus/[slug]/actions.ts`) | Cliente / visitante | RN-07-004 |
| `updateProfileAction`, `setNewsletterAction`, `deleteAccountAction`, `saveAddressAction`… (`(loja)/conta/actions.ts`) | Cliente | RN-06-001..004 |
| `recordCookieConsentAction`, `sendContactAction` | Todos | RN-09-002 |
| Ações do painel (`admin/(painel)/actions.ts`): andamento, cancelar/reembolsar, etiqueta, reconsultar pagamento, véus, variações, estoque, fotos, avaliações, pedidos LGPD | Admin com 2FA (`requireAdmin()`) | RN-03-004, RN-04-005, RN-07-002, RN-08-002, RN-08-004 |

## Eventos internos
Pedido pago → (1) baixa de estoque, (2) e-mail de confirmação, (3) aviso no Telegram. Os passos 2 e 3 não podem desfazer o pedido se falharem: são reprocessáveis.
