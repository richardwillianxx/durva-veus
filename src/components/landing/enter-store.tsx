"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

/**
 * Cena 6: o arco cresce até cobrir a tela e a loja abre. Sem movimento (preferência da pessoa),
 * ou com Ctrl/Cmd/botão do meio, é um link comum.
 */
export function EnterStore({ href = "/veus", children }: { href?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  return (
    <>
      <a
        ref={linkRef}
        href={href}
        data-cursor="Loja"
        className="landing-btn landing-btn-light"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          e.preventDefault();
          router.prefetch(href);
          const r = linkRef.current?.getBoundingClientRect();
          if (r) {
            document.documentElement.style.setProperty("--enter-x", `${r.left + r.width / 2}px`);
            document.documentElement.style.setProperty("--enter-y", `${r.top + r.height / 2}px`);
          }
          setOpening(true);
          window.setTimeout(() => router.push(href), 720);
        }}
      >
        {children}
      </a>
      {opening && (
        <div aria-hidden="true" data-testid="enter-overlay" className="enter-overlay fixed inset-0 z-[60]" />
      )}
    </>
  );
}
