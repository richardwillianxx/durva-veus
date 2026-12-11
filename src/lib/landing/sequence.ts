/** Cálculos da rolagem da página inicial (LOJ-01). Funções puras, testadas em sequence.test.ts. */

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/**
 * Progresso (0..1) de uma seção alta com conteúdo preso à tela: 0 quando o topo da seção encosta
 * no topo da tela, 1 quando o fim da seção encosta no fim da tela.
 */
export function pinnedProgress(rectTop: number, rectHeight: number, viewportHeight: number): number {
  const travel = rectHeight - viewportHeight;
  if (!Number.isFinite(rectTop)) return 0;
  if (travel <= 0) return rectTop <= 0 ? 1 : 0;
  return clamp01(-rectTop / travel);
}

/** Índice da etapa cujo limite inferior já foi alcançado. */
export function stepForProgress(progress: number, limits: readonly number[]): number {
  let step = 0;
  limits.forEach((limit, i) => {
    if (progress >= limit) step = i;
  });
  return step;
}

/** Margem antes do fim: alguns navegadores mostram um quadro preto exatamente no último instante. */
const END_MARGIN_SECONDS = 0.05;

/** Tempo do vídeo (segundos) para um progresso de rolagem. Sem duração válida, fica no início. */
export function videoTimeFor(progress: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return clamp01(progress) * Math.max(0, duration - END_MARGIN_SECONDS);
}
