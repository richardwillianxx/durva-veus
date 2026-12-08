import { describe, expect, it } from "vitest";
import { ownerPaidMessage } from "./pedidos";

describe("RN-08-003 aviso de venda no Telegram", () => {
  it("deve ter número, valor, entrega e só o primeiro nome", () => {
    const msg = ownerPaidMessage({
      orderNumber: 1001,
      totalCents: 41290,
      shippingMethod: "melhor_envio",
      shippingServiceName: "Correios PAC",
      customerName: "Maria Aparecida Silva",
      needsReview: false,
    });
    expect(msg).toContain("#1001");
    expect(msg).toContain("R$ 412,90");
    expect(msg).toContain("Correios PAC");
    expect(msg).toContain("Maria");
    expect(msg).not.toContain("Silva");
    expect(msg).not.toContain("Aparecida");
  });
});
