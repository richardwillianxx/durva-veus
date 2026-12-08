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
    <section className="border-border bg-surface mt-8 border p-5">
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
              className="border-border bg-background min-h-20 border p-2"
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
