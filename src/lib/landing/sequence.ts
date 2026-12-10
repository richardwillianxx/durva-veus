/** Cálculos puros da landing: seções presas à tela, etapas, suavização e o roteiro do véu. */

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Suavização exponencial independente da taxa de quadros. */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  return target + (current - target) * Math.exp(-lambda * dtSeconds);
}

/**
 * Progresso de uma seção alta com conteúdo `position: sticky`:
 * 0 quando o topo encosta no topo da tela, 1 quando o fim encosta no fim.
 */
export function pinnedProgress(rectTop: number, rectHeight: number, viewportHeight: number): number {
  const travel = rectHeight - viewportHeight;
  if (travel <= 0) return rectTop <= 0 ? 1 : 0;
  return clamp01(-rectTop / travel);
}

/** Índice da etapa cujo limite inferior já foi atingido. */
export function stepForProgress(progress: number, limits: readonly number[]): number {
  let step = 0;
  limits.forEach((limit, i) => {
    if (progress >= limit) step = i;
  });
  return step;
}

export const STORY_STEPS = [0, 0.34, 0.67] as const;

export type VeilPose = {
  /** escala do véu (1 = cabe na tela) */
  scale: number;
  /** deslocamento vertical em unidades do véu (positivo = sobe; 0,82 traz a renda da borda ao centro) */
  offsetY: number;
  /** intensidade do vento (1 = brisa) */
  wind: number;
  /** giro em torno do eixo vertical, em radianos */
  turn: number;
  /** opacidade geral 0..1 */
  opacity: number;
};

/**
 * Roteiro do véu ao longo da rolagem (especificação §3):
 * 0–0,34 flutua; 0,34–0,67 gira e cai com mais vento; 0,67–1 a câmera se aproxima da renda da borda.
 */
export function veilPose(progress: number): VeilPose {
  const p = clamp01(progress);
  const fall = smooth(0.25, 0.6, p);
  const zoom = smooth(0.6, 0.95, p);
  return {
    scale: mix(mix(1, 1.15, fall), 3.4, zoom),
    offsetY: mix(mix(0, -0.12, fall), 0.82, zoom),
    wind: mix(1, 2.4, fall) * mix(1, 0.6, zoom),
    turn: mix(0, Math.PI * 0.35, fall) * (1 - zoom),
    opacity: 1 - smooth(0.96, 1, p) * 0.6,
  };
}
