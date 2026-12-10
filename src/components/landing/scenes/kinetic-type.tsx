"use client";

import Link from "next/link";
import { useCallback, useRef } from "react";
import { stepForProgress } from "@/lib/landing/sequence";
import { usePinnedProgress } from "../use-pinned";

export type LandingCollection = { slug: string; name: string; line: string };

/** Cena 4: nomes das coleções em letras gigantes, trocando com a rolagem. */
export function KineticType({ collections }: { collections: LandingCollection[] }) {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const limits = collections.map((_, i) => i / collections.length);
  const onProgress = useCallback(
    (p: number) => {
      const s = stageRef.current;
      if (!s) return;
      s.dataset.active = String(stepForProgress(p, limits));
      s.style.setProperty("--p", p.toFixed(4));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collections.length],
  );
  usePinnedProgress(ref, onProgress);

  return (
    <section
      ref={ref}
      aria-label="Coleções em destaque"
      className="kinetic relative bg-[#171512] text-[#F6F2EA]"
    >
      <div
        ref={stageRef}
        data-active="0"
        className="kinetic-stage sticky top-0 flex h-dvh flex-col justify-center overflow-hidden px-[5vw]"
      >
        <p className="mb-8 text-[11px] tracking-[0.45em] text-[#C9D1C5] uppercase">Para cada momento</p>
        <ol className="flex flex-col">
          {collections.map((c, i) => (
            <li key={c.slug} className="kinetic-word" data-index={i}>
              <Link
                href={`/colecoes/${c.slug}`}
                data-cursor="Ver"
                className="group flex items-baseline justify-between gap-6 no-underline"
              >
                <span className="landing-serif kinetic-label text-[clamp(52px,11vw,176px)] leading-[0.98] font-light">
                  {c.name}
                </span>
                <span className="kinetic-line hidden max-w-[22ch] text-right text-sm leading-relaxed text-[#D8D2C6] md:block">
                  {c.line}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
