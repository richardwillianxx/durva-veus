import { describe, expect, it } from "vitest";
import { sanitize } from "./audit";

describe("TO-18 auditoria sem dados pessoais", () => {
  it("deve remover CPF, e-mail, telefone, endereço e tokens", () => {
    const out = sanitize({
      customerCpf: "1",
      customerEmail: "a@b",
      customerPhone: "2",
      shippingAddress: { street: "x" },
      priceCents: 100,
      nested: [{ token: "t", stock: 2 }],
    });
    expect(out).toEqual({
      customerCpf: "[removido]",
      customerEmail: "[removido]",
      customerPhone: "[removido]",
      shippingAddress: "[removido]",
      priceCents: 100,
      nested: [{ token: "[removido]", stock: 2 }],
    });
  });
});
