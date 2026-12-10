"use client";

import { useEffect, useRef, useState } from "react";
import type { ExperienceMode } from "@/lib/landing/mode";
import type { VeilPose } from "@/lib/landing/sequence";
import { StaticVeil } from "../static-veil";
import type { VeilController } from "./veil-gl";

export type VeilStageHandle = {
  setPose(p: VeilPose): void;
  setPointer(x: number, y: number, s: number): void;
};

/**
 * Palco do véu: mostra o SVG estático e, nos modos com movimento, carrega o WebGL depois do
 * primeiro desenho. Falhou (sem WebGL, contexto perdido)? Fica o SVG, sem erro para a cliente.
 */
export function VeilStage({
  mode,
  onReady,
  active,
}: {
  mode: ExperienceMode | null;
  onReady: (handle: VeilStageHandle | null) => void;
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<VeilController | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mode || mode === "static") return;
    let cancelled = false;
    let controller: VeilController | null = null;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      controller?.resize(
        r.width,
        r.height,
        Math.min(window.devicePixelRatio || 1, mode === "full" ? 2 : 1.5),
      );
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      controller?.dispose();
      controller = null;
      controllerRef.current = null;
      setLive(false);
      onReady(null);
    };
    const boot = async () => {
      try {
        const { createVeil } = await import("./veil-gl");
        if (cancelled) return;
        controller = createVeil(canvas, mode === "full" ? "high" : "low");
        controllerRef.current = controller;
        resize();
        controller.start();
        setLive(true);
        onReady({
          setPose: (p) => controller?.setPose(p),
          setPointer: (x, y, s) => controller?.setPointer(x, y, s),
        });
      } catch {
        setLive(false);
        onReady(null);
      }
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
      .requestIdleCallback;
    if (idle) idle(() => void boot());
    else setTimeout(() => void boot(), 1);
    window.addEventListener("resize", resize);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onLost);
      controller?.dispose();
      controllerRef.current = null;
      onReady(null);
    };
  }, [mode, onReady]);

  // só anima enquanto a cena está na tela e a aba está visível
  useEffect(() => {
    const c = controllerRef.current;
    if (!c) return;
    const sync = () => (active && document.visibilityState === "visible" ? c.start() : c.stop());
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [active, live]);

  return (
    <div className="absolute inset-0">
      <div
        className={`absolute inset-0 flex items-start justify-center pt-[13vh] transition-opacity duration-1000 md:items-center md:pt-0 ${live ? "opacity-0" : "opacity-100"}`}
      >
        <StaticVeil className="h-[44vh] w-auto max-w-[80vw] md:h-[62vh]" />
      </div>
      {mode && mode !== "static" && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="veil-canvas"
          className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
