# Stack

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fontes: AT-01..09. Versões exatas são fixadas no `package.json` quando o projeto for criado (sempre a última estável na data; registrar aqui).

## Aplicação
| Camada | Tecnologia | Decisão |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript (strict) | [AT-01](adr/AT-01-nextjs-full-stack-sem-plataforma.md) |
| Gerenciador de pacotes | pnpm | AT-09 |
| UI | Tailwind CSS + shadcn/ui + Lucide (ícones) | AT-01 |
| Fonte | Jost (Google Fonts via `next/font`) | [design-system](../10-design/design-system.md) |
| Formulários | React Hook Form + Zod | AT-01 |
| Estado do carrinho | Zustand (persistido no navegador) | AT-01 |
| Banco | PostgreSQL 16 | [AT-03](adr/AT-03-postgresql-e-drizzle.md) |
| ORM e migrations | Drizzle ORM + drizzle-kit | AT-03 |
| Autenticação | Better Auth (e-mail/senha, link mágico, 2FA TOTP) | [AT-04](adr/AT-04-better-auth-e-2fa.md) |
| Pagamento | Mercado Pago (SDK oficial; Bricks/Checkout Pro) | [AT-05](adr/AT-05-mercado-pago.md) |
| Frete | API do Melhor Envio | [AT-06](adr/AT-06-melhor-envio-e-retirada.md) |
| Arquivos | Cloudflare R2 (API S3) | [AT-07](adr/AT-07-cloudflare-r2.md) |
| E-mail | Resend + React Email | [AT-08](adr/AT-08-resend-e-telegram.md) |
| Aviso de venda | Bot do Telegram | AT-08 |
| Anti-robô | Cloudflare Turnstile | [seguranca](../06-seguranca/seguranca.md) |
| Erros | Sentry (sem dados pessoais) | [seguranca](../06-seguranca/seguranca.md) |
| Analytics | GA4 + Meta Pixel (só após consentimento) | [lgpd](../06-seguranca/lgpd.md) |

## Testes
| Tipo | Ferramenta |
|---|---|
| Unitário e integração | Vitest (+ Testing Library para componentes) |
| Banco | PostgreSQL 16 real (Testcontainers ou `compose.yaml`) |
| Simulação de APIs externas | MSW |
| E2E e responsividade | Playwright (celular, tablet, desktop; Chromium, WebKit, Firefox) |
| Acessibilidade | axe (via Playwright) |

## Infraestrutura
| Item | Tecnologia | Decisão |
|---|---|---|
| Servidor | VPS Hostinger KVM 2 (2 vCPU, 8 GB, São Paulo), Ubuntu LTS | [AT-02](adr/AT-02-vps-hostinger-coolify-cloudflare.md) |
| Deploy | Coolify (Docker), deploy a cada push na `main` | AT-02 |
| Borda | Cloudflare (DNS, SSL Full strict, WAF, rate limiting, cache) | AT-02 |
| Backups | `pg_dump` diário criptografado para o R2 + snapshot semanal da VPS | AT-07 |
| Monitoramento | UptimeRobot (uptime) + Sentry (erros) | AT-02 |
| CI | GitHub Actions (lint, typecheck, testes, build) | AT-09 |

## Fora da stack (não usar sem ADR)
Medusa, Shopify, Nuvemshop, WooCommerce · Prisma · NextAuth/Auth.js, Supabase Auth, Clerk · Supabase como banco gerenciado · Vercel/Netlify como hospedagem de produção · Redux · outras bibliotecas de UI (MUI, Chakra, HeroUI) · GraphQL · microsserviços.
