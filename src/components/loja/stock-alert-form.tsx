"use client";

import { useState, useTransition } from "react";
import { createStockAlertAction } from "@/app/(loja)/veus/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Avise-me quando voltar (RN-07-004): caixa de consentimento desmarcada por padrão. */
export function StockAlertForm({ productId }: { productId: string }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  if (done) return <p className="text-sm">Pronto! Avisaremos por e-mail quando este véu voltar.</p>;
  return (
    <form
      className="border-border bg-surface flex flex-col gap-3 border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createStockAlertAction({ productId, email, consent });
          if (r.ok) setDone(true);
          else setMsg(r.message);
        });
      }}
    >
      <p className="text-sm font-medium">Avise-me quando voltar</p>
      <label htmlFor="aviseme-email" className="sr-only">
        E-mail
      </label>
      <Input
        id="aviseme-email"
        type="email"
        autoComplete="email"
        placeholder="Seu e-mail"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label className="flex items-start gap-2 text-xs">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        Aceito receber um e-mail quando este véu voltar ao estoque.
      </label>
      <p role="alert" className="text-danger text-xs">
        {msg}
      </p>
      <Button type="submit" variant="outline" disabled={pending || !consent}>
        Avisar-me
      </Button>
    </form>
  );
}
