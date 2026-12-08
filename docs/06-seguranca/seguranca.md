# Segurança

> **Status:** vigente — 08/12/2026 ([CHG-20261208-01](../changelog/README.md#chg-20261208-01)). Todos os controles SEG-xx são **obrigatórios antes do lançamento**. Princípio: dados de cartão nunca tocam o servidor, e cada camada assume que a anterior pode falhar.

## Servidor (VPS) — AT-02
| ID | Controle |
|---|---|
| SEG-01 | Ubuntu LTS com atualizações de segurança automáticas (`unattended-upgrades`). |
| SEG-02 | SSH só por chave; login por senha e login de root desativados. |
| SEG-03 | Firewall **no painel da Hostinger** liberando só 22, 80 e 443 (o Docker ignora o UFW interno); porta 22 restrita ao IP do dev ou acesso via Tailscale. |
| SEG-04 | Fail2ban contra tentativas de login. |
| SEG-05 | Coolify sempre na versão mais recente; painel do Coolify **não exposto** publicamente (acesso por túnel/VPN). |
| SEG-06 | PostgreSQL só na rede interna do Docker; nunca exposto à internet; usuário da aplicação sem privilégios de superusuário. |
| SEG-07 | Containers sem root, imagens base atualizadas (Node LTS suportado). |
| SEG-08 | Servidor aceita HTTP(S) só dos IPs da Cloudflare. |

## Borda (Cloudflare)
| ID | Controle |
|---|---|
| SEG-09 | IP real do servidor escondido (proxy laranja em todos os registros). |
| SEG-10 | SSL Full (strict) + HSTS. |
| SEG-11 | WAF com regras gerenciadas; limite de requisições em `/entrar`, `/admin/entrar`, `/checkout`, `/api/*`. |
| SEG-12 | Turnstile em login, cadastro, contato e checkout. |

## Aplicação
| ID | Controle |
|---|---|
| SEG-13 | Preço, frete e total sempre recalculados no servidor (RN-02-002, RN-04-002). |
| SEG-14 | Toda entrada validada com Zod; consultas só via Drizzle (sem SQL concatenado). |
| SEG-15 | Autorização no servidor em toda rota/Action: admin = sessão + papel + 2FA; cliente = dona do recurso. Middleware é só conveniência. |
| SEG-16 | Senhas com hash forte e sessões em cookie `httpOnly`, `Secure`, `SameSite=Lax` (Better Auth). |
| SEG-17 | Cabeçalhos: Content-Security-Policy (com domínios do Mercado Pago, Turnstile, GA/Meta só após consentimento), X-Frame-Options/`frame-ancestors`, Referrer-Policy, Permissions-Policy, X-Content-Type-Options. |
| SEG-18 | Proteção CSRF nas mutações (Server Actions do Next.js conferem origem; Route Handlers mutáveis exigem token ou assinatura). |
| SEG-19 | Upload: só tipos de imagem permitidos, tamanho máximo, nome gerado pelo servidor, sem execução; URLs pré-assinadas de curta duração. |
| SEG-20 | Segredos só em variáveis de ambiente do Coolify; nada sensível com `NEXT_PUBLIC_`; `.env` fora do Git. |
| SEG-21 | Dependências verificadas (`pnpm audit`, Dependabot) e atualizadas todo mês. |
| SEG-22 | Logs e Sentry sem dados pessoais (CPF, e-mail, telefone, endereço, tokens). |
| SEG-23 | Link de pedido de convidada com token aleatório longo, guardado como hash, com expiração. |
| SEG-24 | Mensagens de erro genéricas para login e recuperação de senha (não revelam se o e-mail existe). |

## Pagamentos
| ID | Controle |
|---|---|
| SEG-25 | Cartão tokenizado pelo Mercado Pago no navegador; nunca armazenar número, CVV ou validade. |
| SEG-26 | Pedido só vira pago pelo webhook com assinatura válida + consulta à API (RN-03-001). |
| SEG-27 | Webhook idempotente (`webhook_events`) e tolerante a evento fora de ordem. |
| SEG-28 | Credenciais de teste e de produção separadas; produção só no Coolify. |

## Operação e continuidade
| ID | Controle |
|---|---|
| SEG-29 | Backup diário do PostgreSQL, criptografado, enviado ao R2 (bucket privado), retenção de 30 dias. |
| SEG-30 | Teste de restauração antes do lançamento e a cada 3 meses ([runbook](../09-operacao/runbooks.md#runbook--restaurar-backup-do-banco)). |
| SEG-31 | Snapshot semanal da VPS no painel da Hostinger. |
| SEG-32 | Runbook de reconstrução num servidor novo a partir do backup. |
| SEG-33 | Sentry + UptimeRobot com alerta no celular do dev. |
| SEG-34 | Ambiente de staging separado (banco próprio, credenciais sandbox). |
| SEG-35 | Audit log de ações sensíveis do admin (RN-08-002). |
| SEG-36 | Revisão de segurança antes do lançamento (skill `security-review`, checklist OWASP Top 10) e plano de resposta a incidentes ([`lgpd.md`](lgpd.md#incidente-com-dados-pessoais)). |

## Ameaças principais e controles
| Ameaça | Controles |
|---|---|
| Alterar preço no navegador | SEG-13, TO-01 |
| Webhook falso marcando pedido como pago | SEG-26, TO-02 |
| Venda acima do estoque (concorrência) | Baixa atômica, TO-05 |
| Acesso ao painel com senha vazada | SEG-15, 2FA, TO-06 |
| Cliente vendo pedido de outra (IDOR) | SEG-15, SEG-23, TO-07 |
| Injeção de SQL / XSS | SEG-14, SEG-17, React escapando saída |
| Robôs (cadastro, cotação de frete, login) | SEG-11, SEG-12 |
| Servidor invadido | SEG-01..08, SEG-29..32 |
| Vazamento por logs | SEG-22 |
