export const KIOSK_SESSION_COOKIE = "kiosk_session";
export const KIOSK_SESSION_MAX_AGE = 60 * 60 * 8;

const textEncoder = new TextEncoder();

async function importSigningKey(secret: string) {
  if (secret.length < 32) throw new Error("KIOSK_COOKIE_SECRET must be at least 32 characters.");
  return globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function payload(expiresAt: string) {
  return `kiosk-session:v1:${expiresAt}`;
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string) {
  return new Uint8Array(hex.match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16)) ?? []);
}

export async function createKioskSessionToken(secret: string) {
  const expiresAt = String(Math.floor(Date.now() / 1000) + KIOSK_SESSION_MAX_AGE);
  const key = await importSigningKey(secret);
  const signature = await globalThis.crypto.subtle.sign("HMAC", key, textEncoder.encode(payload(expiresAt)));
  return `v1.${expiresAt}.${toHex(new Uint8Array(signature))}`;
}

export async function isValidKioskSession(token: string | undefined, secret: string | undefined) {
  const parts = token?.match(/^v1\.(\d{10})\.([a-f0-9]{64})$/);
  if (!parts || !secret || Number(parts[1]) <= Math.floor(Date.now() / 1000)) return false;
  try {
    const key = await importSigningKey(secret);
    return globalThis.crypto.subtle.verify("HMAC", key, fromHex(parts[2]), textEncoder.encode(payload(parts[1])));
  } catch {
    return false;
  }
}
