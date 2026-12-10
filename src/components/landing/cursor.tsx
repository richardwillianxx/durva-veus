"use client";

import { useEffect, useRef } from "react";
import { damp } from "@/lib/landing/sequence";
import { useExperienceMode } from "./use-experience-mode";

/** Cursor personalizado (só com mouse, no modo completo): círculo que segue com atraso e mostra "Ver" nos links marcados. */
export function CustomCursor() {
  const mode = useExperienceMode();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (mode !== "full" || !el) return;
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      pos.x = damp(pos.x, pos.tx, 14, dt);
      pos.y = damp(pos.y, pos.ty, 14, dt);
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      const label = (e.target as Element | null)?.closest?.("[data-cursor]")?.getAttribute("data-cursor");
      el.dataset.label = label ?? "";
      el.textContent = label ?? "";
    };
    document.documentElement.classList.add("has-custom-cursor");
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [mode]);
  if (mode !== "full") return null;
  return <div ref={ref} aria-hidden="true" data-testid="custom-cursor" className="custom-cursor" />;
}
