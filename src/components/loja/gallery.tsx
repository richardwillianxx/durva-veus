"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { VeilImage } from "./veil-image";

export function Gallery({ images, name }: { images: { url: string; altText: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  return (
    <div className="flex flex-col gap-3">
      <VeilImage
        src={current?.url ?? null}
        alt={current?.altText ?? name}
        sizes="(min-width: 1024px) 50vw, 100vw"
        priority
      />
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto" aria-label="Fotos do véu">
          {images.map((img, i) => (
            <li key={img.url} className="w-20 shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver foto ${i + 1} de ${images.length}`}
                aria-current={i === active}
                className={cn(
                  "block w-full border",
                  i === active ? "border-foreground" : "border-transparent",
                )}
              >
                <VeilImage src={img.url} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
