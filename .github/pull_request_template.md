<!--
Título do PR = mensagem em Conventional Commits citando os IDs:
  feat(checkout): frete por CEP no checkout [MOD-04, RN-04-002, TO-03]
Branch curta saindo da main: feat/<slug>, fix/<slug>, docs/<slug>.
Regras: docs/11-agentes/fluxos-de-trabalho.md (Definição de pronto).
Item que não se aplica: marque e escreva "não se aplica" com o motivo.
-->

## O que muda e por quê

## IDs cobertos

- Módulos / telas (MOD, LOJ, ADM):
- Regras de negócio (RN):
- Testes obrigatórios (TO):
- Segurança (SEG) / decisões (AT, DC):

## Testes executados

- [ ] Teste escrito antes da implementação e visto falhando
- [ ] `describe` com o ID coberto (RN, TO)
- [ ] Nenhum teste apagado, desativado ou afrouxado
- [ ] Lint, typecheck, testes e build verdes; cobertura não caiu
- [ ] Telas conferidas em 390, 820 e 1280 px (se houver tela)

```text
cole aqui o resumo da execução
```

## Segurança e LGPD

- [ ] Autorização conferida no servidor (admin com 2FA; cliente dona do recurso), com teste permitido e negado
- [ ] Dinheiro em centavos e recalculado no servidor (se houver)
- [ ] Nenhum dado pessoal novo sem atualizar `docs/06-seguranca/lgpd.md`; nenhum dado pessoal em log
- [ ] Nenhum segredo, `.env`, dump ou dado pessoal real no PR
- [ ] `security-review` feito se toca autorização, pagamentos, webhooks, uploads ou dados pessoais

## Documentação (matriz do CLAUDE.md §7)

- [ ] CHG criado em `docs/changelog/README.md` → CHG-AAAAMMDD-nn
- [ ] Docs afetados atualizados (liste):
- [ ] Decisão nova: ADR + linha no `registro-de-decisoes.md`

## Skills utilizadas
