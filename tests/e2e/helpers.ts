import type { Page } from "@playwright/test";

/**
 * Espera as animações de entrada terminarem (títulos que sobem, por exemplo) antes de medir
 * contraste com o axe: durante a animação o texto ainda está semitransparente.
 * Animações infinitas (faixa em movimento, brilho do painel) e as ligadas à rolagem (`.reveal`)
 * não entram na espera.
 */
export async function settleAnimations(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .filter((a) => a.timeline instanceof DocumentTimeline)
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .every((a) => a.playState !== "running"),
  );
}
