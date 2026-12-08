"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { saveProductAction } from "../actions";

type Product = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  careInstructions: string;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
};

export function ProductForm({
  categories,
  product,
}: {
  categories: { id: string; name: string }[];
  product?: Product;
}) {
  const [form, setForm] = useState({
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    careInstructions: product?.careInstructions ?? "",
    seoTitle: product?.seoTitle ?? "",
    seoDescription: product?.seoDescription ?? "",
    isPublished: product?.isPublished ?? false,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveProductAction(product?.id ?? null, form);
          setMsg(r?.ok ? "Salvo." : (r?.message ?? null));
        });
      }}
    >
      <Label>
        Coleção
        <select
          className="border-border bg-surface h-11 border px-2"
          value={form.categoryId}
          onChange={set("categoryId")}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Label>
      <Label>
        Nome
        <Input value={form.name} onChange={set("name")} required />
      </Label>
      {product && (
        <Label>
          Endereço na loja (slug)
          <Input value={form.slug} onChange={set("slug")} />
          <span className="text-muted-foreground text-xs">
            Se mudar, o endereço antigo redireciona para o novo.
          </span>
        </Label>
      )}
      <Label>
        Descrição
        <Textarea className="min-h-32" value={form.description} onChange={set("description")} />
      </Label>
      <Label>
        Como cuidar
        <Textarea value={form.careInstructions} onChange={set("careInstructions")} />
      </Label>
      <details>
        <summary className="cursor-pointer text-sm">Aparência no Google (opcional)</summary>
        <div className="mt-3 flex flex-col gap-4">
          <Label>
            Título (até 70)
            <Input maxLength={70} value={form.seoTitle} onChange={set("seoTitle")} />
          </Label>
          <div className="border-border bg-background border p-3" aria-label="Prévia no Google">
            <p className="text-muted-foreground text-xs">
              durvaveus.com.br › veus › {form.slug || "novo-veu"}
            </p>
            <p className="text-[#1a0dab]">
              {(form.seoTitle || form.name || "Nome do véu") + " | Durva Véus"}
            </p>
            <p className="text-muted-foreground text-sm">
              {(form.seoDescription || form.description || "Descrição do véu").slice(0, 160)}
            </p>
          </div>
          <Label>
            Descrição (até 160)
            <Textarea maxLength={160} value={form.seoDescription} onChange={set("seoDescription")} />
          </Label>
        </div>
      </details>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={form.isPublished}
          onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
        />
        Publicado na loja
      </label>
      <p role="status" className="min-h-5 text-sm">
        {msg}
      </p>
      <Button type="submit" disabled={pending} className="self-start">
        Salvar
      </Button>
    </form>
  );
}
