import { describe, expect, it } from "vitest";
import { ORDER_STATUSES } from "@/server/db/schema";
import { canTransitionOrder, canTransitionPayment, ORDER_STATUS_LABEL } from "./states";

describe("RN-05-005 máquina de estados do pedido", () => {
  it.each([
    ["awaiting_payment", "paid"],
    ["awaiting_payment", "canceled"],
    ["paid", "label_created"],
    ["paid", "ready_for_pickup"],
    ["label_created", "shipped"],
    ["shipped", "delivered"],
    ["ready_for_pickup", "delivered"],
    ["delivered", "return_requested"],
    ["return_requested", "refunded"],
    ["canceled", "refunded"],
  ] as const)("deve permitir %s → %s", (from, to) => {
    expect(canTransitionOrder(from, to)).toBe(true);
  });

  it.each([
    ["paid", "awaiting_payment"],
    ["delivered", "paid"],
    ["shipped", "paid"],
    ["refunded", "paid"],
    ["canceled", "paid"],
    ["awaiting_payment", "shipped"],
    ["shipped", "canceled"],
  ] as const)("deve recusar %s → %s (evento atrasado não regride, TO-04)", (from, to) => {
    expect(canTransitionOrder(from, to)).toBe(false);
  });

  it("deve ter rótulo em português para todo estado", () => {
    for (const s of ORDER_STATUSES) expect(ORDER_STATUS_LABEL[s]).toBeTruthy();
  });
});

describe("máquina de estados do pagamento", () => {
  it("deve permitir pendente → aprovado e recusar aprovado → pendente", () => {
    expect(canTransitionPayment("pending", "approved")).toBe(true);
    expect(canTransitionPayment("approved", "pending")).toBe(false);
    expect(canTransitionPayment("rejected", "approved")).toBe(false);
  });
});
