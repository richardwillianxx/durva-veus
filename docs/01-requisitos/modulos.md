# Módulos

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fontes: DC-01..12. Regras de cada módulo em [`regras-de-negocio.md`](regras-de-negocio.md); telas em [`telas.md`](telas.md).

| ID | Módulo | Telas | Pasta no código (alvo) |
|---|---|---|---|
| MOD-01 | Catálogo e vitrine | LOJ-01, LOJ-02, LOJ-03 | `src/server/modules/catalogo` |
| MOD-02 | Carrinho e checkout | LOJ-04, LOJ-05, LOJ-06 | `src/server/modules/carrinho` |
| MOD-03 | Pagamentos | LOJ-05, LOJ-06, ADM-03 | `src/server/modules/pagamentos` |
| MOD-04 | Frete e entregas | LOJ-03, LOJ-05, ADM-03 | `src/server/modules/frete` |
| MOD-05 | Pedidos e pós-venda | LOJ-08, ADM-02, ADM-03 | `src/server/modules/pedidos` |
| MOD-06 | Conta da cliente e LGPD | LOJ-07, LOJ-08, LOJ-09, LOJ-10 | `src/server/modules/contas` |
| MOD-07 | Avaliações e favoritos | LOJ-03, LOJ-10, ADM-05 | `src/server/modules/avaliacoes` |
| MOD-08 | Painel da dona | ADM-01..07 | `src/app/admin`, `src/server/modules/admin` |
| MOD-09 | Conteúdo, SEO e institucional | LOJ-11..14 | `src/app/(loja)`, `src/lib/seo` |

## MOD-01 — Catálogo e vitrine
- **Objetivo:** mostrar os véus de forma bonita e rápida, em qualquer tela, e ser encontrada no Google.
- **Funcionalidades:** home com destaques; coleções (Missa, Noivas, Primeira comunhão, Infantil); catálogo com filtros (tipo, cor, tamanho, preço), ordenação e "carregar mais"; busca por nome, cor e ocasião; página do véu com galeria, cores, tamanhos, guia de medidas, parcelamento, cálculo de frete e avaliações; selo "Esgotado" com avise-me.
- **Dados:** `products`, `product_variants`, `product_images`, `categories`.
- **Integrações:** Cloudflare R2 (imagens).

## MOD-02 — Carrinho e checkout
- **Objetivo:** comprar em poucos passos, sem cadastro obrigatório.
- **Funcionalidades:** carrinho persistente no navegador; checkout em uma página (contato, entrega, presente, pagamento); embalagem de presente com mensagem; consentimento de novidades desmarcado; resumo e total recalculados no servidor; criação idempotente do pedido.
- **Dados:** `orders`, `order_items`, `addresses`, `consents`.

## MOD-03 — Pagamentos
- **Objetivo:** receber por Pix e cartão sem nunca tocar em dados de cartão.
- **Funcionalidades:** Pix com QR code e copia-e-cola; cartão parcelado tokenizado pelo Mercado Pago; webhook com assinatura validada; confirmação consultando a API; reembolso total pelo painel; expiração do Pix.
- **Dados:** `payments`, `webhook_events`.
- **Integrações:** Mercado Pago.

## MOD-04 — Frete e entregas
- **Objetivo:** frete correto em todo o Brasil e envio simples para a dona.
- **Funcionalidades:** cotação por CEP (PAC, SEDEX e transportadoras habilitadas); retirada em mãos grátis; compra e impressão da etiqueta pelo painel; código de rastreio salvo e enviado à cliente; atualização de status.
- **Dados:** `shipments`, peso e medidas em `product_variants`.
- **Integrações:** Melhor Envio.

## MOD-05 — Pedidos e pós-venda
- **Objetivo:** pedido com estados claros e cliente sempre informada.
- **Funcionalidades:** estados do pedido ([`estados.md`](../03-dados/estados.md)); e-mails de confirmação, envio e entrega; cancelamento com reembolso; direito de arrependimento em 7 dias pelo site; snapshot do pedido.
- **Dados:** `orders`, `order_items`, `order_events`.
- **Integrações:** Resend.

## MOD-06 — Conta da cliente e LGPD
- **Objetivo:** dar à cliente controle dos próprios dados.
- **Funcionalidades:** criar conta, entrar (senha ou link mágico), recuperar senha; meus pedidos e rastreio; endereços; meus dados (ver, corrigir, baixar em JSON, excluir conta com anonimização); gerenciar consentimentos.
- **Dados:** `users`, `sessions`, `accounts`, `addresses`, `consents`, `data_requests`.

## MOD-07 — Avaliações e favoritos
- **Objetivo:** prova social e lembrança de compra.
- **Funcionalidades:** avaliação com nota, texto e foto, só para quem comprou o véu; moderação pela dona; remoção a pedido da cliente; favoritos; avise-me quando voltar ao estoque (com consentimento).
- **Dados:** `reviews`, `favorites`, `stock_alerts`.

## MOD-08 — Painel da dona
- **Objetivo:** a dona opera a loja sozinha, pelo celular ou notebook.
- **Funcionalidades:** resumo (vendas, pedidos a enviar, avaliações, estoque baixo); pedidos com filtros e busca; detalhe com gerar etiqueta, cancelar e reembolsar; cadastro de véus com fotos, variações, estoque, peso e prévia do Google; moderação de avaliações; clientes e pedidos LGPD; ajuste manual de estoque (vendas presenciais); aviso de venda no Telegram; registro de ações (audit log).
- **Dados:** todas as tabelas acima + `audit_logs`.
- **Integrações:** Telegram, Melhor Envio, Mercado Pago.

## MOD-09 — Conteúdo, SEO e institucional
- **Objetivo:** confiança, conformidade legal e tráfego orgânico.
- **Funcionalidades:** Sobre a Durva; Como usar e cuidar do véu (com guia de medidas); Contato e dúvidas frequentes; políticas (privacidade, cookies, trocas e devoluções, termos); banner de cookies; SEO técnico (metadados, JSON-LD Product/Breadcrumb/Organization/FAQ, sitemap, robots, canônicas, Open Graph); feed para o Google Merchant Center; botão de WhatsApp.

## Depois do lançamento
| Módulo | Conteúdo |
|---|---|
| MOD-10 Nota fiscal | Emissão automática via Bling (precisa de CNPJ, PD-04) |
| MOD-11 Recuperação de carrinho | E-mail de carrinho abandonado, só com consentimento |
