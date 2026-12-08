import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f) ? [p] : [];
  });
}

describe("TO-16 coleta mínima", () => {
  it("deve aceitar só a lista fechada de campos no checkout", () => {
    const shape = checkoutSchema.shape;
    expect(Object.keys(shape).sort()).toEqual(
      [
        "address",
        "customer",
        "deliveryOptionId",
        "giftMessage",
        "giftWrap",
        "idempotencyKey",
        "lines",
        "newsletter",
        "payment",
        "turnstileToken",
      ].sort(),
    );
    expect(Object.keys(shape.customer.shape).sort()).toEqual(["cpf", "email", "name", "phone"]);
  });

  it("não deve ter campo de religião, igreja, nascimento ou gênero em nenhum formulário (RN-06-004)", () => {
    const forbidden = /name=["'](religi|igreja|paroquia|nascimento|birth|genero|gender)/i;
    const offenders = files(path.resolve("src")).filter((f) => forbidden.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});

describe("TO-18 logs sem dados pessoais", () => {
  it("não deve registrar e-mail, CPF, telefone, endereço ou token em console", () => {
    const pii =
      /console\.(log|info|warn|error)\([^)]*(customerEmail|customerCpf|customerPhone|\.cpf|\.phone|shippingAddress|accessToken|password|\.email\b)/;
    const offenders = files(path.resolve("src")).filter((f) => pii.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
