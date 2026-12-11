import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { requireCustomerPage } from "@/server/auth/guards";
import { currentNewsletterConsent } from "@/server/modules/contas/lgpd";
import { site } from "@/lib/site";
import { DeleteAccount, NewsletterToggle, ProfileForm } from "./forms";
import { AddressBook } from "./addresses";
import { listAddresses } from "@/server/modules/contas/addresses";

export const metadata: Metadata = { title: "Meus dados", robots: { index: false } };

/** LOJ-09: ver, corrigir, baixar e excluir (LGPD art. 18). */
export default async function MeusDadosPage() {
  const { userId } = await requireCustomerPage("/conta/dados");
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  const [newsletter, addresses] = await Promise.all([
    currentNewsletterConsent(userId, user!.email),
    listAddresses(userId),
  ]);
  return (
    <div className="flex max-w-xl flex-col gap-12">
      <section>
        <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Dados da conta</h2>
        <p className="text-muted-foreground mb-4 text-sm">E-mail: {user!.email}</p>
        <ProfileForm name={user!.name} phone={user!.phone ?? ""} />
      </section>
      <section>
        <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Endereços</h2>
        <AddressBook addresses={addresses} />
      </section>
      <section>
        <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Comunicações</h2>
        <NewsletterToggle initial={newsletter} />
      </section>
      <section>
        <h2 className="mb-2 text-xs tracking-[0.2em] uppercase">Baixar meus dados</h2>
        <p className="text-muted-foreground mb-3 text-sm">
          Arquivo com seus dados cadastrais, pedidos, consentimentos e avaliações.
        </p>
        <a
          href="/api/conta/exportar"
          className="border-foreground inline-flex min-h-11 items-center rounded-full border px-5 text-sm tracking-widest uppercase"
        >
          Baixar (JSON)
        </a>
      </section>
      <section>
        <h2 className="mb-2 text-xs tracking-[0.2em] uppercase">Excluir conta</h2>
        <p className="text-muted-foreground mb-3 text-sm">
          Seus dados pessoais serão apagados ou anonimizados. Os pedidos continuam registrados sem identificar
          você, por obrigação fiscal. Dúvidas:{" "}
          <a className="underline" href={`mailto:${site.privacyEmail}`}>
            {site.privacyEmail}
          </a>
          .
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
}
