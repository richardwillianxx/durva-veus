# AGENTS.md — Durva Véus

Este repositório usa um único manual para todos os agentes de IA (Claude Code, Codex, Cursor, Copilot e outros):

**Leia [`.claude/CLAUDE.md`](.claude/CLAUDE.md) inteiro antes da primeira tarefa.**

Resumo do que mais importa:

- Fluxo obrigatório: entender → planejar → skill → teste primeiro → implementar → verificar → documentar → registrar (CHG) → passar (SES).
- Dinheiro em centavos; preço, frete e total sempre recalculados no servidor.
- Pedido só vira pago por webhook do Mercado Pago com assinatura validada.
- Admin sempre com 2FA, conferido no servidor.
- LGPD: coleta mínima, consentimento desmarcado por padrão, nada de dado sensível.
- Skills do projeto em `.agents/skills/` (registro em [`docs/11-agentes/skills.md`](docs/11-agentes/skills.md)).
- Documentação em [`docs/`](docs/README.md); toda mudança gera um CHG em [`docs/changelog/README.md`](docs/changelog/README.md).
