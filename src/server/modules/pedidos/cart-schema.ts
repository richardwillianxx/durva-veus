import { z } from "zod";

export const cartLinesSchema = z
  .array(z.object({ variantId: z.uuid(), quantity: z.int().min(1).max(10) }))
  .min(1, "O carrinho está vazio.")
  .max(30);
export type CartLinesInput = z.infer<typeof cartLinesSchema>;

export const zipSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .pipe(z.string().length(8, "CEP deve ter 8 dígitos."));
