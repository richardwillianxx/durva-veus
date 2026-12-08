# Regras de negócio

> **Status:** parcial — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Fontes: DC-01..12, [`seguranca.md`](../06-seguranca/seguranca.md), [`lgpd.md`](../06-seguranca/lgpd.md). Valores marcados **[PD-03]** dependem da dona.

**Convenção:** `RN-<mód>-xxx`; IDs nunca são reaproveitados. Toda regra tem pelo menos um teste com o ID no `describe`. "Garantia" diz onde a regra é imposta.

## MOD-01 — Catálogo e vitrine
| ID | Regra | Garantia |
|---|---|---|
| RN-01-001 | Só véus com `is_published = true` aparecem na loja, na busca, no sitemap e no feed do Merchant Center. | Consulta + teste |
| RN-01-002 | Variação com estoque 0 aparece como "Esgotado" e não pode ir ao carrinho; o véu inteiro esgotado mostra "Avise-me quando voltar". | Servidor |
| RN-01-003 | O preço exibido vem do banco; a página nunca calcula preço a partir de dados do navegador. | Servidor |
| RN-01-004 | Cada véu tem slug único e estável; ao mudar o slug, a URL antiga redireciona com 301. | Banco (único) + rota |

## MOD-02 — Carrinho e checkout
| ID | Regra | Garantia |
|---|---|---|
| RN-02-001 | O carrinho guarda só IDs de variação e quantidades; preço e estoque são relidos do banco a cada cálculo. | Servidor |
| RN-02-002 | Total = soma(itens × preço unitário) + frete + embalagem de presente − descontos; tudo em centavos, calculado no servidor. | Servidor + TO-01 |
| RN-02-003 | O checkout não exige conta. Exige e-mail, celular, nome, CPF (Pix/nota/etiqueta) e endereço (exceto retirada). | Zod |
| RN-02-004 | Embalagem de presente custa **R$ [PD-03]** por pedido; a mensagem do cartão tem até 300 caracteres. | Servidor |
| RN-02-005 | A criação do pedido é idempotente: o mesmo envio do checkout (chave de idempotência) não cria dois pedidos. | Banco (único) + TO-12 |
| RN-02-006 | A caixa "Quero receber novidades" vem desmarcada e, se marcada, gera registro em `consents`. | UI + servidor + TO-14 |
| RN-02-007 | Ao enviar o checkout, a cliente vê o resumo com total final; o texto informa que, ao finalizar, ela concorda com Termos e Política de Privacidade (links). | UI |

## MOD-03 — Pagamentos
| ID | Regra | Garantia |
|---|---|---|
| RN-03-001 | Pedido só passa para `paid` quando o webhook do Mercado Pago tem assinatura válida **e** a consulta à API confirma `approved` com o mesmo valor e referência do pedido. | Servidor + TO-02 |
| RN-03-002 | Cada evento de webhook é processado uma vez (`webhook_events` com ID único do evento). | Banco + TO-04 |
| RN-03-003 | Cartão: parcelamento até **[PD-03]** vezes; Pix: QR code expira em **30 minutos** (proposta técnica; confirmar com a dona) (pedido volta a `canceled` e o estoque reservado é liberado). | Servidor |
| RN-03-004 | Reembolso total pelo painel chama a API do Mercado Pago e só marca `refunded` após confirmação. | Servidor |
| RN-03-005 | Nenhum dado de cartão (número, CVV, validade) chega ao servidor ou ao banco. | Arquitetura (Bricks) + revisão |

## MOD-04 — Frete e entregas
| ID | Regra | Garantia |
|---|---|---|
| RN-04-001 | A cotação usa CEP de origem da loja, CEP de destino e a soma de peso e medidas das variações do carrinho. | Servidor |
| RN-04-002 | O valor do frete do pedido é recotado no servidor no momento de criar o pedido; o valor enviado pelo navegador é ignorado. | Servidor + TO-03 |
| RN-04-003 | Retirada em mãos tem frete zero e não exige endereço; o pedido mostra "combinar retirada". | Servidor |
| RN-04-004 | Local e forma de combinar a retirada: **[PD-03]**. | — |
| RN-04-005 | A etiqueta só pode ser gerada para pedido `paid` com entrega por transportadora; gerar duas vezes não compra duas etiquetas. | Servidor + TO-13 |

## MOD-05 — Pedidos e pós-venda
| ID | Regra | Garantia |
|---|---|---|
| RN-05-001 | O pedido guarda snapshot de nome, variação, preço, frete, endereço e mensagem de presente. | Banco |
| RN-05-002 | O número do pedido vem de sequência do banco; o acesso ao pedido usa UUID e confere a dona do pedido. | Banco + servidor |
| RN-05-003 | A cliente pode desistir em até **7 dias corridos após o recebimento** (CDC art. 49) pelo próprio site; o reembolso é integral, incluindo o frete de ida. | Servidor + TO-17 |
| RN-05-004 | Estoque é baixado atomicamente quando o pedido vira `paid`; se faltar estoque nesse momento, o pedido vai para revisão da dona e é reembolsado se não houver reposição. | Banco + TO-05 |
| RN-05-005 | Transições de estado seguem [`estados.md`](../03-dados/estados.md); evento fora de ordem não regride estado. | Servidor + TO-04 |

## MOD-06 — Conta da cliente e LGPD
| ID | Regra | Garantia |
|---|---|---|
| RN-06-001 | Cliente só vê e altera os próprios pedidos, endereços, favoritos, avaliações e dados. | Servidor + TO-07 |
| RN-06-002 | Exclusão de conta anonimiza nome, e-mail, telefone, CPF e endereços; pedidos e pagamentos ficam com os dados anonimizados (obrigação fiscal). | Servidor + TO-15 |
| RN-06-003 | "Baixar meus dados" entrega um JSON com dados cadastrais, endereços, pedidos, consentimentos e avaliações da própria cliente. | Servidor |
| RN-06-004 | Não se coleta religião, igreja, data de nascimento, gênero ou qualquer dado não necessário à venda. | Revisão + TO-16 |

## MOD-07 — Avaliações e favoritos
| ID | Regra | Garantia |
|---|---|---|
| RN-07-001 | Só pode avaliar quem tem pedido `delivered` daquele véu; uma avaliação por véu por pedido. | Servidor + banco |
| RN-07-002 | Avaliação nasce `pending` e só aparece na loja depois de `approved` pela dona. | Servidor |
| RN-07-003 | Ao enviar, a cliente aceita que nome (primeiro nome + inicial) e foto sejam publicados; pode pedir remoção a qualquer momento. | UI + servidor |
| RN-07-004 | "Avise-me" exige consentimento explícito e envia um único e-mail quando o estoque volta. | Servidor |

## MOD-08 — Painel da dona
| ID | Regra | Garantia |
|---|---|---|
| RN-08-001 | Todo acesso ao `/admin` exige sessão, papel `admin` e 2FA verificado nesta sessão. | Servidor + TO-06 |
| RN-08-002 | Ações sensíveis (reembolso, cancelamento, ajuste de estoque, edição de preço, exclusão de avaliação, atendimento LGPD) geram `audit_logs`. | Servidor |
| RN-08-003 | Cada pedido pago gera aviso no Telegram da dona sem dados pessoais além do primeiro nome (número do pedido, valor, forma de entrega). | Servidor |
| RN-08-004 | O ajuste manual de estoque (vendas presenciais) exige motivo e fica no audit log. | Servidor |

## MOD-09 — Conteúdo, SEO e institucional
| ID | Regra | Garantia |
|---|---|---|
| RN-09-001 | O rodapé de todas as páginas mostra nome, CNPJ ou CPF, endereço e e-mail de contato (Decreto 7.962). | UI ([PD-04]) |
| RN-09-002 | GA4 e Meta Pixel só carregam depois do aceite no banner de cookies; recusar é tão fácil quanto aceitar. | UI + TO-14 |
| RN-09-003 | Toda página pública tem título e descrição únicos; páginas de véu têm JSON-LD `Product` com preço e disponibilidade reais. | Teste |
