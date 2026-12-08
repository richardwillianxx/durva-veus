# Visão geral

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fontes: decisões DC-01..12 ([`decisoes-do-cliente.md`](../12-comunicacao/decisoes-do-cliente.md)).

## O projeto

A **Durva Véus** vende véus (mantilhas, véus de tule e de renda) para missa, noivas, primeira comunhão e crianças. A dona já vende presencialmente, inclusive na comunidade da igreja, e quer um canal online próprio, com bom SEO, para vender em todo o Brasil.

## Objetivo

1. Vender online 24 horas, com Pix e cartão, para todo o Brasil.
2. Aparecer no Google para buscas como "véu para missa", "mantilha de renda" e "véu de primeira comunhão".
3. Operação simples para a dona: cadastrar véus, ver pedidos, gerar etiquetas e aprovar avaliações pelo celular.
4. Segurança e conformidade com a LGPD e o Código de Defesa do Consumidor desde o início.

## Público

- **Clientes**: mulheres católicas que usam véu na missa, noivas, mães comprando para primeira comunhão e batizado, presentes.
- **Uso principal no celular**; o site funciona em qualquer tamanho de tela (celular, tablet, notebook) e qualquer sistema com navegador moderno.

## Limites

- Venda **só nacional** (DC-01). Envio internacional fica fora.
- **Sem marketplace, sem app nativo**: é um site responsivo.
- **Sem tela de venda presencial** no lançamento: a dona baixa o estoque manualmente no painel quando vende pessoalmente (DC-06).
- Nota fiscal automática e e-mail de carrinho abandonado ficam para depois do lançamento (DC-05).

## Arquitetura em uma imagem

```mermaid
flowchart LR
  C[Cliente<br/>navegador] --> CF[Cloudflare<br/>DNS, SSL, WAF, cache]
  CF --> VPS[VPS Hostinger<br/>Coolify]
  subgraph VPS
    APP[Next.js<br/>loja + admin + API]
    DB[(PostgreSQL 16)]
    APP --> DB
  end
  APP --> MP[Mercado Pago<br/>Pix e cartão]
  MP -- webhook --> APP
  APP --> ME[Melhor Envio<br/>frete e etiquetas]
  APP --> RS[Resend<br/>e-mails]
  APP --> TG[Telegram<br/>aviso de venda]
  APP --> R2[Cloudflare R2<br/>fotos]
  DB -- backup diário --> R2B[R2<br/>backups]
```

Detalhes: [`../02-arquitetura/stack.md`](../02-arquitetura/stack.md).

## Pessoas

| Papel | Quem |
|---|---|
| Dona da loja (cliente do projeto, USR-03) | Dona da Durva Véus |
| Desenvolvimento, infraestrutura e suporte | Richard |
| Agentes de IA | Claude Code e outros, seguindo [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md) |
