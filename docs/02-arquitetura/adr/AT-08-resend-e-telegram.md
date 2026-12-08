# AT-08 — Resend para e-mails e Telegram para aviso de venda

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | DC-07 ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
A cliente precisa receber confirmação, envio e entrega por e-mail; a dona quer aviso instantâneo de cada venda no celular.

## Decisão
E-mails transacionais pelo Resend com templates em React Email, no domínio da loja (SPF, DKIM, DMARC). Aviso de venda por bot do Telegram (gratuito), sem dados pessoais além do primeiro nome.

## Alternativas consideradas
### WhatsApp Business API
- Oficial é paga por mensagem. Descartada para o aviso interno.

### SMTP próprio
- Entregabilidade ruim. Descartada.

## Consequências
- Variáveis `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
- Falha no Telegram não pode falhar o pedido (fila/tentativa posterior).

## Verificação
- Teste de integração com MSW: sucesso e falha não afetam o pedido.
