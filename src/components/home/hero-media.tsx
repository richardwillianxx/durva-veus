"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { LandingVideo } from "@/content/landing-media";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * Vídeo em loop (abertura e detalhe da renda). Mudo, sem som, com botão de pausa (WCAG 2.2.2).
 * Quem prefere menos movimento vê o vídeo parado no primeiro quadro.
 */
export function HeroMedia({
  media,
  label,
  className,
}: {
  media: LandingVideo | null;
  /** Nome curto do vídeo para o botão de pausa, por exemplo "vídeo do véu". */
  label: string;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const name = label.toLowerCase();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (reduce) {
      video.pause();
      return;
    }
    const started = video.play();
    if (started && typeof started.then === "function") {
      started.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [reduce, media?.src]);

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
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              const video = ref.current;
              if (!video) return;
              if (playing) {
                video.pause();
                setPlaying(false);
              } else {
                const started = video.play();
                setPlaying(true);
                if (started && typeof started.then === "function") started.catch(() => setPlaying(false));
              }
            }}
            aria-label={playing ? `Pausar ${name}` : `Reproduzir ${name}`}
            className="bg-background/80 absolute top-4 right-4 flex size-11 items-center justify-center rounded-full backdrop-blur-md"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
        </>
      ) : (
        <MediaPlaceholder />
      )}
    </div>
  );
}
