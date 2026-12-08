# AT-04 — Better Auth com 2FA obrigatório no admin

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-03 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
Clientes precisam de conta opcional (pedidos, favoritos, LGPD) e a dona precisa de acesso forte ao painel.

## Decisão
Usar Better Auth (sessões no PostgreSQL via adaptador Drizzle): e-mail e senha e link mágico para clientes; 2FA TOTP obrigatório para o papel `admin`, conferido no servidor em toda rota e Server Action do `/admin`.

## Alternativas consideradas
### Auth.js (NextAuth)
- Mais antigo, 2FA não nativo. Descartada.

### Supabase Auth / Clerk
- Serviço externo, custo e dependência. Descartada.

## Consequências
- Tabelas `users`, `sessions`, `accounts`, `verifications`, `two_factors` no banco.
- Primeiro admin criado por script (runbook).
- TO-06: admin sem 2FA é negado.

## Verificação
- TO-06 e TO-07 verdes.
