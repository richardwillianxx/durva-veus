"use client";

import { useEffect, type RefObject } from "react";
import { pinnedProgress } from "@/lib/landing/sequence";

/** Chama `onProgress(0..1)` a cada quadro em que a seção presa à tela se move (sem re-render). */
export function usePinnedProgress(
  ref: RefObject<HTMLElement | null> | null,
  onProgress: (p: number) => void,
) {
  useEffect(() => {
    const el = ref?.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      onProgress(pinnedProgress(r.top, r.height, window.innerHeight));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, onProgress]);
}
