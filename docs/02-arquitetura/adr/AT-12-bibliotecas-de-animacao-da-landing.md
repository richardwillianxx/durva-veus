# AT-12 — Bibliotecas de animação da landing (GSAP, Lenis, Three.js)

| Campo | Valor |
|---|---|
| Status | Adiada (10/12/2026): o Richard quis ver primeiro a versão sem bibliotecas, que foi implementada. Volta a valer só se ele pedir mais. |
| Data | 2026-12-10 |
| Decisores | Richard (aprovação), Claude (proposta) |
| Substitui | — (complementa a AT-10) |
| Fontes | [Especificação da landing](../../11-agentes/specs/2026-12-10-landing-imersiva-design.md), CLAUDE.md §4.2 item 20 |

## Contexto
A landing "O véu que se revela" precisa de animações ligadas à rolagem, seções fixas, rolagem suave e um véu de tecido em WebGL. A stack da AT-10 não tem nada para isso, e a regra do projeto exige ADR para qualquer dependência nova.

## Decisão
Adicionar, **só na landing** (`/`), com versão exata no `package.json`:

| Pacote | Versão | Licença | Para quê | Como carrega |
|---|---|---|---|---|
| `gsap` (com `ScrollTrigger`) | 3.15.1 | Licença padrão "no charge" da GSAP (não é MIT; ver Consequências) | Linha do tempo das cenas, seções fixas, troca de frases | Junto com a landing |
| `lenis` | 1.3.30 | MIT | Rolagem suave sincronizada com o ScrollTrigger | Junto com a landing; desligada no modo estático |
| `three` | 0.187.0 | MIT | Véu de tecido em WebGL (cena 1) | `import()` dinâmico depois do primeiro desenho, só no modo completo |

Sem React Three Fiber: uma cena só, com uma malha e um shader, fica menor e mais simples em Three.js puro.

As sequências de quadros (cenas 2 e 3) usam `<canvas>` com código próprio, sem biblioteca.

## Alternativas consideradas
### Só CSS (`animation-timeline: view()`) e código próprio
- Zero dependência e muito leve.
- Ainda não funciona em todos os navegadores (Safari e Firefox), e seções fixas com várias etapas ficam frágeis. Continua sendo usado nos detalhes simples (aparecer ao rolar).
### Motion (ex-Framer Motion)
- Boa para animação de componentes React, mas mais fraca para cenas longas presas à rolagem.
### React Three Fiber + drei
- Mais cômodo para cenas 3D grandes; aqui seria peso extra para uma malha só.

## Consequências
- O JS da landing cresce (meta da especificação: ≤ 120 KB gzip antes da interação, sem contar o Three.js, que vem depois).
- **GSAP não é MIT.** A licença padrão é gratuita e permite uso comercial, mas tem restrições próprias. Antes de aprovar, o Richard confere os termos em gsap.com/standard-license. Se não servirem, a alternativa é só CSS com código próprio, com menos efeitos.
- A CSP (SEG-17) não muda: as bibliotecas vêm do próprio bundle, e o WebGL não precisa de domínio externo.
- As outras páginas não carregam essas bibliotecas; o teste de tamanho do bundle confere isso.

## Verificação
- `tests/unit/landing-bundle.test.ts`: as rotas da loja não incluem `gsap`, `lenis` nem `three`.
- E2E: modo estático sem nenhuma dessas bibliotecas carregada; Lighthouse dentro das metas da especificação.
