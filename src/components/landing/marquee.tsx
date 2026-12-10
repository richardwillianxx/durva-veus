"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

/** Faixa em movimento com botão de pausa (WCAG 2.2.2); parada no modo de menos movimento (CSS). */
export function Marquee({ words }: { words: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = [...words, ...words];
  return (
    <div className="relative border-y border-[#E3DCCF] bg-[#F6F2EA] py-6 text-[#3A362F]">
      <div className="overflow-hidden" aria-hidden="true">
        <div
          className={`marquee-track landing-serif flex w-max gap-14 text-[clamp(26px,3vw,40px)] italic ${paused ? "is-paused" : ""}`}
        >
          {row.map((w, i) => (
            <span key={i} className="flex items-center gap-14">
              {w}
              <span className="text-[#6E7F6A]">✦</span>
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only">{words.join(", ")}</p>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? "Retomar a faixa em movimento" : "Pausar a faixa em movimento"}
        className="marquee-toggle absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#F6F2EA]/90"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
