# AT-09 — Repositório único, pnpm, trunk-based e CI no GitHub Actions

| Campo | Valor |
|---|---|
| Status | Aceita |
| Data | 2026-12-08 |
| Decisores | Richard (dev) e a dona da Durva Véus |
| Substitui | — |
| Fontes | — ([`decisoes-do-cliente.md`](../../12-comunicacao/decisoes-do-cliente.md)) |

## Contexto
Projeto de um dev com agentes de IA precisa de fluxo simples, rastreável e com verificação automática.

## Decisão
Um repositório (`durva-veus`) com pnpm; trunk-based com branches curtas (`feat/`, `fix/`, `docs/`); Conventional Commits citando IDs; PR com template e checks verdes (lint, typecheck, testes, build) no GitHub Actions; `main` protegida; Coolify faz deploy a partir da `main`.

## Alternativas consideradas
### Monorepo com vários apps
- Desnecessário para uma aplicação. Descartada.

## Consequências
- Workflow de CI criado junto com o esqueleto do código (M1).

## Verificação
- PR de exemplo passando no CI.
