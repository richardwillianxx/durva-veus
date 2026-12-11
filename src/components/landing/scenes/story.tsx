"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { pinnedProgress, stepForProgress, STORY_STEPS, veilPose } from "@/lib/landing/sequence";
import { useExperienceMode } from "../use-experience-mode";
import { VeilStage, type VeilStageHandle } from "../veil/veil-stage";

/**
 * Cenas 1–3 (especificação §3): o véu flutua, gira e cai, e a câmera se aproxima da renda,
 * enquanto a seção fica presa à tela. Todo o texto está no HTML; a rolagem só escolhe a etapa.
 */
export function Story() {
  const mode = useExperienceMode();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<VeilStageHandle | null>(null);
  const [active, setActive] = useState(true);
  const onReady = useCallback((h: VeilStageHandle | null) => {
    veilRef.current = h;
  }, []);

  // rolagem → etapa e pose do véu (sem re-renderizar o React a cada quadro)
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const p = pinnedProgress(r.top, r.height, window.innerHeight);
      stage.dataset.step = String(stepForProgress(p, STORY_STEPS));
      stage.style.setProperty("--p", p.toFixed(4));
      veilRef.current?.setPose(veilPose(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const io = new IntersectionObserver(([e]) => setActive(!!e?.isIntersecting), { rootMargin: "10% 0px" });
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
    };
  }, []);

  // cursor (notebook) ou inclinação do aparelho (Android). No iOS não pedimos permissão (especificação §8).
  useEffect(() => {
    if (mode === "full") {
      const onMove = (e: PointerEvent) => {
        veilRef.current?.setPointer(
          (e.clientX / window.innerWidth) * 2 - 1,
          1 - (e.clientY / window.innerHeight) * 2,
          1,
        );
      };
      const onLeave = () => veilRef.current?.setPointer(0, 0, 0);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    }
    if (mode === "mobile" && typeof window.DeviceOrientationEvent !== "undefined") {
      const needsPermission =
        typeof (window.DeviceOrientationEvent as unknown as { requestPermission?: unknown })
          .requestPermission === "function";
      if (needsPermission) return;
      const onTilt = (e: DeviceOrientationEvent) => {
        const x = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 30));
        const y = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 30));
        veilRef.current?.setPointer(x, -y, 0.8);
      };
      window.addEventListener("deviceorientation", onTilt);
      return () => window.removeEventListener("deviceorientation", onTilt);
    }
  }, [mode]);

  return (
    <section ref={sectionRef} aria-label="O véu" className="story relative bg-[#0F0906] text-[#F6F2EA]">
      <div ref={stageRef} data-step="0" className="story-stage sticky top-0 h-dvh overflow-hidden">
        <div aria-hidden="true" className="story-glow absolute inset-0" />
        <VeilStage mode={mode} onReady={onReady} active={active} />
        <div
          aria-hidden="true"
          className="story-scrim pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
        />

        <div className="story-step story-step-0 absolute inset-x-0 bottom-[9vh] z-10 flex flex-col items-center gap-6 px-6 text-center">
          <p className="text-[11px] tracking-[0.45em] text-[#C9D1C5] uppercase">
            Véus para missa · noiva · primeira comunhão
          </p>
          <h1 className="landing-serif hero-title max-w-[14ch] text-[clamp(44px,7vw,104px)] leading-[0.95] font-light">
            <span>Delicadeza</span> <span>para</span> <span>os</span> <span>momentos</span>{" "}
            <em className="text-[#C9D1C5]">
              <span>de</span> <span>fé</span>
            </em>
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/veus" data-cursor="Loja" className="landing-btn landing-btn-light">
              Entrar na loja
            </Link>
            <a
              href="#colecoes"
              className="text-xs tracking-[0.3em] uppercase underline-offset-8 hover:underline"
            >
              Ver coleções
            </a>
          </div>
          <span aria-hidden="true" className="scroll-cue mt-2 block h-12 w-px bg-[#F6F2EA]" />
        </div>

        <div className="story-step story-step-1 absolute top-1/2 left-[6vw] z-10 max-w-md -translate-y-1/2">
          <p className="mb-4 text-[11px] tracking-[0.45em] text-[#C9D1C5] uppercase">Tule</p>
          <h2 className="landing-serif text-[clamp(36px,5vw,72px)] leading-[1.02] font-light">
            Leve como <em className="text-[#C9D1C5]">uma oração</em>
          </h2>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-[#D8D2C6]">
            Um véu que cai com suavidade e acompanha cada gesto, da entrada na igreja ao último amém.
          </p>
        </div>

        <div className="story-step story-step-2 absolute right-[6vw] bottom-[10vh] z-10 max-w-md text-right">
          <p className="mb-4 text-[11px] tracking-[0.45em] text-[#C9D1C5] uppercase">Renda</p>
          <h2 className="landing-serif text-[clamp(36px,5vw,72px)] leading-[1.02] font-light">
            Cada detalhe, <em className="text-[#C9D1C5]">um cuidado</em>
          </h2>
          <p className="mt-6 ml-auto max-w-sm text-base leading-relaxed text-[#D8D2C6]">
            Escolhemos peça por peça e conferimos cada borda antes de embalar.
          </p>
        </div>
      </div>
    </section>
  );
}
