"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatBRL } from "@/lib/money";
import { adjustStockAction, saveVariantAction } from "../actions";

type Variant = {
  id: string;
  color: string;
  size: string;
  sku: string;
  priceCents: number;
  stock: number;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  isActive: boolean;
};

/** Preço digitado em reais → centavos (sem ponto flutuante). */
function toCents(v: string): number | null {
  const m = /^\s*(\d{1,6})(?:[.,](\d{1,2}))?\s*$/.exec(v);
  return m ? Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0")) : null;
}
const centsToInput = (c: number) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")}`;

export function VariantsEditor({ productId, variants }: { productId: string; variants: Variant[] }) {
  return (
    <div className="flex flex-col gap-6">
      {variants.map((v) => (
        <VariantRow key={v.id} productId={productId} variant={v} />
      ))}
      <details className="border-border border-t pt-4">
        <summary className="cursor-pointer text-sm font-medium">+ Nova variação</summary>
        <div className="mt-4">
          <VariantForm productId={productId} />
        </div>
      </details>
    </div>
  );
}

function VariantRow({ productId, variant }: { productId: string; variant: Variant }) {
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("Venda presencial");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="border-border flex flex-col gap-3 border-b pb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-medium">
          {variant.color} · {variant.size}{" "}
          <span className="text-muted-foreground text-xs">({variant.sku})</span>
        </span>
        <span className="text-sm">
          {formatBRL(variant.priceCents)} · <strong>{variant.stock}</strong> em estoque{" "}
          {!variant.isActive && "· inativa"}
        </span>
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await adjustStockAction(productId, {
              variantId: variant.id,
              delta: Number(delta),
              reason,
            });
            setMsg(r.ok ? "Estoque ajustado." : r.message);
            if (r.ok) setDelta("");
          });
        }}
      >
        <Label className="w-28">
          Ajustar (+/−)
          <Input
            inputMode="numeric"
            value={delta}
            onChange={(e) => setDelta(e.target.value.replace(/[^\d-]/g, ""))}
            placeholder="-1"
          />
        </Label>
        <Label className="min-w-48 flex-1">
          Motivo
          <Input value={reason} onChange={(e) => setReason(e.target.value)} />
        </Label>
        <Button type="submit" variant="outline" disabled={pending || !delta || delta === "-"}>
          Ajustar estoque
        </Button>
      </form>
      <details>
        <summary className="cursor-pointer text-xs underline">Editar preço, medidas e situação</summary>
        <div className="mt-3">
          <VariantForm productId={productId} variant={variant} />
        </div>
      </details>
      <p role="status" className="text-sm">
        {msg}
      </p>
    </div>
  );
}

function VariantForm({ productId, variant }: { productId: string; variant?: Variant }) {
  const [f, setF] = useState({
    color: variant?.color ?? "",
    size: variant?.size ?? "",
    sku: variant?.sku ?? "",
    price: variant ? centsToInput(variant.priceCents) : "",
    initialStock: "0",
    weightGrams: String(variant?.weightGrams ?? 150),
    lengthCm: String(variant?.lengthCm ?? 25),
    widthCm: String(variant?.widthCm ?? 20),
    heightCm: String(variant?.heightCm ?? 3),
    isActive: variant?.isActive ?? true,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });
  return (
    <form
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        const priceCents = toCents(f.price);
        if (priceCents === null) return setMsg("Preço inválido. Use o formato 189,90.");
        start(async () => {
          const r = await saveVariantAction(productId, {
            id: variant?.id,
            color: f.color,
            size: f.size,
            sku: f.sku,
            priceCents,
            initialStock: variant ? undefined : Number(f.initialStock) || 0,
            weightGrams: Number(f.weightGrams),
            lengthCm: Number(f.lengthCm),
            widthCm: Number(f.widthCm),
            heightCm: Number(f.heightCm),
            isActive: f.isActive,
          });
          setMsg(r.ok ? "Salvo." : r.message);
        });
      }}
    >
      <Label>
        Cor
        <Input value={f.color} onChange={set("color")} required />
      </Label>
      <Label>
        Tamanho
        <Input value={f.size} onChange={set("size")} required />
      </Label>
      <Label>
        SKU
        <Input value={f.sku} onChange={set("sku")} required />
      </Label>
      <Label>
        Preço (R$)
        <Input inputMode="decimal" value={f.price} onChange={set("price")} placeholder="189,90" required />
      </Label>
      {!variant && (
        <Label>
          Estoque inicial
          <Input inputMode="numeric" value={f.initialStock} onChange={set("initialStock")} />
        </Label>
      )}
      <Label>
        Peso (g)
        <Input inputMode="numeric" value={f.weightGrams} onChange={set("weightGrams")} />
      </Label>
      <Label>
        Compr. (cm)
        <Input inputMode="numeric" value={f.lengthCm} onChange={set("lengthCm")} />
      </Label>
      <Label>
        Largura (cm)
        <Input inputMode="numeric" value={f.widthCm} onChange={set("widthCm")} />
      </Label>
      <Label>
        Altura (cm)
        <Input inputMode="numeric" value={f.heightCm} onChange={set("heightCm")} />
      </Label>
      <label className="col-span-2 flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.isActive}
          onChange={(e) => setF({ ...f, isActive: e.target.checked })}
        />{" "}
        Ativa na loja
      </label>
      <div className="col-span-2 flex items-center gap-3 sm:col-span-4">
        <Button type="submit" variant="outline" disabled={pending}>
          {variant ? "Salvar variação" : "Criar variação"}
        </Button>
        <span role="status" className="text-sm">
          {msg}
        </span>
      </div>
    </form>
  );
}
