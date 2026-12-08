"use client";

import { useSyncExternalStore } from "react";

/** Escolha de cookies guardada no navegador (cookie necessário). Versão nova da política pede a escolha de novo. */
export const CONSENT_VERSION = "2026-12-08";
const COOKIE = "durva_cookies";

export type CookieChoice = { v: string; analytics: boolean; marketing: boolean };

export function readChoice(): CookieChoice | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) as CookieChoice;
    return parsed.v === CONSENT_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();
let reopen = false;

export function saveChoice(choice: Omit<CookieChoice, "v">) {
  const value = encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, ...choice }));
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${value}; Path=/; Max-Age=${180 * 86400}; SameSite=Lax${secure}`;
  reopen = false;
  listeners.forEach((l) => l());
}

export function openPreferences() {
  reopen = true;
  listeners.forEach((l) => l());
}

let snapshot: { choice: CookieChoice | null; reopen: boolean; key: string } = {
  choice: null,
  reopen: false,
  key: "",
};
function getSnapshot() {
  const choice = readChoice();
  const key = `${JSON.stringify(choice)}|${reopen}`;
  if (key !== snapshot.key) snapshot = { choice, reopen, key };
  return snapshot;
}
const serverSnapshot = { choice: null, reopen: false, key: "server" };

export function useCookieChoice() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getSnapshot,
    () => serverSnapshot,
  );
}
