import { Resend } from "resend";

export type EmailMessage = { to: string; subject: string; html: string; text: string };

let client: Resend | null = null;

/**
 * Envia e-mail transacional pelo Resend (AT-08).
 * Sem RESEND_API_KEY fora de produção, só registra o assunto (nunca o destinatário: SEG-22).
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY não configurada.");
    console.info(`[email:dev] ${message.subject}\n${message.text}`);
    return;
  }
  client ??= new Resend(key);
  const from = process.env.EMAIL_FROM ?? "Durva Véus <pedidos@durvaveus.com.br>";
  const { error } = await client.emails.send({ from, ...message });
  if (error) throw new Error(`Falha ao enviar e-mail: ${error.name}`);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Layout simples e acessível, nas cores da marca. */
export function emailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#FAFAF8;font-family:Jost,Arial,sans-serif;color:#2E2E2E">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#FFFFFF;border:1px solid #E6E6E1">
<tr><td style="padding:24px;text-align:center;letter-spacing:6px;font-weight:300;font-size:20px">DURVA</td></tr>
<tr><td style="padding:0 24px 24px"><h1 style="font-size:18px;font-weight:500">${escapeHtml(title)}</h1>${bodyHtml}</td></tr>
</table></td></tr></table></body></html>`;
}

export function actionEmail(
  title: string,
  intro: string,
  buttonLabel: string,
  url: string,
): EmailMessage["html"] {
  return emailLayout(
    title,
    `<p style="line-height:1.6">${escapeHtml(intro)}</p>
<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#2E2E2E;color:#FAFAF8;padding:12px 24px;text-decoration:none;letter-spacing:2px;font-size:13px">${escapeHtml(buttonLabel)}</a></p>
<p style="font-size:12px;color:#555555">Se você não pediu isso, ignore este e-mail.</p>`,
  );
}
