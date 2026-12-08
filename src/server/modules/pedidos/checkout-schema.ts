import { z } from "zod";
import { addressSchema, cpfSchema, emailSchema, nameSchema, phoneSchema } from "@/lib/validation";
import { cartLinesSchema } from "./cart-schema";

/**
 * Entrada do checkout. Lista fechada de campos (RN-06-004, TO-16): nada de preço, total ou frete em valor.
 * Do cartão chega só o token gerado pelo Mercado Pago no navegador (RN-03-005, TO-09).
 */
export const checkoutSchema = z
  .object({
    idempotencyKey: z.uuid(),
    lines: cartLinesSchema,
    customer: z.object({ name: nameSchema, email: emailSchema, phone: phoneSchema, cpf: cpfSchema }),
    deliveryOptionId: z.string().regex(/^(pickup|me:\d{1,6})$/, "Escolha a forma de entrega."),
    address: addressSchema.optional(),
    giftWrap: z.boolean().default(false),
    giftMessage: z
      .string()
      .trim()
      .max(300, "A mensagem pode ter até 300 caracteres.")
      .optional()
      .transform((v) => v || undefined),
    newsletter: z.boolean().default(false),
    payment: z.discriminatedUnion("method", [
      z.object({ method: z.literal("pix") }).strict(),
      z
        .object({
          method: z.literal("card"),
          token: z.string().min(10).max(200),
          paymentMethodId: z.string().regex(/^[a-z_]{2,30}$/),
          issuerId: z
            .string()
            .regex(/^\d{1,10}$/)
            .optional(),
          installments: z.int().min(1).max(12),
        })
        .strict(),
    ]),
    turnstileToken: z.string().max(2048).optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.deliveryOptionId !== "pickup" && !v.address) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Informe o endereço de entrega." });
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;
