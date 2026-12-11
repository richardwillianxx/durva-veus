"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/** Atualiza a página enquanto o pagamento está pendente (até 40 minutos). */
export function StatusPoller({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const started = Date.now();
    const id = setInterval(() => {
      if (Date.now() - started > 40 * 60_000) return clearInterval(id);
      router.refresh();
    }, 5000);
    return () => clearInterval(id);
  }, [active, router]);
  return null;
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }}
    >
      {copied ? "Código copiado" : "Copiar código Pix"}
    </Button>
  );
}

export function ReturnRequest({
  orderId,
  token,
  deadline,
}: {
  orderId: string;
  token: string | null;
  deadline: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  return (
    <section className="border-border bg-surface mt-8 rounded-3xl border p-5">
      <h2 className="text-sm font-medium">Desistir da compra</h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Você pode desistir até {deadline}, com reembolso integral, incluindo o frete (CDC, art. 49).
      </p>
      {!open ? (
        <Button variant="outline" className="mt-3" onClick={() => setOpen(true)}>
          Quero desistir
        </Button>
      ) : (
        <form
          className="mt-3 flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            const { requestReturnAction } = await import("./actions");
            const r = await requestReturnAction({ orderId, token, reason: reason || undefined });
            setPending(false);
            if (!r.ok) return setMsg(r.message);
            router.refresh();
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm">
            Motivo (opcional)
            <textarea
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="border-border bg-background min-h-20 rounded-2xl border p-2"
            />
          </label>
          <p role="alert" className="text-danger text-sm">
            {msg}
          </p>
          <Button type="submit" disabled={pending} className="self-start">
            Confirmar desistência
          </Button>
        </form>
      )}
    </section>
  );
}

export function ReviewForm({
  orderId,
  productId,
  productName,
  token,
}: {
  orderId: string;
  productId: string;
  productName: string;
  token: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  if (done) return <p className="text-sm">Obrigada! Sua avaliação aparece no site depois de aprovada.</p>;
  if (!open)
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        Avaliar {productName}
      </Button>
    );
  return (
    <form
      className="border-border bg-surface flex flex-col gap-3 rounded-2xl border p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setMsg(null);
        try {
          const { uploadImage } = await import("@/lib/upload-client");
          const photoUrl = file ? await uploadImage(file, "review") : undefined;
          const { submitReviewAction } = await import("./actions");
          const r = await submitReviewAction(
            { orderId, productId, rating, text, photoUrl, publishConsent: consent },
            token,
          );
          if (r.ok) setDone(true);
          else setMsg(r.message);
        } catch (err) {
          setMsg((err as Error).message);
        } finally {
          setPending(false);
        }
      }}
    >
      <fieldset>
        <legend className="mb-1 text-sm">Nota</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={rating === n}
              aria-label={`${n} estrelas`}
              onClick={() => setRating(n)}
              className={`size-11 border ${rating >= n ? "border-accent bg-accent text-white" : "border-border"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm">
        Comentário
        <textarea
          required
          minLength={10}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="border-border bg-background min-h-24 rounded-2xl border p-2"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Foto (opcional, até 5 MB)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className="flex items-start gap-2 text-xs">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        Autorizo publicar a avaliação com meu primeiro nome, a inicial do sobrenome e a foto. Posso pedir a
        remoção quando quiser.
      </label>
      <p role="alert" className="text-danger text-sm">
        {msg}
      </p>
      <Button type="submit" disabled={pending || !consent} className="self-start">
        {pending ? "Enviando…" : "Enviar avaliação"}
      </Button>
    </form>
  );
}
