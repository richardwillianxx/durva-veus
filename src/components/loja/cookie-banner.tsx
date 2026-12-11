"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { saveChoice, useCookieChoice } from "@/lib/cookie-consent";
import { recordCookieConsentAction } from "@/app/(loja)/cookies-actions";

const subscribe = () => () => {};

/** Banner de cookies (RN-09-002, TO-14): recusar é tão fácil quanto aceitar; nada marcado por padrão. */
export function CookieBanner() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { choice, reopen } = useCookieChoice();
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  if (!hydrated || (choice && !reopen)) return null;

  const decide = (a: boolean, m: boolean) => {
    saveChoice({ analytics: a, marketing: m });
    recordCookieConsentAction({ analytics: a, marketing: m }).catch(() => {});
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookies-titulo"
      className="border-border bg-surface fixed inset-x-0 bottom-0 z-50 border-t p-4 shadow-lg sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-md sm:rounded-3xl sm:border"
    >
      <h2 id="cookies-titulo" className="text-sm font-medium">
        Cookies
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Usamos cookies necessários para o site funcionar. Com a sua permissão, também usamos cookies de
        análise e de anúncios.{" "}
        <Link href="/politicas/cookies" className="underline">
          Saiba mais
        </Link>
        .
      </p>
      {custom && (
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked disabled /> Necessários (sempre ativos)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />{" "}
            Análise (Google Analytics)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />{" "}
            Anúncios (Meta Pixel)
          </label>
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="border-foreground min-h-11 rounded-full border px-3 text-sm"
          onClick={() => decide(false, false)}
        >
          Recusar
        </button>
        <button
          type="button"
          className="border-foreground min-h-11 rounded-full border px-3 text-sm"
          onClick={() => decide(true, true)}
        >
          Aceitar
        </button>
      </div>
      <button
        type="button"
        className="mt-2 min-h-11 w-full text-sm underline"
        onClick={() => (custom ? decide(analytics, marketing) : setCustom(true))}
      >
        {custom ? "Salvar minhas escolhas" : "Personalizar"}
      </button>
    </div>
  );
}

export function CookiePreferencesLink() {
  return (
    <button
      type="button"
      className="text-left"
      onClick={() => import("@/lib/cookie-consent").then((m) => m.openPreferences())}
    >
      Preferências de cookies
    </button>
  );
}
