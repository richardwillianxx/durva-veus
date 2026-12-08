"use client";

import { useState, useTransition } from "react";
import { VeilImage } from "@/components/loja/veil-image";
import { uploadImage } from "@/lib/upload-client";
import { addImageAction, coverImageAction, removeImageAction } from "../actions";

export function ImagesEditor({
  productId,
  productName,
  images,
}: {
  productId: string;
  productName: string;
  images: { id: string; url: string; altText: string }[];
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-4">
      {images.length === 0 && (
        <p className="text-muted-foreground text-sm">Sem fotos. A primeira foto é a capa.</p>
      )}
      <ul className="grid grid-cols-3 gap-3">
        {images.map((img, i) => (
          <li key={img.id} className="flex flex-col gap-1">
            <VeilImage src={img.url} alt={img.altText} sizes="150px" />
            <div className="flex justify-between text-xs">
              {i === 0 ? (
                <span>Capa</span>
              ) : (
                <button
                  type="button"
                  className="underline"
                  onClick={() => start(async () => void (await coverImageAction(img.id, productId)))}
                >
                  Usar como capa
                </button>
              )}
              <button
                type="button"
                className="text-danger underline"
                onClick={() => start(async () => void (await removeImageAction(img.id)))}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>
      <label className="flex flex-col gap-1.5 text-sm">
        Adicionar fotos (JPG, PNG ou WebP, até 10 MB)
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          disabled={pending}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            start(async () => {
              try {
                for (const f of files) {
                  const url = await uploadImage(f, "product");
                  const r = await addImageAction(productId, url, productName);
                  if (!r.ok) throw new Error(r.message);
                }
                setMsg(files.length ? "Fotos enviadas." : null);
              } catch (err) {
                setMsg((err as Error).message);
              }
            });
          }}
        />
      </label>
      {pending && <p className="text-sm">Enviando…</p>}
      <p role="status" className="text-sm">
        {msg}
      </p>
    </div>
  );
}
