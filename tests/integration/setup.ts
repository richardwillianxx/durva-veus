// Testes de integração exigem PostgreSQL real (CLAUDE.md §5.5): DATABASE_URL_TEST.
if (!process.env.DATABASE_URL_TEST) {
  throw new Error("Defina DATABASE_URL_TEST para rodar os testes de integração (PostgreSQL 18 real).");
}
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
