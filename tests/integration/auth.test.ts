import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { resetDb } from "./helpers";

describe("SEG-15 cadastro de conta", () => {
  beforeEach(resetDb);

  it("deve criar cliente com UUID e papel customer quando alguém se cadastra", async () => {
    await auth.api.signUpEmail({
      body: { name: "Ana", email: "ana@exemplo.com", password: "senha-forte-123" },
    });
    const [u] = await db.select().from(users).where(eq(users.email, "ana@exemplo.com"));
    expect(u!.role).toBe("customer");
    expect(u!.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
  });

  it("não deve aceitar papel admin quando enviado no cadastro", async () => {
    // A biblioteca pode recusar ou ignorar o campo; em nenhum caso a conta vira admin.
    await auth.api
      .signUpEmail({
        body: { name: "Eva", email: "eva@exemplo.com", password: "senha-forte-123", role: "admin" } as never,
      })
      .catch(() => null);
    const rows = await db.select().from(users).where(eq(users.email, "eva@exemplo.com"));
    expect(rows.every((r) => r.role === "customer")).toBe(true);
  });

  it("deve recusar senha curta", async () => {
    await expect(
      auth.api.signUpEmail({ body: { name: "Lia", email: "lia@exemplo.com", password: "curta" } }),
    ).rejects.toThrow();
  });
});
