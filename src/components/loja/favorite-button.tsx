"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleFavoriteAction } from "@/app/(loja)/veus/[slug]/actions";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  productId,
  initial,
  slug,
}: {
  productId: string;
  initial: boolean;
  slug: string;
}) {
  const router = useRouter();
  const [fav, setFav] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      disabled={pending}
      className="border-border bg-surface hover:border-foreground flex size-11 items-center justify-center rounded-full border transition-colors"
      onClick={() =>
        start(async () => {
          const r = await toggleFavoriteAction(productId);
          if (!r.ok && r.needsLogin) return router.push(`/entrar?voltar=/veus/${slug}`);
          if (r.ok) setFav(r.favorite);
        })
      }
    >
      <Heart className={cn("size-5", fav && "fill-accent text-accent")} aria-hidden />
    </button>
  );
}
