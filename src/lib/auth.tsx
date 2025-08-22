"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

/** Kunci dan TTL sesi */
export const AUTH_STORAGE_KEY = "expiredSession";
/** Default masa berlaku sesi (8 jam) */
export const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

const now = () => Date.now();

/** Set expiry ke localStorage, default sekarang + TTL */
export function setSessionExpiry(expiryMs = now() + SESSION_TTL_MS) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, String(expiryMs));
  } catch {}
}

/** Ambil expiry ms dari localStorage (null jika tak ada/invalid) */
export function getSessionExpiry(): number | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/** Hapus sesi dari localStorage */
export function clearSession() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {}
}

/** Cek apakah sesi valid (ada & belum lewat) */
export function isSessionValid(): boolean {
  const exp = getSessionExpiry();
  if (!exp) return false;
  return now() <= exp;
}

/** Sisa waktu sesi dalam ms (negatif jika sudah lewat) */
export function getRemainingMs(): number {
  const exp = getSessionExpiry();
  if (!exp) return -1;
  return exp - now();
}

/** Login fixed credentials. True jika cocok & sesi dibuat. */
export async function loginWithStaticCredentials(
  email: string,
  password: string
) {
  const VALID_EMAIL = "admin@agriflow.com";
  const VALID_PASS = "12345678";

  // simulasi minimal (jika mau tampilkan loading)
  await new Promise((r) => setTimeout(r, 250));

  const ok =
    email.trim().toLowerCase() === VALID_EMAIL && password === VALID_PASS;
  if (ok) {
    setSessionExpiry(now() + SESSION_TTL_MS);
  }
  return ok;
}

/** Hook untuk mengharuskan sesi valid.
 *  Jika tidak valid/expired: hapus sesi dan redirect ke redirectTo (default "/").
 */
export function useRequireSession(redirectTo: string = "/") {
  const router = useRouter();
  const [valid, setValid] = useState<boolean>(true);
  const pathname = usePathname();

  useEffect(() => {
    const check = () => {
      const validNow = isSessionValid();
      setValid(validNow);
      if (!validNow && pathname !== "/login") {
        clearSession();
        router.push(redirectTo);
      }
    };

    check();

    const onVisibility = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [router, redirectTo, pathname]);

  return valid;
}

/** Hook logout: hapus sesi dan (opsional) redirect. */
export function useLogout(defaultRedirect?: string) {
  const router = useRouter();

  return useCallback(
    (to?: string) => {
      clearSession();
      const target = to ?? defaultRedirect;
      if (target) router.push(target);
    },
    [router, defaultRedirect]
  );
}

/** Hook kecil untuk membaca info sesi (valid & sisa waktu) */
export function useSessionInfo() {
  const [exp, setExp] = useState<number | null>(null);

  useEffect(() => {
    setExp(getSessionExpiry());
  }, []);

  const valid = useMemo(() => {
    return exp ? now() <= exp : false;
  }, [exp]);

  const remainingMs = useMemo(() => {
    return exp ? exp - now() : -1;
  }, [exp]);

  return { valid, exp, remainingMs };
}
