"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { LandingVideo } from "@/content/landing-media";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * Vídeo em loop (abertura e detalhe da renda). Mudo, com botão de pausa (WCAG 2.2.2).
 * Só toca quando aparece na tela e pausa ao sair (economiza bateria e dados).
 * Quem prefere menos movimento vê o pôster parado até apertar "Reproduzir".
 */
export function HeroMedia({
  media,
  label,
  lazy = false,
  className,
}: {
  media: LandingVideo | null;
  /** Nome curto do vídeo para o botão de pausa, por exemplo "vídeo do véu". */
  label: string;
  /** Abaixo da dobra: não baixa nada até chegar perto da tela. */
  lazy?: boolean;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  // Escolha da pessoa no botão; sem escolha, segue a preferência de movimento.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const paused = choice ? choice === "pause" : reduce;
  const name = label.toLowerCase();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) {
      video.pause();
      return;
    }
    const play = () => {
      const started = video.play();
      if (started && typeof started.catch === "function") started.catch(() => {});
    };
    if (typeof IntersectionObserver === "undefined") {
      play();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) play();
        else video.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [paused, media?.src]);

  return (
    <div className={cn("bg-photo relative overflow-hidden", className)}>
      {media ? (
        <>
          <video
            ref={ref}
            src={media.src}
            poster={media.poster}
            aria-label={media.alt}
            muted
            loop
            playsInline
            preload={lazy ? "none" : "metadata"}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setChoice(paused ? "play" : "pause")}
            aria-label={paused ? `Reproduzir ${name}` : `Pausar ${name}`}
            className="bg-background/80 hover:bg-background absolute top-4 right-4 flex size-11 items-center justify-center rounded-full backdrop-blur-md transition-colors"
          >
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        </>
      ) : (
        <MediaPlaceholder />
      )}
    </div>
  );
}
