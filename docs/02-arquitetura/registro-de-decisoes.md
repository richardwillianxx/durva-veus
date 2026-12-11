# Registro de decisões

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Índice único de todas as decisões do projeto.

## Convenção
- **AT-xx**: decisão arquitetural, um arquivo em [`adr/`](adr/) a partir do [modelo `adr`](../templates/README.md#adr).
- **DC-xx**: decisão da cliente (a dona), uma seção em [`decisoes-do-cliente.md`](../12-comunicacao/decisoes-do-cliente.md).
- Decisão aprovada não é editada: uma nova decisão a substitui, e as duas ficam com o status atualizado aqui.

## Decisões arquiteturais (AT)

| ID | Decisão | Status | Data |
|---|---|---|---|
| [AT-01](adr/AT-01-nextjs-full-stack-sem-plataforma.md) | Next.js full-stack próprio, sem Medusa nem plataforma pronta | Aceita | 08/12/2026 |
| [AT-02](adr/AT-02-vps-hostinger-coolify-cloudflare.md) | VPS Hostinger KVM 2 (São Paulo) + Coolify + Cloudflare | Aceita | 08/12/2026 |
| [AT-03](adr/AT-03-postgresql-e-drizzle.md) | PostgreSQL + Drizzle ORM (versão do PostgreSQL atualizada pela AT-10) | Aceita, em parte substituída | 08/12/2026 |
| [AT-04](adr/AT-04-better-auth-e-2fa.md) | Better Auth com 2FA obrigatório no admin | Aceita | 08/12/2026 |
| [AT-05](adr/AT-05-mercado-pago.md) | Mercado Pago (Pix e cartão), confirmação só por webhook | Aceita | 08/12/2026 |
| [AT-06](adr/AT-06-melhor-envio-e-retirada.md) | Melhor Envio + retirada em mãos | Aceita | 08/12/2026 |
| [AT-07](adr/AT-07-cloudflare-r2.md) | Cloudflare R2 para fotos e backups | Aceita | 08/12/2026 |
| [AT-08](adr/AT-08-resend-e-telegram.md) | Resend para e-mails e Telegram para aviso de venda | Aceita | 08/12/2026 |
| [AT-09](adr/AT-09-repositorio-e-fluxo-git.md) | Repositório único, pnpm, trunk-based, CI no GitHub Actions | Aceita | 08/12/2026 |
| [AT-10](adr/AT-10-versoes-da-stack-e-dependencias.md) | Versões da stack e dependências (Node 26 LTS, Next 16.5, TypeScript 6.0, PostgreSQL 18…) | Aceita | 08/12/2026 |
| [AT-11](adr/AT-11-decisoes-de-implementacao-do-mvp.md) | Decisões de implementação do MVP (fonte local, CSP, migrations ao subir, 2FA por chave, acesso de convidada, etiqueta sem compra dupla, Sentry sem dados pessoais) | Proposta | 08/12/2026 |
| [AT-12](adr/AT-12-bibliotecas-de-animacao-da-landing.md) | GSAP, Lenis e Three.js só na landing imersiva | Adiada (versão sem bibliotecas feita primeiro) | 10/12/2026 |

## Decisões da cliente (DC)

Ver [`decisoes-do-cliente.md`](../12-comunicacao/decisoes-do-cliente.md): DC-01 a DC-12, de 08/12/2026, e DC-13 (visual moderno em fundo branco), de 11/12/2026.
