"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { deleteAccountAction, setNewsletterAction, updateProfileAction } from "../actions";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [form, setForm] = useState({ name, phone });
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await updateProfileAction(form);
          setMsg(r.ok ? "Dados salvos." : r.message);
        });
      }}
    >
      <Label>
        Nome completo
        <Input
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </Label>
      <Label>
        Celular com DDD
        <Input
          type="tel"
          autoComplete="tel-national"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </Label>
      <p role="status" className="min-h-5 text-sm">
        {msg}
      </p>
      <Button type="submit" variant="outline" disabled={pending} className="self-start">
        Salvar
      </Button>
    </form>
  );
}

export function NewsletterToggle({ initial }: { initial: boolean }) {
  const [checked, setChecked] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={pending}
        onChange={(e) => {
          const v = e.target.checked;
          setChecked(v);
          start(async () => {
            await setNewsletterAction(v);
          });
        }}
      />
      Receber novidades e lançamentos por e-mail
    </label>
  );
}

export function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!open)
    return (
      <Button variant="danger" className="px-0" onClick={() => setOpen(true)}>
        Quero excluir minha conta
      </Button>
    );
  return (
    <form
      className="border-danger flex flex-col gap-4 rounded-2xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await deleteAccountAction({ confirm, password });
          if (!r.ok) return setMsg(r.message);
          router.push("/");
          router.refresh();
        });
      }}
    >
      <Label>
        Digite EXCLUIR para confirmar
        <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Label>
      <Label>
        Sua senha
        <Input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Label>
      <p role="alert" className="text-danger min-h-5 text-sm">
        {msg}
      </p>
      <div className="flex gap-3">
        <Button type="submit" disabled={pending || confirm !== "EXCLUIR"}>
          Excluir definitivamente
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
