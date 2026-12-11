# Testes obrigatórios

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01), status atualizado em [CHG-20261208-03](../changelog/README.md#chg-20261208-03)). Execução local em 08/12/2026: 164 testes Vitest e 39 E2E verdes (3 dependem do sandbox). Regras gerais em [`CLAUDE.md` §6](../../.claude/CLAUDE.md#6-testes-obrigatório). Os TO-xx são **critério de publicação**: nenhum lançamento com TO pendente.

## Estratégia
| Camada | Ferramenta | Onde |
|---|---|---|
| Unitário (regras, dinheiro, estados) | Vitest | `tests/unit/` ou junto ao módulo (`*.test.ts`) |
| Integração (banco, Server Actions, Route Handlers) | Vitest + PostgreSQL 18 real + MSW | `tests/integration/` |
| Componentes | Vitest + Testing Library | junto ao componente |
| E2E, responsividade e navegadores | Playwright (390, 820, 1280 px; Chromium, WebKit, Firefox) | `tests/e2e/` |
| Acessibilidade | axe no Playwright | `tests/e2e/` |

CI (GitHub Actions): lint, typecheck, unitários, integração (Postgres de serviço), build; E2E na `main` e antes de cada release.

## Testes obrigatórios (TO)

| ID | Cenário | Regra | Status |
|---|---|---|---|
| TO-01 | Preço ou total alterado no navegador é ignorado; o pedido usa os valores do servidor | RN-02-002, SEG-13 | Coberto — `tests/integration/create-order.test.ts` |
| TO-02 | Webhook com assinatura inválida é rejeitado e não muda nada | RN-03-001, SEG-26 | Coberto — `mercado-pago.test.ts`, `webhook.test.ts` |
| TO-03 | Frete enviado pelo navegador é ignorado; o servidor recota | RN-04-002 | Coberto — `create-order.test.ts` |
| TO-04 | Webhook duplicado ou fora de ordem não duplica efeito nem regride estado | RN-03-002, RN-05-005 | Coberto — `webhook.test.ts`, `states.test.ts` |
| TO-05 | Duas compras simultâneas da última unidade: só uma baixa o estoque; estoque nunca fica negativo | RN-05-004 | Coberto — `webhook.test.ts` (concorrência real no PostgreSQL) |
| TO-06 | `/admin` e Actions administrativas negam: sem sessão, cliente, admin sem 2FA | RN-08-001, SEG-15 | Coberto — `policy.test.ts` + verificação manual no navegador (2FA) |
| TO-07 | Cliente não lê nem altera pedido, endereço, avaliação ou dados de outra (IDOR) | RN-06-001 | Coberto — `access.test.ts`, `admin-painel.test.ts`, `conta.test.ts` |
| TO-08 | Link de pedido de convidada inválido ou expirado é negado | SEG-23 | Coberto — `access.test.ts`, `admin-painel.test.ts` |
| TO-09 | Nenhum dado de cartão chega ao servidor (inspeção do payload do checkout) | RN-03-005, SEG-25 | Coberto — payload estrito em `create-order.test.ts`; cartão só no Card Brick |
| TO-10 | Reembolso só marca `refunded` após confirmação do Mercado Pago | RN-03-004 | Coberto — `admin-pedidos.test.ts` |
| TO-11 | Soma dos itens + frete + presente − desconto = total (centavos, casos de borda) | RN-02-002 | Coberto — `money.test.ts`, `db-constraints.test.ts`, `create-order.test.ts` |
| TO-12 | Mesmo envio do checkout duas vezes cria um só pedido | RN-02-005 | Coberto — `create-order.test.ts` (envios simultâneos) |
| TO-13 | Gerar etiqueta duas vezes não compra duas etiquetas; pedido não pago não gera etiqueta | RN-04-005 | Coberto — `admin-pedidos.test.ts` (cliques simultâneos) |
| TO-14 | GA4/Pixel não carregam antes do aceite; caixas de consentimento vêm desmarcadas; consentimento é registrado | RN-02-006, RN-09-002 | Coberto — `cookie-banner.test.tsx`, `create-order.test.ts`, `compra.spec.ts` |
| TO-15 | Excluir conta anonimiza dados pessoais e mantém pedidos | RN-06-002 | Coberto — `conta.test.ts` |
| TO-16 | Formulários não pedem dados além do necessário (lista fechada de campos) | RN-06-004 | Coberto — `tests/unit/lgpd-campos.test.ts` |
| TO-17 | Arrependimento dentro de 7 dias é aceito; fora do prazo, recusado com mensagem clara | RN-05-003 | Coberto — `conta.test.ts` |
| TO-18 | Logs e eventos do Sentry não contêm CPF, e-mail, telefone ou endereço | SEG-22 | Coberto — `lgpd-campos.test.ts`, `sentry-scrub.test.ts`, `audit.test.ts` |
| TO-19 | Compra de ponta a ponta (Pix e cartão, sandbox) em celular e desktop | MOD-02..05 | Parcial — `compra.spec.ts` até o checkout; pagamento confirmado exige sandbox (`E2E_MP_SANDBOX=1`) |
| TO-20 | Páginas principais sem violações graves de acessibilidade (axe) nos três tamanhos | telas.md | Coberto — `acessibilidade.spec.ts` e `landing.spec.ts` (página inicial com e sem movimento; o axe mede depois das animações de entrada), em 390, 820 e 1280 px |

## Checklist de lançamento
- [ ] TO-01..20 verdes no CI.
- [ ] Controles SEG-01..36 conferidos ([`seguranca.md`](../06-seguranca/seguranca.md)).
- [ ] Requisitos da [`lgpd.md`](../06-seguranca/lgpd.md) cumpridos e políticas revisadas por advogado (PD-06).
- [ ] Restauração de backup testada.
- [ ] Credenciais de produção (Mercado Pago, Melhor Envio, Resend) configuradas e testadas com uma compra real de baixo valor, depois reembolsada.
- [ ] Conteúdo real: véus, fotos, textos, rodapé (PD-03, PD-04).
- [ ] Search Console, Merchant Center e Perfil da Empresa configurados.
- [ ] Testado em Android e iPhone reais (Chrome e Safari) e nos navegadores de desktop.
- [ ] Dona treinada no painel (cadastrar véu, ver pedido, gerar etiqueta, aprovar avaliação, ajustar estoque).
