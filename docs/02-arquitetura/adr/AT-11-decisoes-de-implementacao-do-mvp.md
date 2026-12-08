# AT-11 — Decisões de implementação do MVP

| Campo | Valor |
|---|---|
| Status | Proposta (aguarda aprovação do Richard) |
| Data | 2026-12-08 |
| Decisores | Claude (implementação), Richard (aprovação) |
| Substitui | — |
| Fontes | AT-01..10, SEG-07, SEG-12, SEG-17, SEG-19, SEG-22, SEG-23, RN-03-001, RN-04-005 |

## Contexto
Durante a construção do MVP surgiram escolhas técnicas que as decisões anteriores não fixavam. Nenhuma adiciona dependência fora da AT-10.

## Decisão
1. **Fonte Jost hospedada no projeto** (`src/fonts`, licença OFL) em vez de `next/font/google`: o navegador não fala com o Google (LGPD) e o build não depende de rede.
2. **CSP com `script-src 'unsafe-inline'`** e lista fechada de domínios: as páginas são renderizadas sem nonce para não perder cache; sem `unsafe-eval` em produção. Reavaliar com Cache Components.
3. **Migrations aplicadas ao subir o servidor** (`src/instrumentation-node.ts`), com `RUN_MIGRATIONS=false` para desligar. Vale porque há uma instância só (AT-02).
4. **Limite de requisições em memória** na aplicação, além da Cloudflare (SEG-11). Precisa trocar por armazenamento compartilhado se houver mais de uma instância.
5. **Turnstile falha fechado em produção**: sem `TURNSTILE_SECRET_KEY`, checkout e contato são recusados.
6. **2FA por chave digitada no app autenticador** (sem QR code), para não adicionar biblioteca de QR. O link `otpauth://` abre o app direto no celular.
7. **Acesso ao pedido sem conta**: token aleatório de 32 bytes guardado como hash, válido por 60 dias, entregue em cookie `httpOnly` restrito a `/pedido/<id>` e no link do e-mail (SEG-23). Repetir o envio do checkout gira o token.
8. **Etiqueta sem compra dupla**: índice único parcial (um envio ativo por pedido) + marcação `pending:` antes de chamar o Melhor Envio, liberada se falhar antes de obter o ID.
9. **Confirmação do pagamento**: o cartão aprovado na hora **não** marca o pedido como pago; só o webhook ou a reconsulta à API (RN-03-001). Pix vencido é cancelado por rotina agendada que consulta o Mercado Pago antes.
10. **Sentry sem dados pessoais**: `dataCollection` todo desligado e `beforeSend` que mascara e-mail, CPF, telefone e CEP.

## Alternativas consideradas
### Nonce na CSP
- Mais forte, mas obriga renderização dinâmica de todas as páginas e impede cache de HTML. Fica para quando o volume justificar.
### Migrations num passo separado de deploy
- Mais controle, mas exige outra imagem com ferramentas de build. A imagem `tools` do Dockerfile continua disponível para isso.
### QR code no 2FA
- Mais cômodo, mas exige dependência nova (ADR e auditoria de pacote). Pode entrar depois.

## Consequências
- Escalar para mais de uma instância exige revisar os itens 3 e 4.
- A CSP precisa ser atualizada quando entrar um serviço novo no navegador.

## Verificação
- `security-headers.test.ts`, `rate-limit.test.ts`, `access.test.ts`, `admin-pedidos.test.ts` (TO-13), `create-order.test.ts`, `sentry-scrub.test.ts`.
