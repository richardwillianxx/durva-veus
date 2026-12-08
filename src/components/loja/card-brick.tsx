"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

export type CardBrickData = {
  token: string;
  paymentMethodId: string;
  issuerId?: string;
  installments: number;
};

type BrickController = { unmount: () => void };
type MercadoPagoCtor = new (
  key: string,
  opts: { locale: string },
) => { bricks: () => { create: (name: string, id: string, settings: unknown) => Promise<BrickController> } };

declare global {
  interface Window {
    MercadoPago?: MercadoPagoCtor;
  }
}

/**
 * Card Payment Brick: o cartão é digitado num formulário do Mercado Pago e vira token no navegador.
 * Número, validade e CVV nunca chegam ao nosso servidor (RN-03-005, SEG-25).
 */
export function CardBrick({
  amountCents,
  maxInstallments,
  payerEmail,
  onToken,
}: {
  amountCents: number;
  maxInstallments: number;
  payerEmail: string;
  onToken: (data: CardBrickData) => Promise<void>;
}) {
  const publicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY;
  const [sdkReady, setSdkReady] = useState(() => typeof window !== "undefined" && !!window.MercadoPago);
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    if (!sdkReady || !publicKey || !window.MercadoPago) return;
    let controller: BrickController | null = null;
    let cancelled = false;
    const mp = new window.MercadoPago(publicKey, { locale: "pt-BR" });
    mp.bricks()
      .create("cardPayment", "card-brick", {
        initialization: { amount: amountCents / 100, payer: { email: payerEmail } },
        customization: {
          paymentMethods: { maxInstallments, types: { excluded: ["debit_card"] } },
          visual: {
            style: { theme: "flat", customVariables: { baseColor: "#2E2E2E", borderRadiusMedium: "0px" } },
          },
        },
        callbacks: {
          onReady: () => {},
          onError: () => {},
          onSubmit: (data: {
            token: string;
            payment_method_id: string;
            issuer_id?: string | number;
            installments: number;
          }) =>
            onTokenRef.current({
              token: data.token,
              paymentMethodId: data.payment_method_id,
              issuerId: data.issuer_id ? String(data.issuer_id) : undefined,
              installments: Number(data.installments),
            }),
        },
      })
      .then((c) => {
        if (cancelled) c.unmount();
        else controller = c;
      });
    return () => {
      cancelled = true;
      controller?.unmount();
    };
  }, [sdkReady, publicKey, amountCents, maxInstallments, payerEmail]);

  if (!publicKey) {
    return (
      <p className="text-danger text-sm">
        Pagamento com cartão indisponível no momento (chave pública não configurada).
      </p>
    );
  }
  return (
    <>
      <Script
        src="https://sdk.mercadopago.com/js/v2"
        strategy="afterInteractive"
        onReady={() => setSdkReady(true)}
      />
      <div id="card-brick" />
    </>
  );
}
