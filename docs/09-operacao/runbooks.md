# Runbooks

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Procedimentos operacionais. Comandos exatos são completados quando o esqueleto do código e a VPS existirem.

## Runbook — Restaurar backup do banco
**Quando:** perda de dados, migration com problema, teste trimestral (SEG-30).
1. Baixe o backup do dia escolhido do bucket privado do R2.
2. Descriptografe com a chave guardada fora do servidor (gerenciador de senhas do dev).
3. Crie um banco novo vazio (nunca restaure por cima do de produção sem cópia).
4. `pg_restore` no banco novo; confira contagem de `orders`, `payments`, `products`.
5. Aponte a app para o banco restaurado (variável `DATABASE_URL` no Coolify) e reinicie.
6. Registre o teste ou o incidente num CHG.

## Runbook — Reconstruir a loja num servidor novo
1. Nova VPS seguindo [`08-infra-deploy`](../08-infra-deploy/README.md) (passos 1–5).
2. Restaurar o banco (runbook acima).
3. Criar a app no Coolify a partir da `main`, colar as variáveis de ambiente (cópia segura no gerenciador de senhas).
4. Atualizar o IP de origem na Cloudflare.
5. Testar `/api/health`, uma página de véu, login do admin e uma cotação de frete.

## Runbook — Criar a conta admin
1. Rodar o script de seed do admin (a criar no M1) com o e-mail da dona; ele cria o usuário com `role = admin` e envia o link para definir senha.
2. No primeiro acesso, a dona ativa o 2FA (obrigatório) e guarda os códigos de recuperação.
3. Registrar no CHG (sem dados pessoais).

## Runbook — Incidente com dados pessoais
1. **Conter:** tirar do ar o que vazou, revogar sessões, trocar segredos (runbook abaixo).
2. **Avaliar:** quais dados, quantas pessoas, desde quando, risco às titulares.
3. **Comunicar:** havendo risco ou dano relevante, comunicar a ANPD e as titulares no prazo da Resolução CD/ANPD nº 15/2024 (3 dias úteis; pequeno porte tem prazo em dobro), com o que aconteceu, dados afetados, medidas tomadas e contato.
4. **Registrar:** guardar o registro do incidente por pelo menos 5 anos (`docs/06-seguranca/incidentes/AAAA-MM-DD-<tema>.md`, sem dados pessoais).
5. **Corrigir:** causa raiz, teste de regressão, CHG.

## Runbook — Trocar segredos e chaves
1. Gerar a nova credencial no serviço (Mercado Pago, Melhor Envio, Resend, R2, Telegram, Better Auth).
2. Atualizar no Coolify e reiniciar a app.
3. Revogar a antiga e confirmar que nada quebrou (`/api/health`, compra de teste no staging).

## Runbook — Webhook do Mercado Pago falhou ou atrasou
1. Ver no painel do Mercado Pago o status do pagamento e as tentativas de notificação.
2. No painel da loja, o pedido continua `awaiting_payment`; usar a ação de reconsulta (consulta a API, idempotente) em vez de marcar como pago à mão.
3. Se o pagamento estiver aprovado e o estoque acabou, seguir RN-05-004 (revisão e reembolso).

## Runbook — Etiqueta do Melhor Envio não gerou
1. Conferir saldo da conta Melhor Envio e dados do pedido (CEP, peso, medidas, CPF).
2. Tentar de novo pelo painel (a ação é idempotente).
3. Persistindo, gerar manualmente no site do Melhor Envio e colar o código de rastreio no pedido.

## Runbook — Site fora do ar
1. UptimeRobot alerta → abrir o Coolify (via túnel) e ver logs do container.
2. Conferir banco (container no ar, disco cheio?), memória da VPS, status da Cloudflare.
3. Reverter para o deploy anterior no Coolify se o problema começou após um deploy.
4. Registrar o ocorrido num CHG.
