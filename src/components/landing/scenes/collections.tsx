"use client";

import Link from "next/link";
import { useCallback, useRef } from "react";
import { usePinnedProgress } from "../use-pinned";
import type { LandingCollection } from "./kinetic-type";

/** Cena 5: arcos de vitral passando de lado enquanto se rola (notebook); carrossel nativo no celular. */
export function Collections({ collections }: { collections: LandingCollection[] }) {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const onProgress = useCallback((p: number) => {
    const track = trackRef.current;
    if (
      !track ||
      !window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)").matches
    ) {
      if (track) track.style.transform = "";
      return;
    }
    const max = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
  }, []);
  usePinnedProgress(ref, onProgress);

  return (
    <section
      ref={ref}
      id="colecoes"
      aria-labelledby="colecoes-titulo"
      className="collections relative bg-[#F6F2EA] text-[#1F1D1A]"
    >
      <div className="collections-stage flex flex-col justify-center gap-10 overflow-hidden py-24">
        <div className="flex items-end justify-between gap-6 px-[5vw]">
          <h2
            id="colecoes-titulo"
            className="landing-serif text-[clamp(44px,7vw,96px)] leading-none font-light"
          >
            Coleções
          </h2>
          <Link
            href="/veus"
            className="text-xs tracking-[0.3em] uppercase underline-offset-8 hover:underline"
          >
            Ver todos os véus
          </Link>
        </div>
        <div ref={trackRef} className="collections-track flex gap-[3vw] px-[5vw] will-change-transform">
          {collections.map((c, i) => (
            <Link
              key={c.slug}
              href={`/colecoes/${c.slug}`}
              data-cursor="Ver"
              className="arch-card group flex shrink-0 flex-col gap-5 no-underline"
            >
              <div
                className={`arch lace-tint lace-tint-${i % 4} relative overflow-hidden`}
                aria-hidden="true"
              >
                <span className="arch-shine absolute inset-0" />
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="landing-serif text-[clamp(26px,2.4vw,36px)]">{c.name}</span>
                <span className="text-xs tracking-[0.25em] uppercase opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  Ver →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
