"use client";

import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// O formulário de login trata `twoFactorRedirect` e leva à tela do código.
export const authClient = createAuthClient({ plugins: [twoFactorClient()] });
