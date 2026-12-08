import { describe, expect, it } from "vitest";
import { sha256 } from "@/server/lib/crypto";
import { canViewOrder } from "./access";

const now = new Date("2026-12-08T12:00:00Z");
const future = new Date("2027-01-08T12:00:00Z");
const order = { userId: "u1", guestAccessTokenHash: sha256("token-certo"), guestAccessExpiresAt: future };

describe("TO-07 TO-08 acesso ao pedido", () => {
  it("deve liberar a dona logada", () => {
    expect(canViewOrder(order, { userId: "u1", token: null }, now)).toBe(true);
  });
  it("deve negar outra cliente logada sem token", () => {
    expect(canViewOrder(order, { userId: "u2", token: null }, now)).toBe(false);
  });
  it("deve liberar link com token válido e negar token errado", () => {
    expect(canViewOrder(order, { userId: null, token: "token-certo" }, now)).toBe(true);
    expect(canViewOrder(order, { userId: null, token: "token-errado" }, now)).toBe(false);
  });
  it("deve negar link expirado", () => {
    expect(
      canViewOrder(
        { ...order, guestAccessExpiresAt: new Date("2026-12-01T00:00:00Z") },
        { userId: null, token: "token-certo" },
        now,
      ),
    ).toBe(false);
  });
  it("deve negar pedido de convidada para qualquer usuária logada", () => {
    expect(canViewOrder({ ...order, userId: null }, { userId: "u1", token: null }, now)).toBe(false);
  });
});
