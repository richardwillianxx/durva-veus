"use client";

import Link from "next/link";
import { Check, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { usePricedCart } from "@/app/(loja)/carrinho/cart-view";
import { buttonVariants } from "@/components/ui/button";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/cart-store";
import { useCartDrawer } from "@/lib/cart-drawer-store";
import { formatBRL } from "@/lib/money";
import { cn } from "@/lib/utils";
import { VeilImage } from "./veil-image";

/**
 * Carrinho lateral (LOJ-04): abre ao adicionar um véu ou pelo ícone da sacola.
 * Usa `<dialog>` nativo (foco preso, Esc fecha). Preços e subtotal vêm do servidor (RN-02-001).
 */
export function CartDrawer() {
  const open = useCartDrawer((s) => s.open);
  if (!open) return null;
  return <DrawerDialog />;
}

function DrawerDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const justAdded = useCartDrawer((s) => s.justAdded);
  const hide = useCartDrawer((s) => s.hide);
  const { lines, cart, error } = usePricedCart();
  const { setQuantity, remove } = useCart();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  const empty = lines.length === 0;

  return (
    <dialog
      ref={ref}
      aria-labelledby="sacola-titulo"
      onClose={hide}
      onCancel={(e) => {
        e.preventDefault();
        hide();
      }}
      onClick={(e) => {
        if (e.target === ref.current) hide(); // clique fora do painel
      }}
      className="cart-drawer bg-surface text-foreground fixed inset-y-0 right-0 left-auto m-0 flex h-dvh max-h-none w-full max-w-md flex-col p-0 sm:inset-y-3 sm:right-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-3xl"
    >
      <div className="border-border flex items-center justify-between border-b py-4 pr-3 pl-6">
        <h2 id="sacola-titulo" className="font-display text-3xl">
          Carrinho
        </h2>
        <button
          type="button"
          onClick={hide}
          aria-label="Fechar carrinho"
          className="hover:bg-muted flex size-11 items-center justify-center rounded-full"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      {justAdded && !empty && (
        <p
          role="status"
          className="bg-accent-soft text-accent-strong mx-6 mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm"
        >
          <Check className="size-4" aria-hidden /> Adicionado ao carrinho
        </p>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {empty ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
            <p className="text-muted-foreground">Seu carrinho está vazio.</p>
            <Link href="/veus" onClick={hide} className={buttonVariants()}>
              Ver véus
            </Link>
          </div>
        ) : error ? (
          <p className="text-danger">{error}</p>
        ) : !cart ? (
          <p className="text-muted-foreground">Carregando…</p>
        ) : (
          <ul className="flex flex-col gap-5">
            {cart.lines.map((l) => (
              <li key={l.variantId} className="flex gap-4">
                <Link href={`/veus/${l.productSlug}`} onClick={hide} className="w-20 shrink-0">
                  <VeilImage src={l.imageUrl} alt={l.productName} sizes="80px" className="rounded-xl" />
                </Link>
                <div className="flex flex-1 flex-col gap-1">
                  <Link href={`/veus/${l.productSlug}`} onClick={hide} className="leading-snug">
                    {l.productName}
                  </Link>
                  <span className="text-muted-foreground text-sm">{l.variantLabel}</span>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <div className="border-border flex items-center rounded-full border">
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${l.productName}`}
                        className="flex size-10 items-center justify-center rounded-full disabled:opacity-40"
                        onClick={() => setQuantity(l.variantId, l.quantity - 1)}
                        disabled={l.quantity <= 1}
                      >
                        <Minus className="size-3.5" aria-hidden />
                      </button>
                      <span className="w-6 text-center text-sm" aria-label="Quantidade">
                        {l.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${l.productName}`}
                        className="flex size-10 items-center justify-center rounded-full disabled:opacity-40"
                        onClick={() => setQuantity(l.variantId, l.quantity + 1)}
                        disabled={l.quantity >= Math.min(MAX_QTY_PER_LINE, l.stock)}
                      >
                        <Plus className="size-3.5" aria-hidden />
                      </button>
                    </div>
                    <span className="text-sm">{formatBRL(l.lineTotalCents)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(l.variantId)}
                    className="text-muted-foreground self-start text-xs underline"
                  >
                    Remover
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!empty && cart && (
        <div className="border-border flex flex-col gap-3 border-t px-6 py-5">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatBRL(cart.subtotalCents)}</span>
          </div>
          <p className="text-muted-foreground text-xs">Frete e embalagem de presente no próximo passo.</p>
          {cart.problems.length > 0 ? (
            <Link href="/carrinho" onClick={hide} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
              Revisar carrinho
            </Link>
          ) : (
            <Link href="/checkout" onClick={hide} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
              Finalizar compra
            </Link>
          )}
          <div className="flex justify-between text-sm">
            <button type="button" onClick={hide} className="min-h-11 underline">
              Continuar comprando
            </button>
            <Link href="/carrinho" onClick={hide} className="flex min-h-11 items-center underline">
              Ver carrinho completo
            </Link>
          </div>
        </div>
      )}
    </dialog>
  );
}
