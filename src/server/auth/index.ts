import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { twoFactor } from "better-auth/plugins/two-factor";
import { v7 as uuidv7 } from "uuid";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema";
import { actionEmail, sendEmail } from "@/server/integrations/email";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Login (AT-04): e-mail e senha, Google opcional, 2FA TOTP obrigatório para o admin. */
export const auth = betterAuth({
  appName: "Durva Véus",
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: {
      users: schema.users,
      sessions: schema.sessions,
      accounts: schema.accounts,
      verifications: schema.verifications,
      twoFactors: schema.twoFactors,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Redefinir sua senha — Durva Véus",
        text: `Para criar uma nova senha, acesse: ${url}\nO link vale por 1 hora.`,
        html: actionEmail(
          "Redefinir sua senha",
          "Recebemos um pedido para criar uma nova senha.",
          "Criar nova senha",
          url,
        ),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Confirme seu e-mail — Durva Véus",
        text: `Confirme seu e-mail para ativar sua conta: ${url}`,
        html: actionEmail(
          "Confirme seu e-mail",
          "Falta só confirmar seu e-mail para ativar sua conta.",
          "Confirmar e-mail",
          url,
        ),
      });
    },
  },
  socialProviders:
    googleId && googleSecret ? { google: { clientId: googleId, clientSecret: googleSecret } } : undefined,
  user: {
    additionalFields: {
      phone: { type: "string", required: false, input: false },
      cpf: { type: "string", required: false, input: false, returned: false },
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isAnonymized: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 60, max: 3 },
      "/sign-in/magic-link": { window: 60, max: 3 },
      "/two-factor/verify-totp": { window: 60, max: 5 },
      "/two-factor/verify-backup-code": { window: 60, max: 5 },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
    database: { generateId: () => uuidv7() },
  },
  plugins: [
    twoFactor({ issuer: "Durva Véus" }),
    // Link mágico para clientes (AT-04). Admin com 2FA continua exigindo o código depois do link.
    magicLink({
      expiresIn: 15 * 60,
      sendMagicLink: async ({ email, url }) => {
        await sendEmail({
          to: email,
          subject: "Seu link para entrar — Durva Véus",
          text: `Use este link para entrar (vale 15 minutos): ${url}`,
          html: actionEmail(
            "Entrar na Durva Véus",
            "Clique no botão para entrar. O link vale por 15 minutos e só funciona uma vez.",
            "Entrar",
            url,
          ),
        });
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
