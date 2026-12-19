"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  createKioskSessionToken,
  KIOSK_SESSION_COOKIE,
  KIOSK_SESSION_MAX_AGE,
} from "@/app/(kiosk)/kiosk-login/kioskAuth";

function pinMatches(input: string, expected: string) {
  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export async function unlockKiosk(pin: string): Promise<
  { ok: true } | { ok: false; message: string }
> {
  const expectedPin = process.env.KIOSK_PIN;
  const signingSecret = process.env.KIOSK_COOKIE_SECRET;
  console.log("[KIOSK DEBUG] KIOSK_PIN terbaca:", process.env.KIOSK_PIN ? "ADA" : "UNDEFINED");
  console.log("[KIOSK DEBUG] panjang secret:", process.env.KIOSK_COOKIE_SECRET?.length ?? 0);
  console.log("[KIOSK DEBUG] input pin length:", pin.length);
  if (!expectedPin || !signingSecret || signingSecret.length < 32) {
    console.error("Kiosk authentication requires KIOSK_PIN and a 32-character KIOSK_COOKIE_SECRET.");
    return { ok: false, message: "Layanan kiosk belum siap. Hubungi petugas." };
  }
  if (typeof pin !== "string" || !pinMatches(pin, expectedPin)) {
    return { ok: false, message: "PIN Kiosk salah. Silakan coba lagi." };
  }

  const token = await createKioskSessionToken(signingSecret);
  const cookieStore = await cookies();
  cookieStore.set(KIOSK_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: KIOSK_SESSION_MAX_AGE,
  });
  return { ok: true };
}

export async function lockKiosk() {
  const cookieStore = await cookies();
  cookieStore.delete(KIOSK_SESSION_COOKIE);
}
