"use client";

import { useEffect, useRef, useState } from "react";
import type { ExperienceMode } from "@/lib/landing/mode";
import type { VeilPose } from "@/lib/landing/sequence";
import Image from "next/image";
import type { VeilController } from "./photo-veil-gl";
import veilPhoto from "./veu-teste.webp";

export type VeilStageHandle = {
  setPose(p: VeilPose): void;
  setPointer(x: number, y: number, s: number): void;
};

/** Texto alternativo da foto do véu (a foto também é o modo estático). */
export const VEIL_ALT = "Véu de tule com capuz, borda de renda floral, laço de cetim e pérolas";

/**
 * Palco do véu: mostra a foto (que é também o modo estático e a imagem principal da página) e,
 * nos modos com movimento, carrega o WebGL depois do primeiro desenho. Falhou (sem WebGL,
 * contexto perdido)? Fica a foto, sem erro para a cliente.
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
        const { createPhotoVeil } = await import("./photo-veil-gl");
        const created = await createPhotoVeil(canvas, veilPhoto.src);
        if (cancelled) {
          created.dispose();
          return;
        }
        controller = created;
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
        className={`veil-photo absolute inset-0 flex items-center justify-center transition-opacity duration-1000 portrait:items-start portrait:pt-[12dvh] ${live ? "opacity-0" : "opacity-100"}`}
      >
        {/* mesmas medidas do photoBox() do WebGL, para a troca não pular */}
        <Image
          src={veilPhoto}
          alt={VEIL_ALT}
          priority
          sizes="(orientation: portrait) 90vw, 62vh"
          className="veil-photo-img h-[min(78dvh,112.5vw)] w-auto"
        />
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
