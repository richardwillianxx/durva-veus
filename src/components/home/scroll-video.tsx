"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import type { LandingVideo } from "@/content/landing-media";
import { pinnedProgress, videoTimeFor } from "@/lib/landing/sequence";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { usePinnedProgress } from "./use-pinned";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * "O véu que se revela": no notebook a seção fica presa à tela e a rolagem avança o vídeo
 * (véu inteiro → close na renda). No celular e com menos movimento, o vídeo não é preso:
 * aparece o pôster ao lado do texto.
 */
export function ScrollVideo({
  media,
  label,
  children,
}: {
  media: LandingVideo | null;
  label: string;
  children: React.ReactNode;
}) {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrub = !!media && !reduce;

  const onProgress = useCallback((p: number) => {
    const video = videoRef.current;
    if (!video) return;
    const t = videoTimeFor(p, video.duration);
    if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
  }, []);
  usePinnedProgress(scrub ? sectionRef : null, onProgress);

  // Ao carregar a duração, posiciona o vídeo de acordo com a rolagem atual.
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    const sync = () => {
      const r = section.getBoundingClientRect();
      onProgress(pinnedProgress(r.top, r.height, window.innerHeight));
    };
    video.addEventListener("loadedmetadata", sync);
    return () => video.removeEventListener("loadedmetadata", sync);
  }, [onProgress, scrub]);

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className={scrub ? "scroll-video relative lg:h-[260vh]" : "relative"}
    >
      <div className="mx-auto grid max-w-[1360px] gap-10 px-4 lg:sticky lg:top-[76px] lg:h-[calc(100dvh-76px)] lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10">
        <div className="bg-photo relative aspect-[4/5] overflow-hidden rounded-[28px] lg:aspect-auto lg:h-[min(680px,calc(100dvh-140px))]">
          {!media ? (
            <MediaPlaceholder />
          ) : scrub ? (
            <video
              ref={videoRef}
              src={media.src}
              poster={media.poster}
              aria-label={media.alt}
              muted
              playsInline
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Image
              src={media.poster}
              alt={media.alt}
              fill
              unoptimized
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex flex-col gap-10">{children}</div>
      </div>
    </section>
  );
}
