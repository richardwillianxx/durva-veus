/**
 * Servidor Node.js ao subir:
 * 1. Sentry (só com DSN), sem dados pessoais (SEG-22).
 * 2. Em produção, aplica as migrations pendentes (uma instância só, AT-02).
 *    Desligue com RUN_MIGRATIONS=false para rodar `pnpm db:migrate` à parte.
 */
import path from "node:path";
import * as Sentry from "@sentry/nextjs";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { sentryPrivacyOptions } from "@/lib/sentry-options";
import { db } from "@/server/db";

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.1,
    ...sentryPrivacyOptions,
  });
}

if (process.env.NODE_ENV === "production" && process.env.RUN_MIGRATIONS !== "false") {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  console.info("Migrations aplicadas.");
}
