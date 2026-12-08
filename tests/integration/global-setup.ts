import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

/** Recria o schema e aplica todas as migrations uma vez por execução (CLAUDE.md §5.5). */
export default async function setup() {
  const url = process.env.DATABASE_URL_TEST;
  if (!url)
    throw new Error("Defina DATABASE_URL_TEST para rodar os testes de integração (PostgreSQL 18 real).");
  const pool = new Pool({ connectionString: url, max: 1 });
  await pool.query(
    "drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;",
  );
  await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
  await pool.end();
}
