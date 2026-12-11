"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartDrawer } from "@/lib/cart-drawer-store";
import { CartCount } from "./cart-count";

/** Ícone da sacola: abre o carrinho lateral. Sem JavaScript, é um link para /carrinho. */
export function CartButton() {
  const show = useCartDrawer((s) => s.show);
  return (
    <Link
      href="/carrinho"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        show();
      }}
      className="hover:bg-muted relative flex size-11 items-center justify-center rounded-full"
    >
      <ShoppingBag className="size-5" strokeWidth={1.4} aria-hidden />
      <CartCount />
    </Link>
  );
}
