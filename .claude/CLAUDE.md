# CLAUDE.md — Durva Véus

> Manual de operação de qualquer agente (Claude Code ou outro) neste repositório.
> Leia este arquivo inteiro antes da primeira tarefa da sessão. Regras marcadas com **[OBRIGATÓRIO]** não têm exceção.

---

## 1. O projeto em 30 segundos

Loja online própria da **Durva Véus**, que vende véus (missa, noivas, primeira comunhão, infantil) para **todo o Brasil** (sem venda internacional). A dona já vende presencialmente; o site é um novo canal.

- **Uma aplicação Next.js full-stack** (App Router + TypeScript): loja, painel da dona (`/admin`) e API (Route Handlers e Server Actions) no mesmo projeto. **Sem Medusa e sem plataforma pronta** ([AT-01](../docs/02-arquitetura/adr/AT-01-nextjs-full-stack-sem-plataforma.md)).
- **PostgreSQL 18** com **Drizzle ORM** e migrations versionadas ([AT-03](../docs/02-arquitetura/adr/AT-03-postgresql-e-drizzle.md)).
- **Login**: Better Auth, com 2FA obrigatório para o admin ([AT-04](../docs/02-arquitetura/adr/AT-04-better-auth-e-2fa.md)).
- **Pagamento**: Mercado Pago (Pix e cartão de qualquer bandeira) ([AT-05](../docs/02-arquitetura/adr/AT-05-mercado-pago.md)). **Frete**: API do Melhor Envio + retirada em mãos ([AT-06](../docs/02-arquitetura/adr/AT-06-melhor-envio-e-retirada.md)).
- **Hospedagem**: VPS Hostinger KVM 2 (São Paulo) + Coolify (Docker) + Cloudflare na frente; fotos e backups no Cloudflare R2 ([AT-02](../docs/02-arquitetura/adr/AT-02-vps-hostinger-coolify-cloudflare.md), [AT-07](../docs/02-arquitetura/adr/AT-07-cloudflare-r2.md)).
- **E-mails**: Resend. **Aviso de venda no celular da dona**: bot do Telegram ([AT-08](../docs/02-arquitetura/adr/AT-08-resend-e-telegram.md)).
- **Identidade visual**: marca Minimalista (DC-10) com visual moderno em fundo branco (DC-13): Cormorant nos títulos, Jost no texto, sálvia como acento — [`docs/10-design/design-system.md`](../docs/10-design/design-system.md).
- **Equipe**: 1 dev (Richard) + agentes de IA. A cliente é a dona da Durva Véus.

| Fase | Conteúdo | Status |
|---|---|---|
| Planejamento e design | Escopo, stack, segurança, LGPD, 20 telas em celular/tablet/notebook | Concluído em 08/12/2026 |
| Lançamento (MVP) | MOD-01..09 | Em desenvolvimento |
| Depois do lançamento | Nota fiscal automática (Bling), e-mail de carrinho abandonado | Planejado |

Contexto: [`docs/00-contexto/visao-geral.md`](../docs/00-contexto/visao-geral.md) · Stack: [`docs/02-arquitetura/stack.md`](../docs/02-arquitetura/stack.md) · Decisões: [`docs/02-arquitetura/registro-de-decisoes.md`](../docs/02-arquitetura/registro-de-decisoes.md)

---

## 2. Onde está cada coisa

| Preciso de... | Vá para |
|---|---|
| Índice geral da documentação | [`docs/README.md`](../docs/README.md) |
| Visão geral, escopo e marcos | `docs/00-contexto/` |
| **Pendências abertas (PD-xx) e divergências (DV-xx)** | [`docs/00-contexto/pendencias.md`](../docs/00-contexto/pendencias.md) |
| Perfis, módulos (MOD-xx), regras de negócio (RN), telas (LOJ-xx, ADM-xx) | `docs/01-requisitos/` |
| **Todas as decisões (AT-xx e decisões da cliente)** | [`docs/02-arquitetura/registro-de-decisoes.md`](../docs/02-arquitetura/registro-de-decisoes.md) |
| Modelo de dados, estados, migrations | `docs/03-dados/` |
| Rotas, Server Actions, webhooks, erros | [`docs/04-api/api.md`](../docs/04-api/api.md) |
| Integrações (Mercado Pago, Melhor Envio, Resend, Telegram, R2, Turnstile, Google) | [`docs/05-integracoes/integracoes.md`](../docs/05-integracoes/integracoes.md) |
| **Segurança (checklist obrigatório)** | [`docs/06-seguranca/seguranca.md`](../docs/06-seguranca/seguranca.md) |
| **LGPD, CDC e Decreto do E-commerce** | [`docs/06-seguranca/lgpd.md`](../docs/06-seguranca/lgpd.md) |
| Testes obrigatórios (TO-xx) e estratégia | [`docs/07-qualidade-testes/testes-obrigatorios.md`](../docs/07-qualidade-testes/testes-obrigatorios.md) |
| VPS, Coolify, Cloudflare, variáveis, backups | `docs/08-infra-deploy/` |
| Runbooks (backup, incidente, chaves) | [`docs/09-operacao/runbooks.md`](../docs/09-operacao/runbooks.md) |
| Design system e telas desenhadas | [`docs/10-design/design-system.md`](../docs/10-design/design-system.md) |
| Skills e fluxos de agente (definição de pronto) | [`docs/11-agentes/skills.md`](../docs/11-agentes/skills.md) · [`docs/11-agentes/fluxos-de-trabalho.md`](../docs/11-agentes/fluxos-de-trabalho.md) |
| Decisões da cliente | [`docs/12-comunicacao/decisoes-do-cliente.md`](../docs/12-comunicacao/decisoes-do-cliente.md) |
| Passagem de sessão | `docs/13-sessoes/` |
| Histórico de mudanças (CHG) | [`docs/changelog/README.md`](../docs/changelog/README.md) |
| Modelos de documentos | [`docs/templates/README.md`](../docs/templates/README.md) |

### 2.1 Estrutura do repositório

```
src/
  app/
    (loja)/            loja: página inicial, véus, coleções, busca, véu, carrinho, checkout, pedido/[id], conta, entrar, institucionais, políticas
    admin/             entrar, 2fa (ativação) e (painel)/ — resumo, pedidos, véus, avaliações, clientes, auditoria (exige 2FA)
    api/               auth, health, webhooks/mercado-pago, uploads/assinar, conta/exportar, merchant-feed, cron/expirar-pix
    sitemap.ts robots.ts
  server/
    db/                cliente (pool) e schema Drizzle (auth, catalog, orders, account)
    modules/           catalogo, pedidos (preço, checkout, estados, webhook, Pix, acesso, arrependimento), frete,
                       contas (LGPD, endereços), avaliacoes, notificacoes, admin (pedidos, etiqueta, véus, auditoria)
    integrations/      mercado-pago, email (Resend), telegram, r2, turnstile
    auth/              Better Auth (index), regras puras (policy) e guardas (guards)
    lib/               limite de requisições, IP, hash/tokens
  components/          ui/ (base), brand/ (logo), home/ (página inicial e vídeos), loja/ (inclui o carrinho lateral), auth/, admin/
  content/             textos das políticas e vídeos da página inicial (landing-media.ts)
  lib/                 dinheiro, validação, carrinho, cookies, cabeçalhos de segurança, Sentry
  instrumentation*.ts  Sentry e migrations ao subir
drizzle/               migrations SQL versionadas (geradas + personalizadas)
scripts/               migrate, seed (só dev), create-admin
tests/
  unit/  integration/ (PostgreSQL real)  e2e/ (Playwright + axe)
Dockerfile, compose.yaml (PostgreSQL 18 local), .github/workflows/ci.yml
```

---

## 3. Fluxo obrigatório de toda tarefa **[OBRIGATÓRIO]**

```
1. ENTENDER   → ler docs relevantes (MOD, RN, tela, AT, integração, segurança, LGPD)
2. PLANEJAR   → listar arquivos afetados, dados pessoais envolvidos, testes afetados, docs afetados
3. SKILL?     → consultar a seção 5 — existe skill para esta tarefa? carregá-la
4. TESTAR 1º  → escrever/ajustar o teste que descreve o comportamento (falhando)
5. IMPLEMENTAR→ menor mudança que faz o teste passar
6. VERIFICAR  → rodar testes + lint + typecheck + build (seção 6.5)
7. DOCUMENTAR → atualizar docs conforme a Matriz de Atualização (seção 7)
8. REGISTRAR  → nova seção CHG em docs/changelog/README.md + commit Conventional Commits
9. PASSAR     → se a sessão terminar com trabalho aberto, escrever handoff em docs/13-sessoes/
```

Uma tarefa **só está pronta** quando cumpre a [Definição de Pronto](../docs/11-agentes/fluxos-de-trabalho.md#definição-de-pronto).

Pare e pergunte ao humano (não decida sozinho) quando:
- a tarefa contradiz uma decisão aprovada (AT-xx, decisões da cliente) ou a stack oficial;
- a mudança exige decisão nova (tecnologia, dependência fora da stack, tabela não prevista, novo dado pessoal);
- envolve dinheiro, preço, frete, desconto, estorno ou dados pessoais e a regra não está documentada;
- a decisão depende de uma pendência aberta (PD-xx em [`pendencias.md`](../docs/00-contexto/pendencias.md));
- há divergência entre documentos (registre como DV em `pendencias.md` e pergunte).

---

## 4. Princípios não negociáveis

### 4.1 Dados e dinheiro
1. **Dinheiro em centavos**: valores persistidos como inteiro em centavos (`integer`/`bigint`, sufixo `_cents`). No TypeScript, `number` inteiro de centavos; nunca somar valores em reais com ponto flutuante. Moeda BRL. Arredondamento explícito e documentado em toda divisão (parcelas, descontos percentuais).
2. **Preço, frete e total são sempre calculados no servidor.** Nada que vem do navegador (preço, total, frete, desconto) é aceito sem recalcular.
3. **Pedido é snapshot**: o pedido guarda nome do véu, variação, preço unitário, frete escolhido, endereço e mensagem de presente do momento da compra. Histórico nunca lê o catálogo atual.
4. **Estados independentes**: pedido, pagamento e envio têm estados próprios ([`estados.md`](../docs/03-dados/estados.md)). Evento externo (webhook) não pode regredir estado.
5. **Estoque**: baixa atômica na confirmação do pagamento (`UPDATE ... SET stock = stock - n WHERE stock >= n`); nunca ler-calcular-gravar. A dona também baixa estoque manualmente pelas vendas presenciais (não há tela de venda presencial no MVP; ver decisão 6 da cliente).
6. **Numeração do pedido**: sequência do PostgreSQL (`order_number` via `SEQUENCE`/`IDENTITY`); proibido `MAX()+1`. O número exibido não serve para autorização: rotas usam o UUID e conferem o dono.
7. **Identificadores**: chaves primárias UUID (v7 gerado na aplicação). IDs externos (Mercado Pago, Melhor Envio) em colunas próprias, nunca como PK.
8. **Nomes**: banco e código em inglês, `snake_case` no banco, tabelas no plural, datas `_at` (`timestamptz`), booleanos `is_*`. Interface e mensagens em português do Brasil.
9. **Migrations**: toda mudança estrutural tem migration Drizzle versionada (`drizzle-kit generate`); **nunca editar migration já aplicada em produção**; mudança incompatível em duas etapas (expand-and-contract). Proibido `drizzle-kit push` em produção.
10. **Exclusão**: pedidos e pagamentos nunca são apagados (obrigação fiscal e CDC). Conta da cliente excluída = dados pessoais anonimizados sem quebrar o histórico ([`lgpd.md`](../docs/06-seguranca/lgpd.md)).
11. **Concorrência e idempotência**: criação de pedido, processamento de webhook e geração de etiqueta são idempotentes (chave única por evento/pedido). Nunca manter transação de banco aberta esperando API externa.

### 4.2 Segurança **[OBRIGATÓRIO]** (detalhe em [`seguranca.md`](../docs/06-seguranca/seguranca.md))
12. **Dados de cartão nunca passam pelo nosso servidor**: o cartão é tokenizado pelo Mercado Pago no navegador (Bricks/Checkout Pro). Nunca armazenar número de cartão ou CVV.
13. **Pedido só vira "pago" pelo webhook** do Mercado Pago com **assinatura validada** e confirmação consultando a API do Mercado Pago; nunca pela tela de retorno.
14. **Default deny**: toda rota do `/admin` e toda Server Action administrativa confere sessão + papel `admin` + 2FA **no servidor** (middleware não basta). Rotas da cliente conferem que o recurso pertence a ela.
15. **Toda entrada é validada com Zod** no servidor (formulários, Server Actions, Route Handlers, webhooks). Consultas só pelo Drizzle (sem SQL montado com concatenação).
16. **Segredos** só em variáveis de ambiente no Coolify; nunca no Git, em logs ou no bundle do cliente (nada sensível com prefixo `NEXT_PUBLIC_`).
17. **Logs sem dados pessoais**: nada de CPF, e-mail completo, telefone, endereço, token ou senha em log ou no Sentry.
18. **Cabeçalhos de segurança** (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy), limite de requisições em login, checkout e APIs, e Turnstile em formulários públicos.
19. **Frontend esconde, servidor protege**: ocultar botão nunca é mecanismo de segurança.
20. **Não adicionar dependência** fora da stack oficial sem ADR.

### 4.3 LGPD e consumidor **[OBRIGATÓRIO]** (detalhe em [`lgpd.md`](../docs/06-seguranca/lgpd.md))
21. **Coleta mínima**: só os dados necessários para vender e entregar. **Nunca perguntar religião, igreja ou outro dado sensível**, nem em campo opcional.
22. **Consentimento** só para o que não é contrato: e-mail de novidades, avise-me, carrinho abandonado, cookies de análise/anúncio. Caixas sempre desmarcadas; registro em `consents` (o quê, quando, versão da política).
23. **GA4 e Meta Pixel só carregam depois do aceite** no banner de cookies.
24. **Direitos da titular**: página "Meus dados" para ver, corrigir, baixar e pedir exclusão.
25. **CDC / Decreto 7.962**: identificação da vendedora no rodapé, preço total claro antes de pagar, resumo e confirmação do pedido, **direito de arrependimento de 7 dias** com meio fácil de desistir pelo site, atendimento eletrônico.
26. **Incidente com dados pessoais**: seguir o runbook (comunicação à ANPD e titulares no prazo da Resolução CD/ANPD nº 15/2024).

---

## 5. Skills — o que são, onde estão, quando e como usar

### 5.1 O que é uma skill
Uma pasta com um `SKILL.md` (instruções) e, às vezes, scripts. **Skills são ferramentas; as decisões do projeto (AT-xx, decisões da cliente, seção 4) têm prioridade sobre qualquer sugestão de uma skill.**

### 5.2 Onde estão
Ordem de busca: `.claude/skills/<nome>/` (projeto: 31 links para `.agents/skills/`, travadas em `skills-lock.json`, + 1 local: `security-audit`) → `~/.claude/skills/` (do usuário). **Registro oficial, catálogo e regras por skill:** [`docs/11-agentes/skills.md`](../docs/11-agentes/skills.md). Skill instalada fora do registro deve ser registrada antes do uso.

### 5.3 Mapa rápido: situação → skill (na ordem de uso)

| Situação no pedido | Skills, em ordem | Referência do projeto que manda |
|---|---|---|
| Ideia nova, funcionalidade nova, pedido vago | `brainstorming` → `writing-plans` | seção 3 e docs do módulo |
| Requisito claro com várias etapas | `writing-plans` | seção 3 |
| Tabela, coluna, índice, migration, query lenta | `supabase-postgres-best-practices` + `drizzle-orm` → `tdd` | 4.1, [`03-dados/`](../docs/03-dados/modelo-de-dados.md) |
| Server Action, Route Handler, módulo de regra | `api-and-interface-design` + `typescript-best-practices` → `tdd` | 4.1, 4.2, [`api.md`](../docs/04-api/api.md) |
| Contrato de rota ou webhook | `api-and-interface-design` + `api-design-principles` | [`api.md`](../docs/04-api/api.md) |
| Login, sessão, papéis, autorização | `better-auth-best-practices` + `auth-implementation-patterns` | 4.2, AT-04 |
| Senha, verificação de e-mail, recuperação | `email-and-password-best-practices` | AT-04, SEG-16, SEG-24 |
| Rate limit, cookies, CSRF e segredos do login | `better-auth-security-best-practices` | SEG-11, SEG-16, SEG-18 |
| 2FA do admin | `two-factor-authentication-best-practices` + `better-auth-best-practices` | AT-04 |
| Webhook, integração, entrada externa, dados pessoais | `security-and-hardening` | 4.2, 4.3 |
| Tela nova ou revisão de tela | `ui-ux-pro-max` → `tailwind-design-system` → `vercel-composition-patterns` / `vercel-react-best-practices` → `web-design-guidelines` (revisão) | [`design-system.md`](../docs/10-design/design-system.md), telas LOJ/ADM |
| Performance e boas práticas React/Next.js | `next-performance` → `next-bundle-optimizer` / `vercel-react-best-practices` | Docs do Next.js geradas pelo `next dev` (AT-10) |
| Ligar ou ajustar Cache Components | `next-cache-components-adoption` | AT-10 |
| Tipos TypeScript complexos | `typescript-advanced-types` | — |
| Teste unitário/componente | `vitest` (com `tdd`) | 6.3 |
| Teste E2E, responsividade, acessibilidade (axe) | `playwright-best-practices` | 6.3, TO-19, TO-20 |
| Bug | `tdd` para o teste de regressão **antes** da correção | 6.1 item 3 |
| Revisão de código / PR | `security-review` + `clean-code` + `typescript-best-practices` | seções 4 e 9 |
| Auditoria de segurança completa (**só se pedida**) | `security-audit` | 4.2 |
| Decisão de arquitetura, ADR, doc desatualizada | `documentation-and-adrs` | seção 7 |
| Refatoração de arquitetura (só o humano chama) | `improve-codebase-architecture` | — |
| "Seja breve", "menos tokens", `/caveman` | `caveman` | 5.5 |
| Nenhuma skill cobre a tarefa | `find-skills` (sugere; **não instala** sozinho) | 5.6 |

### 5.4 Como usar
1. Classifique o pedido pelo mapa 5.3.
2. No máximo 2 ou 3 skills por etapa. Leia o `SKILL.md` inteiro antes de agir; `references/` só quando ele mandar.
3. Passe o contexto do projeto (stack, seção 4, IDs de telas, módulos e regras).
4. Conflito: decisões da cliente e seções 4 e 9 > documentos do projeto > skill mais específica > skill genérica.
5. Descarte o que contrariar a stack ou uma decisão (Medusa, Shopify, Prisma, TypeScript 7, drizzle 1.0-rc, deploy na Vercel, NextAuth/Auth.js, Supabase Auth, `auth.uid()`, Vercel como hospedagem de produção, outra biblioteca de UI além de shadcn/ui + Lucide).
6. Aplique pelo fluxo da seção 3 e registre as skills no CHG (`Skills utilizadas`).

### 5.5 Regras críticas por skill (detalhe em [`skills.md`](../docs/11-agentes/skills.md))
- `supabase-postgres-best-practices`: **obrigatória** antes de mudar o banco; ignore o que é específico do Supabase (`auth.uid()`, RLS do Supabase, roles `anon`/`authenticated`). Aqui o banco é PostgreSQL puro com Drizzle.
- Testes de banco com **PostgreSQL 18 real** (Testcontainers ou o Postgres do `compose.yaml`) e todas as migrations; nada de SQLite ou banco em memória.
- `caveman`: só quando o humano pedir, e só nas respostas do chat; arquivos sempre em português completo.
- `find-skills`: só sugere; instalar exige aprovação humana (5.6).
- `security-audit`: só quando pedida.
- `brainstorming` e `writing-plans`: spec em `docs/11-agentes/specs/AAAA-MM-DD-<tema>-design.md`, plano em `docs/11-agentes/planos/AAAA-MM-DD-<feature>.md`.

### 5.6 Instalar ou remover skills
1. Verifique as auditorias de segurança da skill (skills.sh) e leia os scripts dela.
2. Instale no projeto (versionado) com aprovação do humano.
3. Atualize `docs/11-agentes/skills.md` e o mapa 5.3 deste arquivo.
4. Crie um CHG do tipo `chore(agentes)`.

Skills avaliadas e não instaladas: ver [`skills.md` §4](../docs/11-agentes/skills.md#4-skills-recomendadas-ainda-não-instaladas).

---

## 6. Testes **[OBRIGATÓRIO]**

### 6.1 Regras
1. **Toda mudança de comportamento tem teste.** Código novo sem teste não é mergeado.
2. **Teste primeiro**: escreva ou ajuste o teste antes da implementação.
3. **Bug corrigido = teste de regressão** que falhava antes da correção.
4. **Mudou o comportamento? Atualize os testes** que o descrevem, no mesmo commit, e explique no CHG.
5. **Proibido** apagar, desativar (`.skip`, `.only` esquecido, `xit`), afrouxar asserções ou baixar limites de cobertura para "fazer passar".
6. Testes rodam localmente **antes** de declarar a tarefa pronta. Cole o resumo da execução no CHG.
7. Nome do teste: `deve <comportamento> quando <condição>`; o `describe` cita o ID coberto: `describe('RN-02-003 …')`, `describe('TO-04 …')`.

### 6.2 Testes obrigatórios antes do lançamento
Os cenários **TO-01..TO-20** de [`testes-obrigatorios.md`](../docs/07-qualidade-testes/testes-obrigatorios.md) são **critério de publicação**: preço recalculado no servidor, webhook com assinatura inválida rejeitado, webhook duplicado sem efeito duplo, estoque sem venda negativa em concorrência, admin sem 2FA negado, cliente não vê pedido de outra, cookies de análise só após aceite, exclusão de conta anonimiza, entre outros.

### 6.3 Que teste cada mudança exige

| Mudança | Testes mínimos |
|---|---|
| Regra de domínio (cálculo, estado, validação) | Unitário (Vitest) com casos de borda |
| Cálculo de dinheiro (preço, frete, parcelas, presente, total) | Unitário com centavos, zero, limites e soma dos itens = total |
| Transição de estado | Unitário com transições válidas **e** inválidas; evento fora de ordem |
| Query, schema, migration | Integração com PostgreSQL 18 real e todas as migrations |
| Rota/Action do admin | Integração: admin com 2FA passa; sem sessão, cliente e admin sem 2FA são negados |
| Rota/Action da cliente | Integração: dona do recurso passa; outra cliente é negada |
| Webhook | Assinatura válida/inválida, replay, duplicidade, evento fora de ordem |
| Integração externa | Simulação (MSW): sucesso, timeout, 4xx, 5xx, retry |
| Dados pessoais / consentimento | Coleta mínima, consentimento registrado, exclusão anonimiza |
| Componente React | Vitest + Testing Library (renderização, interação, erro, carregamento) |
| Formulário | Validação Zod + interação (React Hook Form) |
| Jornada crítica (compra Pix, compra cartão, gerar etiqueta, cancelamento/reembolso) | E2E Playwright, em celular e desktop |
| Tela | Acessibilidade básica (axe) e layout em 390, 820 e 1280 px |

### 6.4 Metas de cobertura
- Regras de domínio (`src/server/modules`): ≥ 80% de linhas · pagamentos, pedidos e autorização: ≥ 90%.
- Componentes: ≥ 70%. A cobertura nunca cai em relação à `main`.

### 6.5 Comandos
```bash
corepack enable && pnpm install
cp .env.example .env.local           # preencha; nunca faça commit
docker compose up -d --wait          # PostgreSQL 18 local
pnpm db:migrate && pnpm db:seed      # migrations + véus de exemplo (seed só fora de produção)
pnpm dev                             # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm format:check
pnpm test                            # unit + componentes + integração (exige DATABASE_URL_TEST, banco é recriado)
pnpm test:coverage
pnpm build
pnpm test:e2e                        # Playwright (sobe `pnpm start`; ou E2E_BASE_URL=...); PW_CHROMIUM_PATH se o navegador já estiver instalado
pnpm db:generate --name <nome>       # nova migration a partir do schema (nunca `drizzle-kit push` em produção)
ADMIN_EMAIL=... ADMIN_NAME=... ADMIN_PASSWORD=... pnpm admin:create
```
Os testes de integração apagam e recriam o schema do banco de `DATABASE_URL_TEST`: use um banco só de testes.

---

## 7. Matriz de atualização de documentação **[OBRIGATÓRIO]**

Toda mudança atualiza a documentação correspondente **no mesmo PR**:

| Se você mudou... | Atualize |
|---|---|
| Qualquer coisa | `docs/changelog/README.md` (nova seção CHG) |
| Regra de negócio | `docs/01-requisitos/regras-de-negocio.md` (RN) + teste com o ID |
| Comportamento de tela | `docs/01-requisitos/telas.md` (e o canvas de design, se mudar o visual) |
| Decisão técnica relevante | Novo ADR em `docs/02-arquitetura/adr/` + linha no `registro-de-decisoes.md` |
| Decisão da cliente | Nova seção em `docs/12-comunicacao/decisoes-do-cliente.md` |
| Tabela, coluna, índice | `docs/03-dados/modelo-de-dados.md` + migration |
| Máquina de estados | `docs/03-dados/estados.md` |
| Rota, Server Action, webhook | `docs/04-api/api.md` |
| Integração externa | Seção do serviço em `docs/05-integracoes/integracoes.md` |
| Controle de segurança | `docs/06-seguranca/seguranca.md` |
| Dado pessoal novo, consentimento ou retenção | `docs/06-seguranca/lgpd.md` |
| Status de um TO | `docs/07-qualidade-testes/testes-obrigatorios.md` |
| Infra / variáveis / segredos | `docs/08-infra-deploy/README.md` |
| Procedimento operacional | `docs/09-operacao/runbooks.md` |
| Tokens/componentes visuais | `docs/10-design/design-system.md` |
| Skill instalada/removida | `docs/11-agentes/skills.md` + seção 5 deste arquivo |
| Pendência resolvida ou divergência encontrada | `docs/00-contexto/pendencias.md` |

---

## 8. Convenções

- **IDs do projeto** (não invente prefixos novos):

| Prefixo | Significado | Onde está |
|---|---|---|
| AT-xx | Decisão arquitetural | `02-arquitetura/adr/` + `registro-de-decisoes.md` |
| DC-xx | Decisão da cliente | `12-comunicacao/decisoes-do-cliente.md` |
| MOD-xx | Módulo funcional | `01-requisitos/modulos.md` |
| RN-<mód>-xxx | Regra de negócio (`RN-02-003` = módulo 02, regra 3) | `01-requisitos/regras-de-negocio.md` |
| LOJ-xx · ADM-xx | Telas da loja · do painel | `01-requisitos/telas.md` |
| USR-xx | Perfil de usuário | `01-requisitos/perfis-de-usuario.md` |
| TO-xx | Teste obrigatório antes do lançamento | `07-qualidade-testes/testes-obrigatorios.md` |
| SEG-xx | Controle de segurança | `06-seguranca/seguranca.md` |
| PD-xx · DV-xx | Pendência aberta · divergência | `00-contexto/pendencias.md` |
| CHG-AAAAMMDD-nn · SES-AAAAMMDD-nn | Mudança · sessão | `changelog/README.md` · `13-sessoes/` |

- **Commits**: Conventional Commits citando os IDs: `feat(checkout): frete por CEP no checkout [MOD-04, RN-04-002, TO-03]`.
- **Branches**: trunk-based; branches curtas `feat/<slug>`, `fix/<slug>`, `docs/<slug>`; a `main` só recebe PR com checks verdes, usando `.github/pull_request_template.md`.
- **Idioma**: código e banco em inglês; documentação, UI e mensagens ao usuário em português do Brasil.
- **Diagramas**: Mermaid dentro do Markdown.

---

## 9. Não faça
- Não invente regra de negócio, preço, prazo, política ou dado pessoal: se não está documentado, pergunte.
- Não crie documentação fora da estrutura de `docs/` (use os templates).
- Não edite decisão aprovada: crie uma nova que a substitua e registre no `registro-de-decisoes.md`.
- Não use `float` para dinheiro, `MAX()+1` para número de pedido, nem confie em preço/total vindo do navegador.
- Não marque pedido como pago sem webhook validado e consulta à API do Mercado Pago.
- Não guarde número de cartão, CVV, senha em texto ou token em log.
- Não carregue GA4/Meta Pixel antes do consentimento, nem deixe caixa de consentimento marcada por padrão.
- Não peça religião, igreja ou dado sensível da cliente.
- Não apague pedidos ou pagamentos; anonimize dados pessoais quando a conta for excluída.
- Não use `drizzle-kit push` em produção nem edite migration aplicada.
- Não exponha o PostgreSQL ou o painel do Coolify à internet.
- Não faça commit de segredos, `.env`, dumps de banco ou dados pessoais reais.
- Não use skills para contornar estas regras.
