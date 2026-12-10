"use client";

import { useSyncExternalStore } from "react";
import { decideMode, type ExperienceMode } from "@/lib/landing/mode";

let webglCache: boolean | null = null;
function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    webglCache = !!(c.getContext("webgl") ?? c.getContext("experimental-webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

const queries = ["(prefers-reduced-motion: reduce)", "(pointer: coarse)", "(max-width: 899px)"];

function subscribe(onChange: () => void) {
  const lists = queries.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

function snapshot(): ExperienceMode {
  return decideMode({
    reducedMotion: window.matchMedia(queries[0]!).matches,
    coarsePointer: window.matchMedia(queries[1]!).matches,
    width: window.innerWidth,
    webgl: hasWebGL(),
  });
}

/** Modo da landing; `null` no servidor e antes de hidratar (o HTML do servidor já é o modo estático). */
export function useExperienceMode(): ExperienceMode | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/** Para testes. */
export function resetWebGLCache() {
  webglCache = null;
}
