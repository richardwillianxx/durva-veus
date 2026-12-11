# Landing page imersiva — plano de implementação

> **Substituído em 11/12/2026:** a página inicial passou ao visual moderno em fundo branco (DC-13, CHG-20261211-02), com vídeos do Flow no lugar do véu em WebGL.

> **Atualização 10/12/2026:** executado na versão sem bibliotecas e só com o véu (ver a [especificação](../specs/2026-12-10-landing-imersiva-design.md)). As tarefas de GSAP, Lenis, Three.js e sequência de quadros ficaram de fora; no lugar delas: `src/lib/landing/` (modos e poses do véu, com testes), `src/components/landing/veil/` (WebGL puro e palco com volta ao véu estático), cenas em `src/components/landing/scenes/`, `src/app/(landing)/` e `tests/e2e/landing.spec.ts`. Branch `feat/landing-imersiva`.

> **Para agentes:** executar tarefa por tarefa, na ordem, marcando os `- [ ]`. Cada tarefa termina com testes verdes e um commit (Conventional Commits com os IDs).

**Objetivo:** trocar a página inicial (`/`) pela landing "O véu que se revela", com 6 cenas animadas e versão estática completa.

**Arquitetura:**
- A landing ganha um grupo de rotas próprio, `src/app/(landing)/`, com layout e cabeçalho mínimos. Assim a loja não carrega o código de animação.
- **Modos:** um hook decide entre "completo", "celular" e "estático" (preferência de menos movimento, suporte a WebGL e largura da tela). Cada cena renderiza no servidor o HTML do modo estático e, no navegador, liga as animações do modo detectado.
- **Animação:** GSAP/ScrollTrigger e Lenis cuidam da rolagem. Um componente de canvas próprio desenha as sequências de quadros. O véu WebGL usa Three.js carregado sob demanda.

**Stack:** Next.js 16 (App Router), React 19, TypeScript 6, Tailwind 4, GSAP 3.15.1, Lenis 1.3.30, Three 0.187.0, Vitest, Playwright + axe.

**Especificação:** [`docs/11-agentes/specs/2026-12-10-landing-imersiva-design.md`](../specs/2026-12-10-landing-imersiva-design.md). Decisão: [AT-12](../../02-arquitetura/adr/AT-12-bibliotecas-de-animacao-da-landing.md).

**Pré-requisito:** AT-12 aprovada. Sem ela, só a Tarefa 1 (sem instalar pacotes) e a Tarefa 2 podem começar.

## Restrições globais
- Versões exatas: `gsap@3.15.1`, `lenis@1.3.30`, `three@0.187.0` (AT-12).
- Só `src/app/(landing)/` e `src/components/landing/` importam `gsap`, `lenis` e `three`.
- Todo texto das cenas fica no HTML do servidor; h1 único: "Delicadeza para os momentos de fé".
- Modo estático quando `prefers-reduced-motion: reduce` ou sem WebGL.
- Orçamento: LCP ≤ 2,5 s no celular; JS da landing antes da interação ≤ 120 KB gzip; quadros ≤ 6 MB no notebook e ≤ 2,5 MB no celular.
- Sem pedir permissão de sensor no iOS; nenhum dado pessoal novo.
- Cores e fontes da direção "editorial de luxo": fundo `#F6F2EA`, texto `#1F1D1A`, sálvia `#6E7F6A`, Cormorant Garamond (títulos, hospedada no projeto, como a Jost) + Jost.

## Pontos de atenção na revisão
1. **Rolar rápido ou pular por âncora** (Page Down, link "Ver coleções"): as cenas fixas não podem travar nem deixar um quadro em branco. Teste na Tarefa 4.
2. **Redimensionar a janela ou girar o celular no meio da página:** o ScrollTrigger recalcula e o canvas redesenha na resolução nova. Teste na Tarefa 3.
3. **Quadro que falha ao carregar (rede lenta, 404 no R2):** a sequência mostra o pôster, sem erro no console. Teste na Tarefa 3.
4. **Voltar do catálogo com o botão "voltar" do navegador:** a landing volta no ponto certo, sem animação repetida quebrada. Teste na Tarefa 7.
5. **Navegador sem View Transitions (Firefox):** "Entrar na loja" navega normalmente. Teste na Tarefa 7.

---

### Tarefa 1: Modos de experiência e fontes

**Arquivos:**
- Criar: `src/lib/landing/mode.ts`, `src/lib/landing/mode.test.ts`, `src/components/landing/use-experience-mode.ts`
- Criar: `src/fonts/cormorant-garamond-latin-{300,400}-{normal,italic}.woff2` + `src/fonts/OFL-Cormorant.txt` (do pacote `@fontsource/cormorant-garamond`, como foi feito com a Jost)
- Modificar: `package.json` (gsap, lenis, three exatos, **só com a AT-12 aprovada**), `docs/02-arquitetura/stack.md`, `docs/02-arquitetura/registro-de-decisoes.md` (AT-12 → Aceita)

**Interfaces:**
- Produz: `type ExperienceMode = "full" | "mobile" | "static"`; `decideMode(input: { reducedMotion: boolean; webgl: boolean; width: number; coarsePointer: boolean }): ExperienceMode`; hook `useExperienceMode(): ExperienceMode | null` (`null` antes de hidratar).

- [ ] **Passo 1:** testes em `mode.test.ts`, com `describe("Landing — modos")`:
  - `deve ser static quando reducedMotion é true` (mesmo com WebGL e 1440 px);
  - `deve ser static quando não há WebGL`;
  - `deve ser mobile quando width < 900 ou coarsePointer`;
  - `deve ser full em 1280 px com mouse e WebGL`.
- [ ] **Passo 2:** rodar `pnpm exec vitest run src/lib/landing/mode.test.ts` → falha.
- [ ] **Passo 3:** implementar `decideMode`. O hook lê `matchMedia("(prefers-reduced-motion: reduce)")`, `matchMedia("(pointer: coarse)")`, `innerWidth` e testa WebGL criando um canvas (`getContext("webgl2") ?? getContext("webgl")`). Ele reage a mudanças na preferência de movimento.
- [ ] **Passo 4:** testes verdes; `pnpm lint && pnpm typecheck`.
- [ ] **Passo 5:** commit `feat(landing): modos de experiência e fonte Cormorant local [AT-12]`.

### Tarefa 2: Matemática das sequências de quadros

**Arquivos:**
- Criar: `src/lib/landing/sequence.ts`, `src/lib/landing/sequence.test.ts`

**Interfaces:**
- Produz:
  - `frameForProgress(progress: number, frameCount: number): number` (0..frameCount−1, `progress` limitado a 0..1);
  - `frameForPointer(x: number, width: number, frameCount: number): number` (borda esquerda = 0, centro = meio, borda direita = último);
  - `damp(current: number, target: number, lambda: number, dtSeconds: number): number` (suavização exponencial);
  - `frameUrls(base: string, count: number, ext?: "webp"): string[]` (`<base>/0001.webp` …, 4 dígitos).

- [ ] **Passo 1:** testes:
  - `frameForProgress(0,120)=0`, `(1,120)=119`, `(0.5,120)=60`, `(-1,120)=0`, `(2,120)=119`, `(NaN,120)=0`;
  - `frameForPointer(0,1000,60)=0`, `(1000,1000,60)=59`, `(500,1000,60)=30`, `(-50,1000,60)=0`;
  - `damp(0,10,8,1/60)` fica entre 0 e 10 e chega a 10 com dt grande;
  - `frameUrls("https://fotos.x/landing/cai",3)` devolve `[…/0001.webp, …/0002.webp, …/0003.webp]`.
- [ ] **Passo 2:** rodar → falha.
- [ ] **Passo 3:** implementar (funções puras; `Math.round` no índice, documentado).
- [ ] **Passo 4:** testes verdes.
- [ ] **Passo 5:** commit `feat(landing): cálculo de quadros por rolagem e cursor`.

### Tarefa 3: Componente `FrameSequence` (canvas)

**Arquivos:**
- Criar: `src/components/landing/frame-sequence.tsx`, `src/components/landing/frame-sequence.test.tsx`

**Interfaces:**
- Consome: `frameUrls`, `frameForProgress`, `frameForPointer`, `damp` (Tarefa 2).
- Produz: `<FrameSequence urls={string[]} poster={string} alt={string} drive={{ kind: "progress"; value: number } | { kind: "pointer"; x: number; width: number }} mode={ExperienceMode} />`. Em `static`, só renderiza `<img src={poster} alt={alt}>`.

- [ ] **Passo 1:** testes (Vitest + Testing Library, com `HTMLCanvasElement.getContext` e `Image` simulados):
  - `deve renderizar só o pôster quando o modo é static`;
  - `deve desenhar o quadro do meio quando progress é 0.5`;
  - `deve manter o pôster sem erro no console quando um quadro falha ao carregar`;
  - `deve redesenhar em resolução nova quando a janela muda de tamanho` (dispara `resize`, confere `canvas.width` × `devicePixelRatio`, limitado a 2).
- [ ] **Passo 2:** rodar → falha.
- [ ] **Passo 3:** implementar:
  - pré-carregar quando a cena chega a 1 tela de distância (`IntersectionObserver` com `rootMargin: "100% 0px"`);
  - desenhar com `drawImage` em `object-fit: cover` (calculado);
  - usar `requestAnimationFrame` só enquanto o canvas está visível;
  - canvas com `aria-hidden="true"`.
- [ ] **Passo 4:** testes verdes.
- [ ] **Passo 5:** commit `feat(landing): sequência de quadros em canvas com pôster de reserva`.

### Tarefa 4: Estrutura da landing, rota `/` e cenas 2, 4 e 5 (rolagem)

**Arquivos:**
- Criar: `src/app/(landing)/layout.tsx`, `src/app/(landing)/page.tsx` (substitui `src/app/(loja)/page.tsx`, que é apagado), `src/components/landing/scroll-provider.tsx` (Lenis + ScrollTrigger), `src/components/landing/scenes/{veil-fall,kinetic-type,collections}.tsx`, `src/components/landing/marquee.tsx`, `src/content/landing.ts` (textos e URLs dos quadros), `tests/e2e/landing.spec.ts`
- Modificar: `src/components/loja/header.tsx` (menu ganha "Véus" primeiro), `next.config.ts` (nada de CSP novo; confirmar), `docs/01-requisitos/telas.md` (LOJ-01 vira landing)

**Interfaces:**
- Consome: `useExperienceMode`, `FrameSequence`.
- Produz: `<ScrollProvider mode>` exporta `useScrollTrigger()` para as cenas; `landingContent` com `{ hero, veilFall: { frames, poster, lines: [string,string,string] }, faces, collections: {slug,name,image}[] }`.

- [ ] **Passo 1:** E2E `landing.spec.ts` (projetos celular, tablet, notebook):
  - `TO-20 landing sem violações graves de acessibilidade`;
  - `deve ter um único h1 com o texto da abertura e links para /veus e para as 4 coleções`;
  - `deve mostrar as três frases da cena 2 quando reducedMotion` (`page.emulateMedia({ reducedMotion: "reduce" })`) e não carregar `gsap`/`lenis` (conferir as requisições);
  - `não deve deixar a tela em branco ao pular para #colecoes com Page Down repetido` (screenshot sem área vazia: conferir `elementFromPoint` no centro);
  - `deve pausar a faixa das coleções pelo botão Pausar`.
- [ ] **Passo 2:** rodar `pnpm build && pnpm test:e2e tests/e2e/landing.spec.ts` → falha.
- [ ] **Passo 3:** implementar:
  - layout com cabeçalho mínimo e `metadata` da home atual (título, descrição, canonical `/`, JSON-LD `Organization`);
  - cena 2 com `ScrollTrigger` `pin` por 300% da altura e `scrub: true` alimentando `FrameSequence` (`drive.kind = "progress"`); frases trocam em 0, 0,4 e 0,75;
  - cena 4 com palavras trocando por `scrub` e foto por `background-clip: text`;
  - cena 5 com `pin` + `x` horizontal no notebook e `scroll-snap` no celular;
  - modo estático sem `ScrollProvider`.
- [ ] **Passo 4:** E2E verdes; `pnpm test` (nada quebrou na loja) e `pnpm lint && pnpm typecheck`.
- [ ] **Passo 5:** commit `feat(landing): rota inicial com cenas de rolagem (véu caindo, tipografia, coleções) [LOJ-01, TO-20]`.

### Tarefa 5: Cena 1 — véu de tecido em WebGL

**Arquivos:**
- Criar: `src/components/landing/veil/veil-scene.ts` (Three.js: plano 64×64 segmentos no notebook e 24×24 no celular; vértice com onda senoidal + deslocamento pelo cursor; fragmento com a textura da renda e iluminação suave), `src/components/landing/veil/veil-canvas.tsx`, `src/components/landing/scenes/hero.tsx`, `src/components/landing/veil/veil-canvas.test.tsx`

**Interfaces:**
- Produz: `createVeilScene(canvas: HTMLCanvasElement, opts: { texture: string; segments: number; reduced: boolean }): { setPointer(x: number, y: number): void; resize(w: number, h: number): void; dispose(): void }`; `<VeilCanvas mode texture />` faz `import("./veil-scene")` depois de `requestIdleCallback`.

- [ ] **Passo 1:** testes:
  - `deve renderizar a foto estática e nenhum canvas quando o modo é static`;
  - `deve chamar dispose ao desmontar` (`veil-scene` simulado);
  - `deve manter a foto estática visível quando createVeilScene lança erro` (WebGL perdido).
- [ ] **Passo 2:** rodar → falha.
- [ ] **Passo 3:** implementar. A foto estática é o elemento de LCP, e o canvas entra por cima com `opacity` quando o primeiro quadro desenha. Pausar o loop com a aba oculta (`visibilitychange`) e fora da tela.
- [ ] **Passo 4:** testes verdes; E2E da Tarefa 4 continua verde.
- [ ] **Passo 5:** commit `feat(landing): véu de tecido em WebGL na abertura [AT-12]`.

### Tarefa 6: Cena 3 — rosto que acompanha o cursor, cursor personalizado e botões magnéticos

**Arquivos:**
- Criar: `src/components/landing/scenes/faces.tsx`, `src/components/landing/cursor.tsx`, `src/components/landing/magnetic.tsx`, `src/components/landing/scenes/faces.test.tsx`

**Interfaces:**
- Consome: `FrameSequence` (`drive.kind = "pointer"`), `frameForPointer`, `damp`.
- Produz: `<Faces mode frames poster />`, `<CustomCursor enabled />` (só `pointer: fine` e modo `full`), `<Magnetic>{children}</Magnetic>`.

- [ ] **Passo 1:** testes:
  - `deve usar o quadro central quando o cursor sai da cena`;
  - `deve usar deviceorientation no Android e nunca chamar DeviceOrientationEvent.requestPermission` (simular iOS com `requestPermission` definido → não chama; anima sozinho);
  - `não deve renderizar o cursor personalizado com pointer coarse`.
- [ ] **Passo 2:** rodar → falha.
- [ ] **Passo 3:** implementar (inclinação `gamma` de −30° a 30° mapeada para 0..1; suavização com `damp`, lambda 8).
- [ ] **Passo 4:** testes verdes.
- [ ] **Passo 5:** commit `feat(landing): rosto que acompanha o cursor e cursor personalizado`.

### Tarefa 7: Cena 6 — transição para a loja

**Arquivos:**
- Criar: `src/components/landing/scenes/enter-store.tsx`, `src/components/landing/enter-store.test.tsx`
- Modificar: `src/app/globals.css` (regras `::view-transition-*` do arco), `tests/e2e/landing.spec.ts`

**Interfaces:**
- Produz: `<EnterStore href="/veus" />`, que usa `document.startViewTransition` quando ele existe e o modo não é `static`.

- [ ] **Passo 1:** testes:
  - unitário `deve navegar sem transição quando startViewTransition não existe`;
  - E2E `deve abrir /veus ao clicar em Entrar na loja` (notebook e celular);
  - E2E `deve voltar à landing pelo botão voltar sem erro no console e com o conteúdo visível`.
- [ ] **Passo 2:** rodar → falha.
- [ ] **Passo 3:** implementar (`view-transition-name: arco` no arco e no contêiner do catálogo; 700 ms, `cubic-bezier(.2,.7,.2,1)`).
- [ ] **Passo 4:** testes verdes.
- [ ] **Passo 5:** commit `feat(landing): transição do arco para a loja`.

### Tarefa 8: Quadros de vídeo, orçamento de desempenho e documentação

**Arquivos:**
- Criar: `scripts/frames.ts` (ffmpeg: vídeo → WebP numerados em duas resoluções), `tests/unit/landing-bundle.test.ts`, `tests/e2e/landing-performance.spec.ts`
- Modificar: `package.json` (script `landing:frames`), `docs/09-operacao/runbooks.md` (como trocar os vídeos da landing), `docs/10-design/design-system.md` (cores e fontes editoriais), `docs/07-qualidade-testes/testes-obrigatorios.md`, `docs/changelog/README.md`, `.claude/CLAUDE.md` §2.1

**Interfaces:**
- Produz: `pnpm landing:frames <video> <nome> [--frames 120] [--mobile-frames 60]` → `out/landing/<nome>/{desktop,mobile}/0001.webp…`, imprime o tamanho total e falha se passar do orçamento.

- [ ] **Passo 1:** testes:
  - `landing-bundle.test.ts` lê `.next/app-build-manifest.json` (ou o manifesto equivalente do Next 16) depois do build e garante que nenhuma rota de `(loja)` nem `admin` inclui `gsap`, `lenis` ou `three`;
  - E2E de desempenho: no celular, `largest-contentful-paint` ≤ 2500 ms (PerformanceObserver), soma dos `.webp` de quadros ≤ 2,5 MB ao rolar até o fim; no notebook ≤ 6 MB;
  - JS inicial da landing ≤ 120 KB gzip.
- [ ] **Passo 2:** rodar → falha (scripts e verificações inexistentes).
- [ ] **Passo 3:** implementar o script (ffmpeg via `child_process`, sem dependência nova) e ajustar `quality` dos WebP até caber.
- [ ] **Passo 4:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e` verdes.
- [ ] **Passo 5:** docs + CHG; commit `feat(landing): pipeline de quadros, orçamento de desempenho e documentação [TO-20]`; PR para `main` com o template.
