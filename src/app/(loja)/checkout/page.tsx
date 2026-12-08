import type { Metadata } from "next";
import { commerce } from "@/lib/config";
import { getSession } from "@/server/auth/guards";
import { CheckoutForm } from "./checkout-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default async function CheckoutPage() {
  const session = await getSession();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-12 lg:py-12">
      <h1 className="text-2xl font-light tracking-wide">Finalizar compra</h1>
      <CheckoutForm
        giftWrapCents={commerce.giftWrapCents}
        maxInstallments={commerce.maxInstallments}
        defaults={{ name: session?.user.name ?? "", email: session?.user.email ?? "" }}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
      />
    </div>
  );
}
