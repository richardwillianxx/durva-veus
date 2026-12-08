import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { amountToCents, centsToAmount, verifyWebhookSignature } from "./mercado-pago";

const secret = "segredo-do-webhook";
const now = 1_765_200_000_000;
function sign(dataId: string, requestId: string, ts: number, key = secret) {
  const v1 = createHmac("sha256", key).update(`id:${dataId};request-id:${requestId};ts:${ts};`).digest("hex");
  return `ts=${ts},v1=${v1}`;
}

describe("TO-02 assinatura do webhook do Mercado Pago", () => {
  it("deve aceitar assinatura válida", () => {
    const ts = now / 1000;
    expect(
      verifyWebhookSignature({
        signature: sign("123", "req-1", ts),
        requestId: "req-1",
        dataId: "123",
        secret,
        nowMs: now,
      }),
    ).toBe(true);
  });
  it("deve rejeitar assinatura feita com outro segredo", () => {
    const ts = now / 1000;
    expect(
      verifyWebhookSignature({
        signature: sign("123", "req-1", ts, "outro"),
        requestId: "req-1",
        dataId: "123",
        secret,
        nowMs: now,
      }),
    ).toBe(false);
  });
  it("deve rejeitar quando o ID do pagamento foi trocado", () => {
    const ts = now / 1000;
    expect(
      verifyWebhookSignature({
        signature: sign("123", "req-1", ts),
        requestId: "req-1",
        dataId: "999",
        secret,
        nowMs: now,
      }),
    ).toBe(false);
  });
  it("deve rejeitar assinatura antiga (replay)", () => {
    const ts = now / 1000 - 3600;
    expect(
      verifyWebhookSignature({
        signature: sign("123", "req-1", ts),
        requestId: "req-1",
        dataId: "123",
        secret,
        nowMs: now,
      }),
    ).toBe(false);
  });
  it("deve rejeitar cabeçalho ausente ou malformado", () => {
    expect(verifyWebhookSignature({ signature: null, requestId: "r", dataId: "1", secret })).toBe(false);
    expect(verifyWebhookSignature({ signature: "lixo", requestId: "r", dataId: "1", secret })).toBe(false);
    expect(verifyWebhookSignature({ signature: "ts=1,v1=zz", requestId: "r", dataId: "1", secret })).toBe(
      false,
    );
  });
});

describe("conversão de valores do Mercado Pago", () => {
  it("deve converter centavos em reais e voltar sem perder centavo", () => {
    for (const c of [1, 10, 99, 18990, 40130, 123456789]) expect(amountToCents(centsToAmount(c))).toBe(c);
    expect(centsToAmount(18990)).toBe(189.9);
  });
});
