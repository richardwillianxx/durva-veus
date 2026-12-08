import Image from "next/image";
import { cn } from "@/lib/utils";

/** Foto do véu; sem foto cadastrada, mostra o desenho neutro da marca. */
export function VeilImage({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative aspect-[4/5] overflow-hidden bg-[#EFEFEA]", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <svg
          viewBox="0 0 120 150"
          role="img"
          aria-label={alt}
          className="absolute inset-0 m-auto h-1/2 w-1/2"
        >
          <path d="M20 120 C25 30 95 30 100 120" fill="none" stroke="#6E7F6A" strokeWidth="2" />
          <path d="M38 120 C42 60 78 60 82 120" fill="none" stroke="#2E2E2E" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}
