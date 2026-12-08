# Perfis de usuário

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)).

| ID | Perfil | Como entra | Pode | Não pode |
|---|---|---|---|---|
| USR-01 | Visitante | Sem login | Ver loja, buscar, calcular frete, montar carrinho, **comprar como convidada** | Ver pedidos (exceto pelo link seguro do e-mail), favoritar, avaliar |
| USR-02 | Cliente | E-mail e senha ou link mágico (Better Auth) | Tudo do visitante + meus pedidos, rastreio, favoritos, avise-me, avaliar véu comprado, meus dados (ver, corrigir, baixar, excluir) | Ver dados ou pedidos de outra cliente; acessar `/admin` |
| USR-03 | Dona (admin) | E-mail e senha **+ 2FA obrigatório** | Tudo do painel: véus, estoque, pedidos, etiquetas, cancelamento e reembolso, avaliações, clientes, pedidos LGPD | Ver dados de cartão (não existem no sistema) |

## Regras

- O papel fica na tabela `users` (`role`: `customer` | `admin`). **Não existe tela para virar admin**: o primeiro admin é criado por script/runbook ([`runbooks.md`](../09-operacao/runbooks.md#runbook--criar-a-conta-admin)).
- Admin sem 2FA ativo é tratado como não autenticado em `/admin` (TO-06).
- Toda autorização é conferida **no servidor** a cada requisição; o menu escondido não protege nada.
- Pedido de convidada: acesso só pelo link com token assinado enviado por e-mail (expira e não revela outros pedidos).
