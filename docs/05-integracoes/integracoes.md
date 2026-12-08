# Integrações

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Contas em produção ficam no nome da dona ([PD-02](../00-contexto/pendencias.md#pd-02--contas-dos-serviços-no-nome-da-dona)); o desenvolvimento usa sandbox. Todo cliente de integração fica em `src/server/integrations/<serviço>` e tem testes com MSW (sucesso, timeout, 4xx, 5xx).

## Mercado Pago
- **Uso:** Pix (QR code e copia-e-cola) e cartão de qualquer bandeira, parcelado; reembolso. Decisão [AT-05](../02-arquitetura/adr/AT-05-mercado-pago.md).
- **Como:** SDK oficial no servidor; cartão tokenizado no navegador (Bricks ou Checkout Pro), nunca passa pelo servidor.
- **Webhook:** `POST /api/webhooks/mercado-pago`; validar `x-signature` com o segredo do webhook; consultar o pagamento na API antes de mudar o estado; registrar o evento em `webhook_events` (idempotência).
- **Variáveis:** `MP_ACCESS_TOKEN`, `MP_PUBLIC_KEY` (pública), `MP_WEBHOOK_SECRET`.
- **Dinheiro:** cai na conta Mercado Pago da dona; taxas e prazo de liberação conforme o plano escolhido no painel dela.
- **Testes:** TO-02, TO-04, TO-10; contas de teste do Mercado Pago no sandbox.

## Melhor Envio
- **Uso:** cotação de frete por CEP (Correios PAC/SEDEX e transportadoras habilitadas), compra de etiqueta, rastreio. Decisão [AT-06](../02-arquitetura/adr/AT-06-melhor-envio-e-retirada.md).
- **Como:** API REST com OAuth2 (token da conta da dona), ambiente sandbox para desenvolvimento. A API é gratuita; paga-se só a etiqueta (saldo na conta Melhor Envio).
- **Fluxo de etiqueta:** adicionar ao carrinho do Melhor Envio → pagar → gerar → imprimir; salvar `provider_shipment_id`, `tracking_code`, `label_url`.
- **Variáveis:** `MELHOR_ENVIO_TOKEN`, `MELHOR_ENVIO_ENV` (`sandbox`/`production`), `STORE_ORIGIN_ZIP`.
- **Envio:** nota fiscal (se houver CNPJ) ou declaração de conteúdo.
- **Testes:** TO-03, TO-13.

## Resend
- **Uso:** e-mails transacionais (confirmação, Pix pendente, pedido enviado com rastreio, entregue, avise-me, link mágico, recuperação de senha). Decisão [AT-08](../02-arquitetura/adr/AT-08-resend-e-telegram.md).
- **Como:** templates em React Email; domínio verificado com SPF, DKIM e DMARC.
- **Variáveis:** `RESEND_API_KEY`, `EMAIL_FROM`.
- **Regra:** e-mail de marketing só com consentimento (`consents`).

## Telegram
- **Uso:** aviso instantâneo de pedido pago no celular da dona.
- **Como:** bot criado pelo BotFather; mensagem com número do pedido, valor, forma de entrega e primeiro nome da cliente (RN-08-003). Falha não afeta o pedido.
- **Variáveis:** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.

## Cloudflare (R2, Turnstile, DNS/WAF)
- **R2:** bucket público de fotos (`R2_PUBLIC_BUCKET`) e bucket privado de backups (`R2_BACKUP_BUCKET`), com chaves separadas. Decisão [AT-07](../02-arquitetura/adr/AT-07-cloudflare-r2.md).
- **Turnstile:** captcha invisível em login, cadastro, contato e checkout (`TURNSTILE_SITE_KEY` pública, `TURNSTILE_SECRET_KEY`).
- **DNS/WAF:** ver [`08-infra-deploy`](../08-infra-deploy/README.md).

## Google
- **Search Console:** verificação do domínio e envio do sitemap.
- **Merchant Center:** feed `GET /api/merchant-feed` (véus publicados com preço e estoque reais); listagens gratuitas no Google Shopping.
- **Perfil da Empresa:** cadastro manual pela dona (buscas locais).
- **GA4:** `NEXT_PUBLIC_GA_ID`; carrega só após consentimento.

## Meta (Instagram/Facebook)
- **Catálogo:** feed de produtos para marcação no Instagram (mesmo feed do Merchant, se compatível).
- **Pixel:** `NEXT_PUBLIC_META_PIXEL_ID`; carrega só após consentimento.

## WhatsApp
- **Uso:** botão "Dúvidas? WhatsApp" com link `wa.me` para o número da loja (`NEXT_PUBLIC_WHATSAPP_NUMBER`). Sem API.

## Bling (depois do lançamento)
- **Uso:** emissão automática de NF-e no pagamento. Depende de CNPJ ([PD-04](../00-contexto/pendencias.md#pd-04--mei-e-dados-do-rodapé)).
