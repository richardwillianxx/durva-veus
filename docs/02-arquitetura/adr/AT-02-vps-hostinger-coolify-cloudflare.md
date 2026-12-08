# AT-02 — VPS Hostinger KVM 2 + Coolify + Cloudflare

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-08, DC-09 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
A loja precisa ficar no ar 24 horas, sem pausa por inatividade, com custo baixo e em reais. Planos grátis de banco gerenciado pausam por inatividade; Vercel Hobby não permite uso comercial.

## Decisão
Hospedar app e PostgreSQL numa VPS Hostinger KVM 2 (2 vCPU, 8 GB, datacenter em São Paulo, cobrança em reais), com Coolify para deploy em Docker, e Cloudflare na frente (DNS, SSL Full strict, WAF, rate limiting, IP do servidor escondido).

## Alternativas consideradas
### Vercel Pro + Supabase Pro
- Cerca de US$ 45/mês, gerenciado e sem manutenção de servidor; mais caro e em dólar. Descartada pela cliente por custo.

### Vercel Pro + Neon + R2
- Cerca de US$ 25–40/mês, custo variável. Descartada.

### AWS Lightsail
- US$ 24–44/mês, em dólar, mais complexo. Descartada.

## Consequências
- A segurança do servidor é responsabilidade do projeto: checklist SEG-01..10.
- Backups e restauração testada são obrigatórios (runbooks).
- Preço promocional da Hostinger exige contrato longo; conferir renovação.

## Verificação
- Checklist de servidor em `seguranca.md` marcado antes do lançamento; restauração de backup testada.
