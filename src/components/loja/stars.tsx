import { Star } from "lucide-react";

export function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={label ?? `${value} de 5 estrelas`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={n <= Math.round(value) ? "fill-accent text-accent size-4" : "text-border size-4"}
        />
      ))}
    </span>
  );
}
