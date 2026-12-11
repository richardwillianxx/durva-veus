"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import type { LandingVideo } from "@/content/landing-media";
import { pinnedProgress, videoTimeFor } from "@/lib/landing/sequence";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { usePinnedProgress } from "./use-pinned";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * "O véu que se revela": no notebook a seção fica presa à tela e a rolagem avança o vídeo.
 * No celular o vídeo acompanha a rolagem sem prender a seção. Com menos movimento, aparece
 * só o pôster ao lado do texto.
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

  // Só baixa o vídeo (~3 MB) quando a seção chega perto da tela.
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!scrub || !section || !video) return;
    const startLoading = () => {
      video.preload = "auto";
      video.load();
    };
    if (typeof IntersectionObserver === "undefined") {
      startLoading();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          startLoading();
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [scrub]);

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
      <div className="mx-auto grid max-w-[1360px] gap-8 px-4 lg:sticky lg:top-[76px] lg:h-[calc(100dvh-76px)] lg:grid-cols-[auto_1fr] lg:items-center lg:gap-20 lg:px-10">
        {/* Vídeo em pé (9:16), como foi gerado: nada do véu fica cortado. */}
        <div className="bg-photo relative mx-auto aspect-[9/16] h-[min(78svh,640px)] overflow-hidden rounded-[28px] lg:h-[min(720px,calc(100dvh-140px))]">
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
              preload="none"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Image
              src={media.poster}
              alt={media.alt}
              fill
              unoptimized
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex flex-col gap-10">{children}</div>
      </div>
    </section>
  );
}
