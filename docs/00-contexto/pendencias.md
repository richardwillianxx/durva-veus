# Pendências e divergências

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Este arquivo lista só o que está **aberto**. Quando um item fecha, ele vira uma linha na tabela "Fechadas" com o link da decisão.

**Regra:** trabalho que depende de uma pendência aberta para e pergunta ao humano ([`CLAUDE.md` §3](../../.claude/CLAUDE.md#3-fluxo-obrigatório-de-toda-tarefa-obrigatório)). Durante o desenvolvimento, use valores de teste claramente marcados e contas sandbox.

## Pendências abertas

### PD-01 — Domínio durvaveus.com.br
- **O quê:** verificar se está livre e registrar no Registro.br, **no nome da dona**.
- **Bloqueia:** deploy em produção, e-mails do Resend (verificação de domínio), Cloudflare.
- **Responsável:** dona + Richard.

### PD-02 — Contas dos serviços no nome da dona
- **O quê:** Mercado Pago, Melhor Envio, Hostinger, Cloudflare, Resend, Google (Search Console, Merchant Center, Perfil da Empresa), bot do Telegram.
- **Por quê:** a loja e o dinheiro são dela; Richard entra como colaborador onde o serviço permitir.
- **Bloqueia:** produção. O desenvolvimento usa sandbox.

### PD-03 — Conteúdo e valores da loja
- Fotos dos véus.
- Lista dos véus: nome, descrição, categoria, preço, cores, tamanhos, estoque, peso e medidas da embalagem.
- Texto da "Nossa história".
- Regras e prazo de troca além do arrependimento legal de 7 dias.
- Preço da embalagem de presente.
- Local e forma de combinar a retirada em mãos.
- Número máximo de parcelas sem juros (e se haverá juros acima disso).
- **Bloqueia:** valores em RN-02-004, RN-03-003, RN-04-004 e o conteúdo real do lançamento.

### PD-04 — MEI e dados do rodapé
- **O quê:** a lei exige nome, CNPJ **ou CPF** e endereço no site (Decreto 7.962/2013). Sem MEI, o CPF e o endereço da dona ficam públicos.
- **Decisão da dona:** abrir MEI (também necessário para nota fiscal) ou publicar CPF e endereço.
- **Bloqueia:** rodapé, políticas, nota fiscal automática.

### PD-05 — Combinado de suporte e manutenção
- Quem responde se o site cair, prazos de resposta, atualizações de segurança, custo (se houver).
- **Responsável:** dona + Richard.

### PD-06 — Revisão jurídica das políticas
- Política de privacidade, cookies, trocas e devoluções, termos de uso revisados por advogado antes do lançamento.

### PD-07 — Valores provisórios no código
- Embalagem de presente R$ 8,00 (`GIFT_WRAP_CENTS`), até 6 parcelas (`MAX_INSTALLMENTS`) e Pix válido por 30 minutos (`PIX_EXPIRATION_MINUTES`) são **valores de teste** até a dona responder a PD-03. Mudam por variável de ambiente, sem código.
- Textos com `[... — PD-03]` (história, medidas, troca) e rodapé com `[... — PD-04]` precisam do conteúdo real.

### PD-08 — Rastreio automático
- O código de rastreio é informado pela dona ao marcar "enviado"; a atualização automática do status pelo Melhor Envio (webhook de rastreio) ficou para depois do lançamento. Confirmar se é necessária já no MVP.

### PD-09 — Imagens da landing (véu da abertura e coleções)
- **Véu da abertura:** hoje é uma imagem **provisória** gerada por IA (`src/components/landing/veil/veu-teste.webp`), animada em WebGL. Antes de publicar, precisa ser um véu que a Durva vende de verdade (foto ou IA feita a partir da foto dele). Opcional: vídeo curto do véu balançando (Veo 3.1 ou Kling, via Higgsfield) para a rolagem.
- **Coleções:** uma foto por coleção (missa, noivas, primeira comunhão, infantil) para os arcos. Hoje mostram uma textura de renda provisória. Catálogo e páginas de produto usam só fotos reais dos véus da Durva (CDC art. 37).
- **Decidir:** quem fotografa e quando.
- **Bloqueia:** só o acabamento dos arcos; a landing já funciona.

## Divergências abertas

### DV-01 — Estoque "reservado" no Pix
- **RN-03-003** fala em liberar "o estoque reservado" quando o Pix expira; **RN-05-004** diz que o estoque só baixa quando o pedido vira pago.
- **Implementado:** RN-05-004 (sem reserva). Pedido com Pix pendente não segura estoque; se faltar na aprovação, o pedido vai para revisão.
- **Pergunta:** manter assim ou reservar estoque durante os 30 minutos do Pix?

## Fechadas

| ID | Resolução | Onde |
|---|---|---|
| — | — | — |
