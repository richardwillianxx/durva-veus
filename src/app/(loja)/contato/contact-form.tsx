"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { sendContactAction } from "./actions";

export function ContactForm({ turnstileSiteKey }: { turnstileSiteKey: string }) {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [token, setToken] = useState<string | undefined>();
  const [msg, setMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  if (sent) return <p>Mensagem enviada! Responderemos no seu e-mail.</p>;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await sendContactAction({ ...f, turnstileToken: token });
          if (r.ok) setSent(true);
          else setMsg(r.message);
        });
      }}
    >
      <Label>
        Nome
        <Input
          autoComplete="name"
          required
          value={f.name}
          onChange={(e) => setF({ ...f, name: e.target.value })}
        />
      </Label>
      <Label>
        E-mail
        <Input
          type="email"
          autoComplete="email"
          required
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />
      </Label>
      <Label>
        Mensagem
        <Textarea
          className="min-h-32"
          required
          value={f.message}
          onChange={(e) => setF({ ...f, message: e.target.value })}
        />
      </Label>
      {turnstileSiteKey && (
        <Turnstile siteKey={turnstileSiteKey} options={{ language: "pt-BR" }} onSuccess={setToken} />
      )}
      <p role="alert" className="text-danger min-h-5 text-sm">
        {msg}
      </p>
      <Button type="submit" disabled={pending} className="self-start">
        Enviar
      </Button>
    </form>
  );
}
