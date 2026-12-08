"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import { formatBRL, splitInstallments } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ShippingEstimator } from "./shipping-estimator";

export type BuyVariant = { id: string; color: string; size: string; priceCents: number; stock: number };

/** Escolha de cor e tamanho + adicionar ao carrinho (LOJ-03, RN-01-002). */
export function BuyBox({
  variants,
  maxInstallments,
  stockAlert,
}: {
  variants: BuyVariant[];
  maxInstallments: number;
  stockAlert: React.ReactNode;
}) {
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0]!;
  const [color, setColor] = useState(firstAvailable.color);
  const sizes = variants.filter((v) => v.color === color);
  const [size, setSize] = useState(firstAvailable.size);
  const selected = sizes.find((v) => v.size === size) ?? sizes[0]!;
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const soldOut = selected.stock <= 0;
  const allSoldOut = variants.every((v) => v.stock <= 0);
  const installment = splitInstallments(selected.priceCents, maxInstallments)[0]!;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-2xl font-light">{formatBRL(selected.priceCents)}</p>
        {maxInstallments > 1 && (
          <p className="text-muted-foreground text-sm">
            ou até {maxInstallments}x de {formatBRL(installment)} no cartão
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-xs tracking-[0.2em] uppercase">Cor: {color}</legend>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <Option
              key={c}
              selected={c === color}
              onClick={() => {
                setColor(c);
                const next =
                  variants.find((v) => v.color === c && v.stock > 0) ?? variants.find((v) => v.color === c);
                if (next) setSize(next.size);
                setAdded(false);
              }}
            >
              {c}
            </Option>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 flex w-full justify-between text-xs tracking-[0.2em] uppercase">
          <span>Tamanho: {selected.size}</span>
          <Link href="/como-usar#medidas" className="tracking-normal normal-case underline">
            Guia de medidas
          </Link>
        </legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((v) => (
            <Option
              key={v.id}
              selected={v.id === selected.id}
              disabled={v.stock <= 0}
              onClick={() => {
                setSize(v.size);
                setAdded(false);
              }}
            >
              {v.size}
              {v.stock <= 0 && <span className="sr-only"> (esgotado)</span>}
            </Option>
          ))}
        </div>
      </fieldset>

      {soldOut ? (
        <>
          <Button disabled size="lg" className="w-full">
            Esgotado
          </Button>
          {allSoldOut && stockAlert}
        </>
      ) : (
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            add(selected.id);
            setAdded(true);
          }}
        >
          Adicionar ao carrinho
        </Button>
      )}
      {!soldOut && (
        <div className="border-border border-t pt-4">
          <p className="mb-2 text-xs tracking-[0.2em] uppercase">Calcular frete</p>
          <ShippingEstimator lines={[{ variantId: selected.id, quantity: 1 }]} />
        </div>
      )}
      <p role="status" className="min-h-5 text-sm">
        {added && (
          <>
            Adicionado.{" "}
            <Link
              href="/carrinho"
              className={cn(buttonVariants({ variant: "ghost" }), "h-auto min-h-0 px-0 underline")}
            >
              Ver carrinho
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

function Option({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "min-h-11 min-w-11 border px-4 text-sm",
        selected ? "border-foreground" : "border-border bg-surface",
        disabled && "text-muted-foreground line-through opacity-60",
      )}
    >
      {children}
    </button>
  );
}
