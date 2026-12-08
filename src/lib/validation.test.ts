import { describe, expect, it } from "vitest";
import { addressSchema, cpfSchema, emailSchema, isValidCpf, nameSchema, phoneSchema } from "./validation";

describe("RN-02-003 validação do checkout", () => {
  it("deve aceitar CPF válido com ou sem máscara e recusar inválido", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
    expect(isValidCpf("52998224724")).toBe(false);
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
    expect(cpfSchema.parse("529.982.247-25")).toBe("52998224725");
  });
  it("deve aceitar celular com DDD", () => {
    expect(phoneSchema.parse("(11) 99999-8888")).toBe("11999998888");
    expect(phoneSchema.safeParse("999998888").success).toBe(false);
  });
  it("deve normalizar e-mail e exigir nome e sobrenome", () => {
    expect(emailSchema.parse(" Maria@Exemplo.COM ")).toBe("maria@exemplo.com");
    expect(nameSchema.safeParse("Maria").success).toBe(false);
    expect(nameSchema.safeParse("Maria Silva").success).toBe(true);
  });
  it("deve validar endereço com UF brasileira", () => {
    const base = {
      recipientName: "Maria Silva",
      zipCode: "01001-000",
      street: "Praça da Sé",
      number: "1",
      district: "Sé",
      city: "São Paulo",
      state: "SP",
    };
    expect(addressSchema.parse(base).zipCode).toBe("01001000");
    expect(addressSchema.safeParse({ ...base, state: "XX" }).success).toBe(false);
  });
});
