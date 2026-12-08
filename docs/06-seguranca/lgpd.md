# LGPD e leis do consumidor

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Este documento orienta o desenvolvimento e **não substitui orientação jurídica**: as políticas passam por advogado antes do lançamento ([PD-06](../00-contexto/pendencias.md#pd-06--revisão-jurídica-das-políticas)).

## Normas que se aplicam
| Norma | O que exige da loja |
|---|---|
| LGPD (Lei 13.709/2018) | Base legal para cada dado, coleta mínima, transparência, direitos da titular, segurança, comunicação de incidentes |
| Resolução CD/ANPD nº 2/2022 | Agente de tratamento de pequeno porte: pode ser dispensado de nomear encarregado (DPO), mas **deve manter canal de comunicação** com as titulares |
| Resolução CD/ANPD nº 15/2024 | Incidente com risco ou dano relevante: comunicar ANPD e titulares em até 3 dias úteis (pequeno porte tem prazo em dobro); guardar registro do incidente por pelo menos 5 anos |
| Código de Defesa do Consumidor (art. 49) | Direito de arrependimento em 7 dias nas compras fora do estabelecimento |
| Decreto 7.962/2013 (e-commerce) | Identificação da vendedora (nome, CNPJ ou CPF, endereço físico e eletrônico), informações claras do produto e preço total, resumo do contrato antes da compra, confirmação imediata, meio fácil de arrependimento, atendimento eletrônico com resposta em até 5 dias |
| Marco Civil da Internet (art. 15) | Guardar registros de acesso à aplicação por 6 meses |

## Inventário de dados pessoais
| Dado | Finalidade | Base legal | Retenção |
|---|---|---|---|
| Nome, e-mail, celular | Processar e informar o pedido | Execução de contrato | Prazo legal/fiscal (confirmar com contador) |
| CPF | Pix, nota fiscal, etiqueta | Obrigação legal / contrato | Prazo legal/fiscal |
| Endereço de entrega | Entregar | Execução de contrato | Prazo legal/fiscal |
| Senha (hash), sessões, 2FA | Acesso à conta | Execução de contrato | Até excluir a conta |
| Histórico de pedidos | Conta, trocas, garantia | Execução de contrato | Prazo legal/fiscal |
| Avaliação (texto, foto, primeiro nome) | Publicação na loja | Consentimento | Até a remoção |
| E-mail de novidades / avise-me / carrinho abandonado | Marketing | Consentimento | Até revogar |
| Cookies de análise e anúncio (GA4, Meta) | Medir vendas e anúncios | Consentimento | Conforme a política de cookies |
| IP e registros de acesso | Segurança, Marco Civil | Obrigação legal / legítimo interesse | 6 meses |

**Nunca coletar:** religião, igreja, data de nascimento, gênero ou qualquer dado sensível (art. 5º, II), nem em campo opcional (RN-06-004).

## Operadores (quem recebe dados)
Mercado Pago (pagamento) · Melhor Envio e transportadoras (entrega) · Resend (e-mail) · Cloudflare (borda, arquivos) · Hostinger (servidor) · Sentry (erros, sem dados pessoais) · Google e Meta (somente com consentimento) · Telegram (primeiro nome no aviso à dona). A lista entra na Política de Privacidade.

## Requisitos no site

Implementados em [CHG-20261208-03](../changelog/README.md#chg-20261208-03); os textos são rascunho até a revisão jurídica (PD-06) e o rodapé depende da PD-04.
- [x] Política de Privacidade em linguagem simples (dados, finalidade, base legal, operadores, retenção, direitos, contato).
- [x] Política de Cookies e banner com **recusar tão fácil quanto aceitar**; GA4 e Pixel só após aceite (RN-09-002).
- [x] Consentimentos com caixas desmarcadas e registro em `consents` (o quê, quando, versão da política).
- [x] Página "Meus dados": ver, corrigir, baixar (JSON), excluir conta (anonimização), revogar consentimentos.
- [x] Canal de privacidade: e-mail dedicado (ex.: privacidade@durvaveus.com.br) publicado na política.
- [ ] Rodapé com nome, CNPJ ou CPF, endereço e e-mail ([PD-04](../00-contexto/pendencias.md#pd-04--mei-e-dados-do-rodapé)).
- [x] Política de Trocas e Devoluções com o arrependimento de 7 dias e o passo a passo pelo site.
- [x] Termos de Uso.
- [x] Resumo do pedido antes de pagar e e-mail de confirmação imediato.
- [x] Atendimento eletrônico (contato + WhatsApp) com resposta em até 5 dias.

## Direitos da titular — como atender
| Pedido | Como | Prazo interno |
|---|---|---|
| Acesso / portabilidade | "Baixar meus dados" (automático) | Imediato |
| Correção | "Meus dados" (automático) ou painel | Imediato |
| Exclusão | "Excluir conta": anonimiza `users`, `addresses`, dados pessoais nos pedidos; mantém pedidos e pagamentos anonimizados | Até 15 dias |
| Revogar consentimento | "Meus dados" > consentimentos | Imediato |
| Dúvida ou reclamação | Canal de privacidade | Até 15 dias |

## Incidente com dados pessoais
Seguir o [runbook de incidente](../09-operacao/runbooks.md#runbook--incidente-com-dados-pessoais): conter, avaliar risco, comunicar ANPD e titulares no prazo (se houver risco ou dano relevante), registrar e corrigir a causa.
