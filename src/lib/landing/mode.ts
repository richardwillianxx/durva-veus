/**
 * Modo da landing (especificação §3): completo (notebook com mouse e WebGL), celular ou estático.
 * Estático quando a pessoa prefere menos movimento ou o navegador não tem WebGL.
 */
export type ExperienceMode = "full" | "mobile" | "static";

export type ModeInput = { reducedMotion: boolean; webgl: boolean; width: number; coarsePointer: boolean };

export const MOBILE_MAX_WIDTH = 900;

export function decideMode(input: ModeInput): ExperienceMode {
  if (input.reducedMotion || !input.webgl) return "static";
  if (input.width < MOBILE_MAX_WIDTH || input.coarsePointer) return "mobile";
  return "full";
}
