"use client";

/** Envia a foto direto ao R2 pela URL assinada e devolve a URL pública. */
export async function uploadImage(file: File, kind: "product" | "review"): Promise<string> {
  const res = await fetch("/api/uploads/assinar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, contentType: file.type, size: file.size }),
  });
  const data = (await res.json()) as { uploadUrl?: string; publicUrl?: string; title?: string };
  if (!res.ok || !data.uploadUrl || !data.publicUrl)
    throw new Error(data.title ?? "Não foi possível enviar a foto.");
  const put = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: { "content-type": file.type },
    body: file,
  });
  if (!put.ok) throw new Error("Não foi possível enviar a foto.");
  return data.publicUrl;
}
