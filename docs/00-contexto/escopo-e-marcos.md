# Escopo e marcos

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fontes: DC-01..12.

## Lançamento (MVP)

| Módulo | Inclui |
|---|---|
| [MOD-01](../01-requisitos/modulos.md#mod-01--catálogo-e-vitrine) Catálogo e vitrine | Home, coleções, catálogo com filtros e busca, página do véu, guia de medidas |
| [MOD-02](../01-requisitos/modulos.md#mod-02--carrinho-e-checkout) Carrinho e checkout | Carrinho persistente, checkout em uma página sem cadastro obrigatório, embalagem de presente |
| [MOD-03](../01-requisitos/modulos.md#mod-03--pagamentos) Pagamentos | Pix e cartão parcelado pelo Mercado Pago, webhook, reembolso |
| [MOD-04](../01-requisitos/modulos.md#mod-04--frete-e-entregas) Frete e entregas | Cotação por CEP (Melhor Envio), retirada em mãos grátis, etiquetas, rastreio |
| [MOD-05](../01-requisitos/modulos.md#mod-05--pedidos-e-pós-venda) Pedidos e pós-venda | Estados do pedido, e-mails, cancelamento e arrependimento |
| [MOD-06](../01-requisitos/modulos.md#mod-06--conta-da-cliente-e-lgpd) Conta da cliente e LGPD | Login, meus pedidos, meus dados, consentimentos, exclusão |
| [MOD-07](../01-requisitos/modulos.md#mod-07--avaliações-e-favoritos) Avaliações e favoritos | Avaliações com foto (moderadas), favoritos, avise-me |
| [MOD-08](../01-requisitos/modulos.md#mod-08--painel-da-dona) Painel da dona | Resumo, pedidos, véus, avaliações, clientes, aviso de venda no Telegram |
| [MOD-09](../01-requisitos/modulos.md#mod-09--conteúdo-seo-e-institucional) Conteúdo, SEO e institucional | Sobre, como usar, contato, políticas, SEO técnico, Merchant Center |

## Depois do lançamento

| Item | Depende de |
|---|---|
| Nota fiscal automática (Bling) | CNPJ/MEI da dona ([PD-04](pendencias.md#pd-04--mei-e-dados-do-rodapé)) |
| E-mail de carrinho abandonado (com consentimento) | MVP estável |
| Tela de venda presencial (baixa de estoque) | Se a baixa manual virar problema (DC-06) |
| Cupons, indique uma amiga, vale-presente, feed do Instagram | Decisão da dona (DC-07) |
| Kits por ocasião, personalização (bordado) | Decisão da dona |

## Marcos

| Marco | Entregável | Critério |
|---|---|---|
| M0 — Planejamento | `docs/`, design aprovado, repositório | Concluído em 08/12/2026 |
| M1 — Fundação | Projeto Next.js, banco, login com 2FA, design system no código, CI | Build e testes verdes; deploy em staging |
| M2 — Loja | MOD-01, MOD-02, MOD-09 | Navegação completa em celular, tablet e notebook |
| M3 — Venda | MOD-03, MOD-04, MOD-05 | Compra Pix e cartão de ponta a ponta no sandbox, etiqueta gerada |
| M4 — Conta e painel | MOD-06, MOD-07, MOD-08 | Dona opera tudo pelo celular |
| M5 — Lançamento | Checklist de segurança, LGPD e TO-01..20 verdes; conteúdo real | [Checklist de lançamento](../07-qualidade-testes/testes-obrigatorios.md#checklist-de-lançamento) |

Prazos estimados (tempo livre do dev): M1 a M4 em 6 a 11 semanas; datas firmes ainda não definidas.

## Custos (dezembro de 2026)

| Item | Custo |
|---|---|
| VPS Hostinger KVM 2 (São Paulo) | a partir de cerca de R$ 43/mês (preço promocional exige contrato longo; renovação é mais cara) |
| Domínio durvaveus.com.br (Registro.br) | R$ 40/ano |
| Cloudflare, R2, Coolify, Resend, Sentry, UptimeRobot, Telegram | R$ 0 nos planos iniciais |
| Mercado Pago | percentual por venda (conferir no painel) |
| Melhor Envio | só as etiquetas (normalmente pagas pela cliente no frete) |
