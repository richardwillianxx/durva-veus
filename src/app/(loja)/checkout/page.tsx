import type { Metadata } from "next";
import { commerce } from "@/lib/config";
import { getSession } from "@/server/auth/guards";
import { CheckoutForm } from "./checkout-form";
import { listAddresses } from "@/server/modules/contas/addresses";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default async function CheckoutPage() {
  const session = await getSession();
  const saved = session ? await listAddresses(session.user.id) : [];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-12 lg:py-12">
      <h1 className="font-display text-5xl lg:text-6xl">Finalizar compra</h1>
      <CheckoutForm
        giftWrapCents={commerce.giftWrapCents}
        maxInstallments={commerce.maxInstallments}
        defaults={{ name: session?.user.name ?? "", email: session?.user.email ?? "" }}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
        savedAddresses={saved.map((a) => ({
          id: a.id,
          isDefault: a.isDefault,
          recipientName: a.recipientName,
          zipCode: a.zipCode,
          street: a.street,
          number: a.number,
          complement: a.complement ?? "",
          district: a.district,
          city: a.city,
          state: a.state,
        }))}
      />
    </div>
  );
}
