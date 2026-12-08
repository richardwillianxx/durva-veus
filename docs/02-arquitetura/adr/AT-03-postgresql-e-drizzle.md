# AT-03 — PostgreSQL 16 + Drizzle ORM

| Campo | Valor |
|---|---|
| Status | Aceita — a versão do PostgreSQL (16) foi substituída pela [AT-10](AT-10-versoes-da-stack-e-dependencias.md) (18) |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-03 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
Precisamos de banco relacional confiável para pedidos e pagamentos, migrations versionadas e tipos fortes no TypeScript, sem ficar preso a um fornecedor.

## Decisão
PostgreSQL 16 em container na VPS, acessado só pela rede interna do Docker, com Drizzle ORM e migrations geradas pelo drizzle-kit e versionadas no repositório.

## Alternativas consideradas
### Prisma
- Popular, mas mais pesado no runtime e com migrations menos transparentes. Descartada.

### Supabase
- Banco + auth + storage num só, mas plano grátis pausa e o pago custa US$ 25/mês. Descartada.

## Consequências
- Dinheiro em centavos (`integer`), UUID nas PKs, `timestamptz`.
- Proibido `drizzle-kit push` em produção.
- Testes de banco com PostgreSQL 16 real.

## Verificação
- Migrations aplicadas num banco limpo no CI.
