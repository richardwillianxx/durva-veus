# Landing page imersiva "O véu que se revela" — especificação

> **Status:** substituída em 11/12/2026 pelo visual moderno em fundo branco (DC-13, CHG-20261211-02). O véu em WebGL e a página escura saíram; o histórico abaixo fica como registro.
> **Atualização 10/12/2026 (versão implementada):** a pedido do Richard, a primeira versão foi feita **sem bibliotecas novas** (sem GSAP, Lenis e Three.js) e **sem pessoa**: só um véu flutuando. Isso substitui as cenas 1–3 abaixo:
> - **Cenas 1–3 juntas** (seção presa à tela, ~420vh): mantilha de tule com borda de renda desenhada em **WebGL puro** (uma malha, um shader). Flutua com vento, é empurrada pelo cursor (notebook) ou pela inclinação do aparelho (Android, sem pedir permissão no iOS), gira e cai com a rolagem e, no fim, a câmera chega bem perto da renda. Três textos trocam em 0, 34% e 67% da rolagem.
> - Sem vídeo e sem sequência de quadros; a PD-09 fica só com as fotos das coleções. Cenas 4–6, faixa com pausa e modos (completo, celular, estático) seguem como descritos.
> - A tipografia gigante usa contorno e preenchimento (não foto dentro das letras) e a transição para a loja é um círculo que cresce a partir do botão (sem View Transitions).
> - As fotos de referência enviadas pelo Richard servem só como inspiração visual e **não** entram no site.
> - **11/12/2026:** o véu desenhado em código foi trocado por uma **foto realista** (capuz de tule sem manequim, "manequim invisível") animada em WebGL: flutua, a barra balança com o vento, o cursor empurra o tule e acende uma luz quente, a rolagem gira e aproxima da renda. No notebook a foto fica à direita e o título à esquerda. A foto atual é provisória (PD-09).
> - Se ele quiser mais, a [AT-12](../../02-arquitetura/adr/AT-12-bibliotecas-de-animacao-da-landing.md) continua como alternativa.

> **Referências do Richard:** site "ORYZO" (3D com rolagem e tipografia gigante) e "Ele segue o seu mouse" (personagem que acompanha o cursor e vídeo que anda com a rolagem).
> **Direção visual aprovada:** "editorial de luxo" (canvas de design, página "Novo visual (editorial)"). A landing fica na página inicial (`/`).

## 1. Objetivo

A página inicial vira uma experiência de marca no nível de sites premiados (scrollytelling): rolar a página conta a história do véu, e o botão "Entrar na loja" leva ao catálogo. A loja continua rápida e encontrável no Google.

**Pronto quando:**
- as 6 cenas (seção 3) funcionam em notebook (1280 px), tablet (820 px) e celular (390 px);
- quem prefere menos movimento (`prefers-reduced-motion`) e quem está sem WebGL vê uma versão estática completa, com todo o texto e todos os links;
- o desempenho fica dentro do orçamento (seção 5) e as metas de SEO e acessibilidade (seções 6 e 7) passam nos testes.

## 2. Rotas e navegação

| Rota | Antes | Depois |
|---|---|---|
| `/` | Home da loja (LOJ-01) | Landing imersiva (layout próprio, cabeçalho mínimo: logo + "Entrar na loja") |
| `/veus` | Catálogo | Continua o catálogo; é o destino de "Entrar na loja" |
| Cabeçalho da loja | Logo leva a `/` | Logo leva a `/` (landing); o menu ganha "Véus" como primeiro item |

As seções "Novidades" e "Coleções" da home antiga entram na landing (cenas 4 e 5) e no catálogo. Nenhuma URL pública some.

## 3. Cenas

Cada cena tem três comportamentos: **completo** (notebook ou tablet com WebGL e movimento permitido), **celular** e **estático** (menos movimento ou sem WebGL).

| # | Cena | Completo | Celular | Estático |
|---|---|---|---|---|
| 1 | **Abertura** | Véu de tecido em WebGL (malha com shader) ondula e se inclina na direção do cursor; o título "Delicadeza para os momentos de fé" surge palavra por palavra; as linhas do logo se desenham | Mesmo véu, com menos vértices, movido por animação lenta automática (sem cursor) | Foto do véu num arco de vitral (`<img>` com `priority`) e o título já visível |
| 2 | **O véu cai** | Sequência de quadros presa à tela (seção fixa): o véu desce sobre a cabeça da modelo conforme a rolagem; frases curtas trocam em três pontos da rolagem | Mesma sequência, com menos quadros e resolução menor | Um quadro final (pôster) com as três frases empilhadas |
| 3 | **Ela olha para você** | Sequência de quadros escolhida pela posição horizontal do cursor: a modelo de véu vira o rosto da esquerda para a direita; ao sair a ela volta ao centro com suavização | Android: inclinação do aparelho (`deviceorientation`). iOS: animação automática lenta, **sem pedir permissão** de sensor | Quadro central (rosto de frente) |
| 4 | **Tipografia gigante** | "Missa", "Noiva", "Comunhão" em letras de 18–22 vw; a foto da coleção aparece por dentro das letras (`background-clip: text` ou máscara) e as palavras trocam com a rolagem | Palavras empilhadas em 22 vw, troca por rolagem simples | Três blocos com palavra e foto lado a lado |
| 5 | **Coleções de lado** | Seção fixa; as 4 coleções (arcos de vitral) deslizam na horizontal enquanto se rola na vertical; cada arco é um link para `/colecoes/<slug>` | Carrossel com `scroll-snap` (rolagem horizontal nativa) | Grade 2×2 |
| 6 | **Entrar na loja** | Bloco escuro com "Encontre o seu véu". Ao clicar, o arco de vitral cresce até cobrir a tela e o catálogo aparece por dentro (View Transitions API) | Igual, quando o navegador suporta | Navegação normal para `/veus` |

Entre as cenas fica uma faixa com os nomes das coleções em movimento, com botão **Pausar** (WCAG 2.2.2) e parada automática no modo estático.

**Cursor personalizado** (só com mouse): um círculo que segue o ponteiro com atraso e vira "Ver" sobre os arcos. Os botões principais têm efeito magnético leve. Em toque e no modo estático, cursor normal.

## 4. Vídeos e imagens

### 4.1 O que é preciso

| Recurso | Cena | Duração ou tamanho | Entrega para a web |
|---|---|---|---|
| Véu caindo sobre a cabeça da modelo | 2 | 3–5 s, câmera fixa, fundo liso | 120 quadros notebook (1600 px) · 60 quadros celular (900 px) · WebP |
| Modelo de véu virando o rosto da esquerda para a direita | 3 | 3–4 s, ombros parados | 60 quadros notebook · 40 celular · WebP |
| Foto do véu em luz natural | 1 (estático e textura) | ≥ 2400 px | AVIF/WebP pelo `next/image` |
| Close da renda | 1 (textura do shader), 4 | ≥ 2000 px | WebP 1024 px para a textura |
| Uma foto por coleção | 4, 5 | ≥ 1600 px, vertical 3:4 | `next/image` |

Os quadros são gerados pelo script `scripts/frames.ts` (ffmpeg, só na máquina de quem prepara o conteúdo) e enviados ao R2 (AT-07).

### 4.2 Filmagem real ou vídeo gerado por IA

Pode ser **gerado por IA**, com estas regras (CDC art. 31 e 37, Decreto 7.962/2013):
- **Pode ser IA:** clima e cenário (luz, igreja desfocada, tecido ao vento), a modelo (pessoa fictícia; nunca imitar uma pessoa real) e a textura do shader.
- **O véu mostrado precisa ser um véu da Durva:** o vídeo parte de uma foto real do véu (imagem para vídeo), com a mesma renda, cor e caimento. Véu inventado pela IA, que não existe à venda, é publicidade enganosa.
- **As páginas de produto e o catálogo usam só fotos reais.** A IA fica restrita à landing, que é de marca.
- Se o resultado da IA mudar a renda ou a cor do véu, o vídeo não vai ao ar.

**Até os vídeos ficarem prontos:** sequências provisórias geradas a partir das fotos que existirem (ou quadros de cor sólida com o número do quadro, só em desenvolvimento), para que o código e os testes não dependam do conteúdo.

## 5. Desempenho

| Métrica (celular 4G, Lighthouse) | Meta |
|---|---|
| LCP | ≤ 2,5 s (o elemento de LCP é o título ou a foto estática, nunca o canvas) |
| CLS | ≤ 0,1 |
| INP | ≤ 200 ms |
| Lighthouse Performance | ≥ 85 no celular, ≥ 95 no notebook |
| JS da landing carregado antes da interação | ≤ 120 KB gzip (GSAP + Lenis + código das cenas) |
| Three.js | Carregado depois do primeiro desenho (`import()` dinâmico) e só no modo completo |
| Quadros | Carregados por cena quando ela se aproxima (`IntersectionObserver`); total ≤ 6 MB notebook, ≤ 2,5 MB celular |

As outras páginas da loja não carregam GSAP, Lenis nem Three.js.

## 6. SEO

- Todo o texto das cenas fica no HTML renderizado no servidor (h1 único, h2 por cena). As animações só mostram e escondem o que já está lá.
- Metadados, `canonical`, Open Graph e o JSON-LD `Organization` da home atual continuam.
- Links reais (`<a href>`) para `/veus` e para cada coleção, rastreáveis sem JavaScript.

## 7. Acessibilidade

- `prefers-reduced-motion: reduce` ativa o modo estático inteiro (sem Lenis, sem seções fixas, sem sequências).
- Nada importante depende só de animação: as frases da cena 2 existem como texto.
- A rolagem suave não sequestra o teclado: Tab, Page Down e âncoras funcionam; o foco fica visível.
- Canvas decorativos com `aria-hidden="true"`; as fotos estáticas têm `alt`.
- axe sem violações graves em 390, 820 e 1280 px (TO-20).

## 8. Privacidade

Nenhum dado novo é coletado. O sensor de inclinação só é lido no Android, que não pede permissão; no iOS não pedimos permissão (seção 3, cena 3). Sem cookies novos.

## 9. Fora do escopo

Som, vídeo com áudio, 3D do produto para girar, configurador de véu, mudanças no checkout.

## 10. Decisões pendentes

- **AT-12:** aprovar GSAP, Lenis e Three.js.
- **PD-09:** vídeos (filmagem ou IA com o véu real), fotos das coleções e quem produz.
- Texto definitivo da história da Durva (PD-03).
