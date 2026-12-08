# Durva Véus

Loja online da **Durva Véus**: véus para missa, noivas, primeira comunhão e infantil, com venda para todo o Brasil.

## Status

MVP (MOD-01..09) desenvolvido em 08/12/2026; falta o conteúdo real, as contas de produção e a revisão jurídica (pendências PD-01..06). Veja a [última sessão](docs/13-sessoes/README.md) para saber onde o trabalho parou.

## Stack

Next.js (App Router, TypeScript) · PostgreSQL 18 + Drizzle · Better Auth (2FA no admin) · Tailwind CSS + shadcn/ui · Mercado Pago (Pix e cartão) · Melhor Envio · Resend · Telegram · Cloudflare (DNS, WAF, R2) · VPS Hostinger + Coolify.

Detalhes e versões: [`docs/02-arquitetura/stack.md`](docs/02-arquitetura/stack.md).

## Documentação

- **Comece por:** [`docs/README.md`](docs/README.md)
- **Manual dos agentes de IA:** [`.claude/CLAUDE.md`](.claude/CLAUDE.md) (o [`AGENTS.md`](AGENTS.md) aponta para ele)
- **Design:** [`docs/10-design/design-system.md`](docs/10-design/design-system.md)

## Rodar localmente

```bash
corepack enable && pnpm install
cp .env.example .env.local
docker compose up -d --wait
pnpm db:migrate && pnpm db:seed
pnpm dev
```

Testes e demais comandos: [`.claude/CLAUDE.md` §6.5](.claude/CLAUDE.md#65-comandos).

## Licença

Código proprietário da Durva Véus. Todos os direitos reservados.
