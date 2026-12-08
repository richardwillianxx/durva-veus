# Infraestrutura e deploy

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Decisões: [AT-02](../02-arquitetura/adr/AT-02-vps-hostinger-coolify-cloudflare.md), [AT-07](../02-arquitetura/adr/AT-07-cloudflare-r2.md), [AT-09](../02-arquitetura/adr/AT-09-repositorio-e-fluxo-git.md).

## Ambientes
| Ambiente | Onde | Banco | Integrações |
|---|---|---|---|
| Local | Máquina do dev (`pnpm dev` + `docker compose`) | PostgreSQL 18 em Docker | Sandbox |
| Staging | VPS (app separada no Coolify, subdomínio `staging.`) | Banco próprio | Sandbox |
| Produção | VPS Hostinger KVM 2, São Paulo | PostgreSQL 18 em Docker (rede interna) | Contas da dona |

## Arquitetura de produção
```mermaid
flowchart LR
  U[Clientes] --> CF[Cloudflare<br/>DNS, SSL strict, WAF, cache]
  CF -->|só IPs da Cloudflare| T[Traefik/Caddy do Coolify]
  T --> APP[Container Next.js]
  APP --> PG[(PostgreSQL 18<br/>rede interna)]
  CRON[Job de backup diário] --> PG
  CRON --> R2[(R2 privado<br/>backups 30 dias)]
  GH[GitHub main] -->|webhook de deploy| COOL[Coolify]
  COOL --> APP
```

## Passo a passo da VPS (resumo; detalhe no runbook)
1. Contratar Hostinger KVM 2 em São Paulo, Ubuntu LTS.
2. Criar usuário com sudo, chave SSH, desativar senha e root (SEG-02).
3. Firewall do painel: 22 (restrito), 80, 443 (SEG-03). `unattended-upgrades` e Fail2ban (SEG-01, SEG-04).
4. Instalar Coolify; restringir o painel (SEG-05).
5. Criar PostgreSQL 18 no Coolify sem porta pública (SEG-06).
6. Criar a app a partir do repositório GitHub (build com Dockerfile/Nixpacks, Node LTS), variáveis de ambiente, domínio.
7. Cloudflare: DNS com proxy, SSL Full (strict), HSTS, WAF e rate limiting (SEG-09..11); aceitar só IPs da Cloudflare (SEG-08).
8. Backup diário para o R2 + snapshot semanal (SEG-29, SEG-31). Testar restauração (SEG-30).
9. UptimeRobot em `/api/health` e Sentry (SEG-33).

## Variáveis de ambiente
| Variável | Pública? | Uso |
|---|---|---|
| `DATABASE_URL` | não | PostgreSQL |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | não | Autenticação |
| `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET` | não | Mercado Pago |
| `NEXT_PUBLIC_MP_PUBLIC_KEY` | sim | Bricks no navegador |
| `MELHOR_ENVIO_TOKEN`, `MELHOR_ENVIO_ENV`, `STORE_ORIGIN_ZIP` | não | Frete |
| `RESEND_API_KEY`, `EMAIL_FROM` | não | E-mail |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | não | Aviso de venda |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PUBLIC_URL` | não (exceto URL) | Fotos |
| `R2_BACKUP_BUCKET` + chaves próprias | não | Backups (só no job) |
| `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | não / sim | Anti-robô |
| `SENTRY_DSN` | não | Erros |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | sim | Analytics (após consentimento) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL` | sim | Loja |

Um `.env.example` com essas chaves (sem valores) é criado junto com o esqueleto do código. Valores reais só no Coolify.

## Custos
Ver [`escopo-e-marcos.md`](../00-contexto/escopo-e-marcos.md#custos-dezembro-de-2026).
