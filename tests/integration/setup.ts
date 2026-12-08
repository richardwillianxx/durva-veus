if (!process.env.DATABASE_URL_TEST) {
  throw new Error("Defina DATABASE_URL_TEST para rodar os testes de integração (PostgreSQL 18 real).");
}
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
process.env.BETTER_AUTH_SECRET ??= "test-secret-test-secret-test-secret-000";
process.env.BETTER_AUTH_URL ??= "http://localhost:3000";
