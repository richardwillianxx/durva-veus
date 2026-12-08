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

## Divergências abertas

Nenhuma.

## Fechadas

| ID | Resolução | Onde |
|---|---|---|
| — | — | — |
