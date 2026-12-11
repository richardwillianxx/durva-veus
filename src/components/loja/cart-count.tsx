"use client";

import { useSyncExternalStore } from "react";
import { cartCount, useCart } from "@/lib/cart-store";

const subscribe = () => () => {};

export function CartCount() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const count = useCart((s) => cartCount(s.lines));
  const shown = hydrated ? count : 0;
  return (
    <>
      <span className="sr-only">Carrinho{shown ? `, ${shown} ${shown === 1 ? "item" : "itens"}` : ""}</span>
      {shown > 0 && (
        <span
          aria-hidden
          className="bg-foreground absolute top-1 right-0.5 flex size-[18px] items-center justify-center rounded-full text-[0.65rem] text-white"
        >
          {shown}
        </span>
      )}
    </>
  );
}
