import { describe, expect, it } from "vitest";
import { decideAdmin, decideCustomer, isOwner } from "./policy";

describe("TO-06 acesso ao painel", () => {
  it("deve negar quando não há sessão", () => {
    expect(decideAdmin(null)).toEqual({ ok: false, reason: "unauthenticated" });
  });
  it("deve negar quando a usuária é cliente", () => {
    expect(decideAdmin({ id: "u1", role: "customer", twoFactorEnabled: true })).toEqual({
      ok: false,
      reason: "forbidden",
    });
  });
  it("deve negar quando o admin não tem 2FA", () => {
    expect(decideAdmin({ id: "u1", role: "admin", twoFactorEnabled: false })).toEqual({
      ok: false,
      reason: "two_factor_required",
    });
  });
  it("deve permitir quando é admin com 2FA", () => {
    expect(decideAdmin({ id: "u1", role: "admin", twoFactorEnabled: true })).toEqual({
      ok: true,
      userId: "u1",
    });
  });
});

describe("TO-07 dona do recurso", () => {
  it("deve negar conta anonimizada", () => {
    expect(decideCustomer({ id: "u1", isAnonymized: true }).ok).toBe(false);
  });
  it("deve reconhecer a dona e negar outra cliente ou pedido de convidada", () => {
    expect(isOwner("u1", "u1")).toBe(true);
    expect(isOwner("u2", "u1")).toBe(false);
    expect(isOwner(null, "u1")).toBe(false);
  });
});
