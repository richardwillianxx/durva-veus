/**
 * Cria (ou promove) a conta da dona como admin. Uso no servidor (Coolify → terminal do container):
 *   ADMIN_EMAIL=dona@... ADMIN_NAME="Nome" ADMIN_PASSWORD='senha forte' pnpm admin:create
 * No primeiro login, o painel exige ativar o 2FA (AT-04). Ver docs/09-operacao/runbooks.md.
 */
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { v7 as uuidv7 } from "uuid";
import * as schema from "../src/server/db/schema";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !name || !password) throw new Error("Defina ADMIN_EMAIL, ADMIN_NAME e ADMIN_PASSWORD.");
  if (password.length < 14) throw new Error("A senha do admin precisa ter pelo menos 14 caracteres.");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const db = drizzle({ client: pool, schema, casing: "snake_case" });
  const { users, accounts, auditLogs } = schema;

  const [existing] = await db.select().from(users).where(eq(users.email, email));
  const userId = existing?.id ?? uuidv7();
  const hash = await hashPassword(password);
  await db.transaction(async (tx) => {
    if (existing) {
      await tx.update(users).set({ role: "admin", name, emailVerified: true }).where(eq(users.id, userId));
    } else {
      await tx.insert(users).values({ id: userId, name, email, role: "admin", emailVerified: true });
    }
    const [cred] = await tx
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")));
    if (cred) await tx.update(accounts).set({ password: hash }).where(eq(accounts.id, cred.id));
    else
      await tx
        .insert(accounts)
        .values({ userId, accountId: userId, providerId: "credential", password: hash });
    await tx
      .insert(auditLogs)
      .values({ actorId: null, action: "admin.create", entity: "user", entityId: userId });
  });
  console.log(`Admin pronto: ${email}. Entre em /admin/entrar e ative o 2FA.`);
  await pool.end();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
