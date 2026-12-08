# AT-07 — Cloudflare R2 para fotos e backups

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-09 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
Fotos dos véus e backups do banco não devem depender do disco da VPS.

## Decisão
Guardar fotos dos produtos e avaliações num bucket público de leitura no R2 (servido pelo domínio) e os backups diários criptografados do PostgreSQL num bucket privado separado.

## Alternativas consideradas
### Disco da VPS
- Perde tudo se a VPS falhar. Descartada.

### Cloudinary
- Mais recursos, mas custo e dependência. Descartada.

## Consequências
- Upload só pelo admin (e foto de avaliação pela cliente), com checagem de tipo e tamanho.
- Credenciais do bucket de backup separadas das do bucket de fotos.

## Verificação
- Restauração de backup a partir do R2 testada (runbook).
