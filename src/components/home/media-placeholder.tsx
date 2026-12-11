import { cn } from "@/lib/utils";

/** Painel claro com o desenho da marca, no lugar de um vídeo que ainda não foi enviado (PD-09). */
export function MediaPlaceholder({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("media-placeholder bg-photo absolute inset-0 overflow-hidden", className)}>
      <svg
        viewBox="0 0 120 44"
        className="absolute top-1/2 left-1/2 w-[62%] -translate-x-1/2 -translate-y-1/2 opacity-70"
      >
        <path d="M10 40 C20 8 100 8 110 40" fill="none" stroke="#D9D3C8" strokeWidth="0.5" />
        <path d="M30 40 C38 20 82 20 90 40" fill="none" stroke="#D9D3C8" strokeWidth="0.4" />
      </svg>
    </div>
  );
}
