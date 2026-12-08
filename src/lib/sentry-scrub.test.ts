import { describe, expect, it } from "vitest";
import { scrubEvent, scrubText } from "./sentry-scrub";

describe("TO-18 Sentry sem dados pessoais", () => {
  it("deve mascarar e-mail, CPF, telefone e CEP em mensagens", () => {
    expect(
      scrubText("falha para maria@exemplo.com cpf 529.982.247-25 tel (21) 99999-8888 cep 20040-002"),
    ).toBe("falha para [email] cpf [cpf] tel [telefone] cep [cep]");
  });
  it("deve remover usuário, corpo, cookies, cabeçalhos e query da requisição", () => {
    const e = scrubEvent({
      type: undefined,
      message: "erro com ana@ex.com",
      user: { email: "ana@ex.com" },
      request: {
        url: "https://loja/pedido/1?t=segredo",
        data: { cpf: "1" },
        cookies: { a: "b" },
        headers: { cookie: "x" },
        query_string: "t=segredo",
      },
      extra: { address: "Rua" },
      exception: { values: [{ value: "CPF 52998224725 inválido" }] },
    });
    expect(e.user).toBeUndefined();
    expect(e.request).toEqual({ url: "https://loja/pedido/1" });
    expect(e.extra).toBeUndefined();
    expect(e.message).toBe("erro com [email]");
    expect(e.exception?.values?.[0]?.value).toBe("CPF [cpf] inválido");
  });
});
