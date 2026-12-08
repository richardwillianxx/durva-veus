/**
 * Em produção, aplica as migrations pendentes ao subir (uma instância só, AT-02).
 * Desligue com RUN_MIGRATIONS=false para rodar `pnpm db:migrate` à parte.
 */
import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/server/db";

if (process.env.NODE_ENV === "production" && process.env.RUN_MIGRATIONS !== "false") {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  console.info("Migrations aplicadas.");
}
