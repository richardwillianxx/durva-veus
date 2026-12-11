"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useState, useTransition } from "react";
import { usePricedCart } from "@/app/(loja)/carrinho/cart-view";
import { quoteShippingAction } from "@/app/(loja)/carrinho/actions";
import { CardBrick, type CardBrickData } from "@/components/loja/card-brick";
import { formatZip } from "@/components/loja/shipping-estimator";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { useCart } from "@/lib/cart-store";
import { formatBRL } from "@/lib/money";
import { UFS } from "@/lib/validation";
import type { DeliveryOption } from "@/server/modules/pedidos/pricing";
import { previewCheckoutAction, submitCheckoutAction } from "./actions";

type Amounts = {
  itemsSubtotalCents: number;
  shippingCents: number;
  giftWrapCents: number;
  discountCents: number;
};

const emptyAddress = {
  recipientName: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

/** Checkout (LOJ-05). Só campos necessários (RN-02-003, RN-06-004); todo valor exibido vem do servidor. */
export function CheckoutForm({
  giftWrapCents,
  maxInstallments,
  defaults,
  turnstileSiteKey,
  savedAddresses = [],
}: {
  giftWrapCents: number;
  maxInstallments: number;
  defaults: { name: string; email: string };
  turnstileSiteKey: string;
  savedAddresses?: (typeof emptyAddress & { id: string; isDefault: boolean })[];
}) {
  const router = useRouter();
  const { hydrated, lines, cart } = usePricedCart();
  const clearCart = useCart((s) => s.clear);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [customer, setCustomer] = useState({
    name: defaults.name,
    email: defaults.email,
    phone: "",
    cpf: "",
  });
  const [zip, setZip] = useState(
    () =>
      (savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0])?.zipCode.replace(
        /^(\d{5})(\d{3})$/,
        "$1-$2",
      ) ?? "",
  );
  const [options, setOptions] = useState<DeliveryOption[] | null>(null);
  const [deliveryOptionId, setDeliveryOptionId] = useState<string>("");
  const defaultAddress = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
  const [address, setAddress] = useState(
    defaultAddress ? { ...emptyAddress, ...defaultAddress } : emptyAddress,
  );
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [summary, setSummary] = useState<{ amounts: Amounts; totalCents: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>();
  const [quoting, startQuote] = useTransition();
  const [submitting, setSubmitting] = useState(false);

  const isPickup = deliveryOptionId === "pickup";
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    if (!deliveryOptionId || lines.length === 0) return;
    let cancelled = false;
    previewCheckoutAction({ lines, deliveryOptionId, zipCode: isPickup ? undefined : zip, giftWrap }).then(
      (res) => {
        if (cancelled) return;
        if (res.ok) {
          setSummary({ amounts: res.amounts, totalCents: res.totalCents });
          setMessage(null);
        } else {
          setSummary(null);
          setMessage(res.message);
        }
      },
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliveryOptionId, giftWrap, linesKey]);

  if (!hydrated || !cart) return <p className="text-muted-foreground mt-8">Carregando…</p>;
  if (lines.length === 0)
    return (
      <div className="mt-10 flex flex-col items-start gap-4">
        <p className="text-muted-foreground">Seu carrinho está vazio.</p>
        <Link href="/veus" className={buttonVariants()}>
          Ver véus
        </Link>
      </div>
    );

  function quote() {
    setErrors((e) => ({ ...e, zip: "" }));
    startQuote(async () => {
      const res = await quoteShippingAction(zip, lines);
      if (!res.ok) {
        setOptions(null);
        setErrors((e) => ({ ...e, zip: res.error }));
        return;
      }
      setOptions(res.options);
      setAddress((a) => ({ ...a, zipCode: zip }));
      const first = res.options[0];
      if (first) setDeliveryOptionId(first.id);
      if (res.shippingUnavailable)
        setMessage("Não conseguimos cotar a entrega agora. A retirada em mãos continua disponível.");
    });
  }

  async function submit(payment: { method: "pix" } | ({ method: "card" } & CardBrickData)) {
    setSubmitting(true);
    setMessage(null);
    setErrors({});
    const res = await submitCheckoutAction({
      idempotencyKey,
      lines,
      customer,
      deliveryOptionId,
      address: isPickup ? undefined : { ...address, zipCode: zip },
      giftWrap,
      giftMessage: giftWrap ? giftMessage : undefined,
      newsletter,
      payment,
      turnstileToken,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrors(res.fields ?? {});
      setMessage(res.message);
      return;
    }
    if (res.paymentError && payment.method === "card") {
      // Cartão recusado: o pedido foi cancelado; um novo envio cria outro pedido.
      setIdempotencyKey(crypto.randomUUID());
      setMessage(res.paymentError);
      return;
    }
    clearCart();
    router.push(`/pedido/${res.orderId}`);
  }

  const err = (k: string) => errors[k];
  const canPay = !!summary && !!deliveryOptionId && cart.problems.length === 0;

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-10">
        <Section title="1. Seus dados">
          <div className="grid gap-4 sm:grid-cols-2">
            <Label className="sm:col-span-2">
              Nome completo
              <Input
                autoComplete="name"
                value={customer.name}
                aria-invalid={!!err("customer.name")}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              />
              <FieldError message={err("customer.name")} />
            </Label>
            <Label>
              E-mail
              <Input
                type="email"
                autoComplete="email"
                value={customer.email}
                aria-invalid={!!err("customer.email")}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
              />
              <FieldError message={err("customer.email")} />
            </Label>
            <Label>
              Celular com DDD
              <Input
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={customer.phone}
                aria-invalid={!!err("customer.phone")}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              />
              <FieldError message={err("customer.phone")} />
            </Label>
            <Label>
              CPF
              <Input
                inputMode="numeric"
                value={customer.cpf}
                aria-invalid={!!err("customer.cpf")}
                onChange={(e) => setCustomer({ ...customer, cpf: e.target.value })}
              />
              <span className="text-muted-foreground text-xs">
                Exigido para o Pix e para a etiqueta de envio.
              </span>
              <FieldError message={err("customer.cpf")} />
            </Label>
          </div>
        </Section>

        <Section title="2. Entrega">
          <div className="flex items-end gap-2">
            <Label>
              CEP
              <Input
                inputMode="numeric"
                autoComplete="postal-code"
                value={zip}
                className="w-40"
                onChange={(e) => setZip(formatZip(e.target.value))}
              />
            </Label>
            <Button
              variant="outline"
              onClick={quote}
              disabled={quoting || zip.replace(/\D/g, "").length !== 8}
            >
              {quoting ? "Calculando…" : "Calcular frete"}
            </Button>
          </div>
          <FieldError message={err("zip")} />
          {options && (
            <fieldset className="mt-4 flex flex-col gap-2">
              <legend className="sr-only">Forma de entrega</legend>
              {options.map((o) => (
                <label
                  key={o.id}
                  className="border-border bg-surface has-checked:border-foreground flex min-h-12 cursor-pointer items-center gap-3 rounded-full border px-3"
                >
                  <input
                    type="radio"
                    name="entrega"
                    value={o.id}
                    checked={deliveryOptionId === o.id}
                    onChange={() => setDeliveryOptionId(o.id)}
                  />
                  <span className="flex-1 text-sm">
                    {o.name}
                    {o.deliveryDays ? (
                      <span className="text-muted-foreground"> · até {o.deliveryDays} dias úteis</span>
                    ) : null}
                  </span>
                  <span className="text-sm">{o.priceCents === 0 ? "Grátis" : formatBRL(o.priceCents)}</span>
                </label>
              ))}
            </fieldset>
          )}
          {isPickup && (
            <p className="text-muted-foreground mt-3 text-sm">
              Depois do pagamento, combinamos com você o local e o horário da retirada.
            </p>
          )}
          {options && !isPickup && deliveryOptionId && (
            <div className="mt-5 grid gap-4 sm:grid-cols-6">
              {savedAddresses.length > 1 && (
                <Label className="sm:col-span-6">
                  Endereço salvo
                  <select
                    className="border-border bg-surface h-11 rounded-full border px-2"
                    onChange={(e) => {
                      const a = savedAddresses.find((x) => x.id === e.target.value);
                      if (!a) return;
                      setAddress({ ...emptyAddress, ...a });
                      setZip(formatZip(a.zipCode));
                      setOptions(null);
                      setDeliveryOptionId("");
                    }}
                    defaultValue={defaultAddress?.id}
                  >
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.street}, {a.number} — {a.city}/{a.state}
                      </option>
                    ))}
                  </select>
                </Label>
              )}
              <Label className="sm:col-span-6">
                Quem vai receber
                <Input
                  autoComplete="shipping name"
                  value={address.recipientName}
                  onChange={(e) => setAddress({ ...address, recipientName: e.target.value })}
                />
                <FieldError message={err("address.recipientName")} />
              </Label>
              <Label className="sm:col-span-4">
                Rua
                <Input
                  autoComplete="shipping address-line1"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
                <FieldError message={err("address.street")} />
              </Label>
              <Label className="sm:col-span-2">
                Número
                <Input
                  value={address.number}
                  onChange={(e) => setAddress({ ...address, number: e.target.value })}
                />
                <FieldError message={err("address.number")} />
              </Label>
              <Label className="sm:col-span-3">
                Complemento (opcional)
                <Input
                  autoComplete="shipping address-line2"
                  value={address.complement}
                  onChange={(e) => setAddress({ ...address, complement: e.target.value })}
                />
              </Label>
              <Label className="sm:col-span-3">
                Bairro
                <Input
                  value={address.district}
                  onChange={(e) => setAddress({ ...address, district: e.target.value })}
                />
                <FieldError message={err("address.district")} />
              </Label>
              <Label className="sm:col-span-4">
                Cidade
                <Input
                  autoComplete="shipping address-level2"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                />
                <FieldError message={err("address.city")} />
              </Label>
              <Label className="sm:col-span-2">
                Estado
                <select
                  className="border-border bg-surface h-11 rounded-full border px-2"
                  autoComplete="shipping address-level1"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                >
                  <option value="">UF</option>
                  {UFS.map((uf) => (
                    <option key={uf}>{uf}</option>
                  ))}
                </select>
                <FieldError message={err("address.state")} />
              </Label>
            </div>
          )}
        </Section>

        <Section title="3. Presente (opcional)">
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />
            Embalagem de presente com cartão (+ {formatBRL(giftWrapCents)})
          </label>
          {giftWrap && (
            <Label className="mt-2">
              Mensagem do cartão
              <Textarea
                maxLength={300}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
              />
              <span className="text-muted-foreground text-xs">{giftMessage.length}/300</span>
              <FieldError message={err("giftMessage")} />
            </Label>
          )}
        </Section>

        <Section title="4. Pagamento">
          <div className="flex gap-2" role="radiogroup" aria-label="Forma de pagamento">
            {(["pix", "card"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={method === m}
                onClick={() => setMethod(m)}
                className={`min-h-11 flex-1 border px-4 text-sm ${method === m ? "border-foreground" : "border-border bg-surface"}`}
              >
                {m === "pix" ? "Pix" : `Cartão (até ${maxInstallments}x)`}
              </button>
            ))}
          </div>
          <label className="mt-5 flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={newsletter}
              onChange={(e) => setNewsletter(e.target.checked)}
            />
            Quero receber novidades e lançamentos por e-mail (opcional).
          </label>
          {turnstileSiteKey && (
            <div className="mt-4">
              <Turnstile
                siteKey={turnstileSiteKey}
                options={{ language: "pt-BR" }}
                onSuccess={setTurnstileToken}
              />
            </div>
          )}
          <p className="text-muted-foreground mt-4 text-xs">
            Ao finalizar, você concorda com os{" "}
            <Link href="/politicas/termos" className="underline">
              Termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/politicas/privacidade" className="underline">
              Política de privacidade
            </Link>
            .
          </p>
          <div className="mt-4">
            {!canPay ? (
              <p className="text-muted-foreground text-sm">Escolha a forma de entrega para continuar.</p>
            ) : method === "pix" ? (
              <Button
                size="lg"
                className="w-full"
                disabled={submitting}
                onClick={() => submit({ method: "pix" })}
              >
                {submitting ? "Gerando Pix…" : `Pagar ${formatBRL(summary.totalCents)} com Pix`}
              </Button>
            ) : (
              <CardBrick
                amountCents={summary.totalCents}
                maxInstallments={maxInstallments}
                payerEmail={customer.email}
                onToken={(data) => submit({ method: "card", ...data })}
              />
            )}
          </div>
          <p role="alert" className="text-danger mt-3 min-h-5 text-sm">
            {message}
          </p>
        </Section>
      </div>

      <aside className="border-border bg-surface h-fit rounded-3xl border p-5 lg:sticky lg:top-6">
        <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Resumo</h2>
        <ul className="border-border flex flex-col gap-3 border-b pb-4 text-sm">
          {cart.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3">
              <span>
                {l.quantity}× {l.productName}
                <span className="text-muted-foreground block text-xs">{l.variantLabel}</span>
              </span>
              <span>{formatBRL(l.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 flex flex-col gap-2 text-sm">
          <Row label="Subtotal" value={formatBRL(cart.subtotalCents)} />
          <Row
            label="Entrega"
            value={
              summary
                ? summary.amounts.shippingCents
                  ? formatBRL(summary.amounts.shippingCents)
                  : "Grátis"
                : "—"
            }
          />
          {summary && summary.amounts.giftWrapCents > 0 && (
            <Row label="Presente" value={formatBRL(summary.amounts.giftWrapCents)} />
          )}
          <div className="border-border mt-2 flex justify-between border-t pt-3 text-base">
            <dt>Total</dt>
            <dd>{summary ? formatBRL(summary.totalCents) : "—"}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
