"use server";

import { z } from "zod";
import { emailSchema } from "@/lib/validation";
import { site } from "@/lib/site";
import { emailLayout, escapeHtml, sendEmail } from "@/server/integrations/email";
import { verifyTurnstile } from "@/server/integrations/turnstile";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";

const schema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  email: emailSchema,
  message: z.string().trim().min(10, "Escreva sua mensagem.").max(3000),
  turnstileToken: z.string().max(2048).optional(),
});

/** Formulário de contato: só nome, e-mail e mensagem (RN-06-004). Não grava no banco; vai por e-mail para a loja. */
export async function sendContactAction(input: unknown) {
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const ip = await clientIp();
  if (!rateLimit(`contato:${ip}`, 3, 10 * 60_000))
    return { ok: false as const, message: "Muitas mensagens seguidas. Tente mais tarde." };
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip)))
    return { ok: false as const, message: "Confirme que você não é um robô." };
  const { name, email, message } = parsed.data;
  try {
    await sendEmail({
      to: site.email,
      subject: `Contato pelo site — ${name}`,
      text: `De: ${name} <${email}>\n\n${message}`,
      html: emailLayout(
        "Contato pelo site",
        `<p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-line">${escapeHtml(message)}</p>`,
      ),
    });
  } catch {
    return { ok: false as const, message: "Não foi possível enviar agora. Escreva para o nosso e-mail." };
  }
  return { ok: true as const };
}
