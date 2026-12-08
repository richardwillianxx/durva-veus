import { cn } from "@/lib/utils";

/** Logo Minimalista: linha dupla em forma de véu sobre "DURVA" (docs/10-design/design-system.md). */
export function Logo({ className, showSymbol = true }: { className?: string; showSymbol?: boolean }) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none", className)}>
      {showSymbol && (
        <svg width="48" height="16" viewBox="0 0 120 44" aria-hidden="true" className="mb-0.5">
          <path d="M10 40 C20 8 100 8 110 40" fill="none" stroke="#6E7F6A" strokeWidth="3" />
          <path d="M30 40 C38 20 82 20 90 40" fill="none" stroke="#2E2E2E" strokeWidth="2" />
        </svg>
      )}
      <span className="pl-[0.3em] text-xl font-light tracking-[0.3em]">DURVA</span>
      <span className="sr-only">Véus</span>
    </span>
  );
}
