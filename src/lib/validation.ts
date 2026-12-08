import { z } from "zod";

export const onlyDigits = (v: string) => v.replace(/\D/g, "");

/** CPF com dígitos verificadores. */
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export const UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

export const nameSchema = z
  .string()
  .trim()
  .min(3, "Informe o nome completo.")
  .max(120)
  .refine((v) => v.includes(" "), "Informe nome e sobrenome.");
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("E-mail inválido."))
  .pipe(z.string().max(254));
export const phoneSchema = z
  .string()
  .transform(onlyDigits)
  .pipe(z.string().regex(/^[1-9]{2}9?\d{8}$/, "Celular com DDD inválido."));
export const cpfSchema = z.string().transform(onlyDigits).refine(isValidCpf, "CPF inválido.");
export const zipCodeSchema = z
  .string()
  .transform(onlyDigits)
  .pipe(z.string().length(8, "CEP deve ter 8 dígitos."));

export const addressSchema = z.object({
  recipientName: z.string().trim().min(3, "Informe quem vai receber.").max(120),
  zipCode: zipCodeSchema,
  street: z.string().trim().min(2, "Informe a rua.").max(160),
  number: z.string().trim().min(1, "Informe o número.").max(20),
  complement: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => v || undefined),
  district: z.string().trim().min(2, "Informe o bairro.").max(80),
  city: z.string().trim().min(2, "Informe a cidade.").max(80),
  state: z.enum(UFS, "Escolha o estado."),
});

/** Mensagens de erro por campo, para os formulários. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
