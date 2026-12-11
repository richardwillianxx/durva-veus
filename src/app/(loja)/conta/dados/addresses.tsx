"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { UFS } from "@/lib/validation";
import { deleteAddressAction, saveAddressAction, setDefaultAddressAction } from "../actions";

type Address = {
  id: string;
  recipientName: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  district: string;
  city: string;
  state: string;
  isDefault: boolean;
};
const empty = {
  recipientName: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

export function AddressBook({ addresses }: { addresses: Address[] }) {
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });
  return (
    <div className="flex flex-col gap-4">
      {addresses.length === 0 && <p className="text-muted-foreground text-sm">Nenhum endereço salvo.</p>}
      <ul className="flex flex-col gap-3">
        {addresses.map((a) => (
          <li key={a.id} className="border-border bg-surface rounded-2xl border p-3 text-sm">
            <p>
              {a.recipientName} {a.isDefault && <span className="text-accent-strong text-xs">(padrão)</span>}
            </p>
            <p className="text-muted-foreground">
              {a.street}, {a.number} {a.complement ?? ""} — {a.district}, {a.city}/{a.state} · {a.zipCode}
            </p>
            <div className="mt-2 flex gap-4">
              {!a.isDefault && (
                <button
                  type="button"
                  className="underline"
                  onClick={() => start(async () => void (await setDefaultAddressAction(a.id)))}
                >
                  Usar como padrão
                </button>
              )}
              <button
                type="button"
                className="text-danger underline"
                onClick={() => start(async () => void (await deleteAddressAction(a.id)))}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>
      {adding ? (
        <form
          className="grid grid-cols-2 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await saveAddressAction(f);
              if (!r.ok) return setMsg(r.message);
              setF(empty);
              setAdding(false);
              setMsg(null);
            });
          }}
        >
          <Label className="col-span-2">
            Quem recebe
            <Input value={f.recipientName} onChange={set("recipientName")} />
          </Label>
          <Label>
            CEP
            <Input inputMode="numeric" value={f.zipCode} onChange={set("zipCode")} />
          </Label>
          <Label>
            Número
            <Input value={f.number} onChange={set("number")} />
          </Label>
          <Label className="col-span-2">
            Rua
            <Input value={f.street} onChange={set("street")} />
          </Label>
          <Label>
            Complemento
            <Input value={f.complement} onChange={set("complement")} />
          </Label>
          <Label>
            Bairro
            <Input value={f.district} onChange={set("district")} />
          </Label>
          <Label>
            Cidade
            <Input value={f.city} onChange={set("city")} />
          </Label>
          <Label>
            Estado
            <select
              className="border-border bg-surface h-11 rounded-full border px-2"
              value={f.state}
              onChange={set("state")}
            >
              <option value="">UF</option>
              {UFS.map((uf) => (
                <option key={uf}>{uf}</option>
              ))}
            </select>
          </Label>
          <p role="alert" className="text-danger col-span-2 text-sm">
            {msg}
          </p>
          <div className="col-span-2 flex gap-3">
            <Button type="submit" variant="outline" disabled={pending}>
              Salvar endereço
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => setAdding(true)}
          disabled={addresses.length >= 5}
        >
          Adicionar endereço
        </Button>
      )}
    </div>
  );
}
