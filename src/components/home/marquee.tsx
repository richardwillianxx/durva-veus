"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

/** Faixa em movimento com botão de pausa (WCAG 2.2.2); parada no modo de menos movimento (CSS). */
export function Marquee({ words }: { words: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = [...words, ...words];
  return (
    <div className="border-border relative border-y py-5 text-[#2a2a2a] lg:py-6">
      <div className="overflow-hidden" aria-hidden="true">
        <div
          className={`marquee-track font-display flex w-max gap-14 text-[clamp(26px,3vw,38px)] italic ${paused ? "is-paused" : ""}`}
        >
          {row.map((w, i) => (
            <span key={i} className="flex items-center gap-14">
              {w}
              <span className="text-accent">✦</span>
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only">{words.join(", ")}</p>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? "Retomar a faixa em movimento" : "Pausar a faixa em movimento"}
        className="marquee-toggle bg-background/90 hover:bg-muted absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
