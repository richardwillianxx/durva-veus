"use client";

import { useState, useTransition } from "react";
import { quoteShippingAction } from "@/app/(loja)/carrinho/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CartLine } from "@/lib/cart-store";
import { formatBRL } from "@/lib/money";
import type { DeliveryOption } from "@/server/modules/pedidos/pricing";

export function formatZip(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

/** Simulação de frete no carrinho. O valor final é recotado no servidor ao criar o pedido (RN-04-002). */
export function ShippingEstimator({ lines }: { lines: CartLine[] }) {
  const [zip, setZip] = useState("");
  const [options, setOptions] = useState<DeliveryOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col gap-3">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          start(async () => {
            const res = await quoteShippingAction(zip, lines);
            if (!res.ok) {
              setOptions(null);
              setError(res.error);
              return;
            }
            setOptions(res.options);
            if (res.shippingUnavailable)
              setError("Não conseguimos cotar a entrega agora. Tente de novo em instantes.");
          });
        }}
      >
        <label htmlFor="cep-carrinho" className="sr-only">
          CEP
        </label>
        <Input
          id="cep-carrinho"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Seu CEP"
          value={zip}
          onChange={(e) => setZip(formatZip(e.target.value))}
          className="w-36"
        />
        <Button type="submit" variant="outline" disabled={pending || zip.replace(/\D/g, "").length !== 8}>
          {pending ? "Calculando…" : "Calcular"}
        </Button>
      </form>
      <div aria-live="polite">
        {error && <p className="text-danger text-sm">{error}</p>}
        {options && (
          <ul className="flex flex-col gap-1 text-sm">
            {options.map((o) => (
              <li key={o.id} className="flex justify-between gap-4">
                <span>
                  {o.name}
                  {o.deliveryDays ? ` · até ${o.deliveryDays} dias úteis` : ""}
                </span>
                <span>{o.priceCents === 0 ? "Grátis" : formatBRL(o.priceCents)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
