"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ShippingEstimator } from "@/components/loja/shipping-estimator";
import { VeilImage } from "@/components/loja/veil-image";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/cart-store";
import { formatBRL } from "@/lib/money";
import type { PricedCart } from "@/server/modules/pedidos/pricing";
import { priceCartAction } from "./actions";

const subscribe = () => () => {};

export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** Hook: carrinho recalculado pelo servidor sempre que as linhas mudam. */
export function usePricedCart() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const [cart, setCart] = useState<PricedCart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(lines);

  useEffect(() => {
    if (!hydrated) return;
    if (lines.length === 0) return;
    let cancelled = false;
    priceCartAction(lines)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setCart(res.cart);
          setError(null);
        } else setError(res.error);
      })
      .catch(() => !cancelled && setError("Não foi possível carregar o carrinho."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, key]);

  const empty: PricedCart = { lines: [], problems: [], subtotalCents: 0 };
  return { hydrated, lines, cart: hydrated && lines.length === 0 ? empty : cart, error };
}

export function CartView() {
  const { lines, cart, error } = usePricedCart();
  const { setQuantity, remove } = useCart();

  if (error) return <p className="text-danger mt-8">{error}</p>;
  if (!cart) return <p className="text-muted-foreground mt-8">Carregando…</p>;
  if (lines.length === 0)
    return (
      <div className="mt-12 flex flex-col items-center gap-4 text-center">
        <p className="text-muted-foreground">Seu carrinho está vazio.</p>
        <Link href="/veus" className={buttonVariants()}>
          Ver véus
        </Link>
      </div>
    );

  const problemOf = (id: string) => cart.problems.find((p) => p.variantId === id);
  const unavailable = cart.problems.filter((p) => p.kind === "unavailable");
  const blocked = cart.problems.length > 0;

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        {unavailable.length > 0 && (
          <div role="alert" className="border-danger text-danger mb-4 rounded-2xl border p-3 text-sm">
            {unavailable.length === 1
              ? "Um item não está mais disponível."
              : "Alguns itens não estão mais disponíveis."}{" "}
            <button
              type="button"
              className="underline"
              onClick={() => unavailable.forEach((p) => remove(p.variantId))}
            >
              Remover
            </button>
          </div>
        )}
        <ul className="divide-border border-border divide-y border-y">
          {cart.lines.map((l) => {
            const problem = problemOf(l.variantId);
            return (
              <li key={l.variantId} className="flex gap-4 py-4">
                <Link href={`/veus/${l.productSlug}`} className="w-20 shrink-0 sm:w-24">
                  <VeilImage src={l.imageUrl} alt={l.productName} sizes="96px" />
                </Link>
                <div className="flex flex-1 flex-col gap-1">
                  <Link href={`/veus/${l.productSlug}`}>{l.productName}</Link>
                  <span className="text-muted-foreground text-sm">{l.variantLabel}</span>
                  <span className="text-sm">{formatBRL(l.unitPriceCents)}</span>
                  {problem?.kind === "insufficient_stock" && (
                    <span className="text-danger text-xs">
                      {problem.available ? `Só temos ${problem.available} em estoque.` : "Esgotado."}
                    </span>
                  )}
                  <div className="mt-1 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Diminuir quantidade de ${l.productName}`}
                      className="border-border flex size-11 items-center justify-center rounded-full border"
                      onClick={() => setQuantity(l.variantId, l.quantity - 1)}
                      disabled={l.quantity <= 1}
                    >
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <span className="w-8 text-center" aria-label="Quantidade">
                      {l.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Aumentar quantidade de ${l.productName}`}
                      className="border-border flex size-11 items-center justify-center rounded-full border"
                      onClick={() => setQuantity(l.variantId, l.quantity + 1)}
                      disabled={l.quantity >= Math.min(MAX_QTY_PER_LINE, l.stock)}
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remover ${l.productName}`}
                      className="ml-auto flex size-11 items-center justify-center"
                      onClick={() => remove(l.variantId)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <span className="text-sm">{formatBRL(l.lineTotalCents)}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <aside className="border-border bg-surface flex h-fit flex-col gap-5 rounded-3xl border p-5">
        <div>
          <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Calcular entrega</h2>
          <ShippingEstimator lines={lines} />
        </div>
        <div className="border-border flex justify-between border-t pt-4">
          <span>Subtotal</span>
          <span>{formatBRL(cart.subtotalCents)}</span>
        </div>
        <p className="text-muted-foreground text-xs">
          Frete e embalagem de presente são escolhidos no checkout.
        </p>
        {blocked ? (
          <span
            className={buttonVariants({ className: "pointer-events-none w-full opacity-50" })}
            aria-disabled
          >
            Ajuste o carrinho para continuar
          </span>
        ) : (
          <Link href="/checkout" className={buttonVariants({ size: "lg", className: "w-full" })}>
            Finalizar compra
          </Link>
        )}
      </aside>
    </div>
  );
}
