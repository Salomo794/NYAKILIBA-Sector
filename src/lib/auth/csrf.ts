import { cookies, headers } from "next/headers";
import { CSRF_COOKIE, CSRF_FIELD, CSRF_HEADER } from "./secret";

export function generateCsrfToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function cookieToken(): Promise<string> {
  const jar = await cookies();
  return jar.get(CSRF_COOKIE)?.value ?? "";
}

export async function getCsrfToken(): Promise<string> {
  const fromCookie = await cookieToken();
  if (fromCookie) return fromCookie;
  // First visit: middleware mints the token and passes it on the request so the
  // form can embed it before the cookie round-trips to the browser.
  return (await headers()).get(CSRF_HEADER) ?? "";
}

export async function validateCsrf(formData: FormData): Promise<boolean> {
  const submitted = formData.get(CSRF_FIELD);
  if (typeof submitted !== "string" || submitted.length < 16) return false;
  const expected = await cookieToken();
  if (!expected || expected.length < 16) return false;

  const submittedBytes = new TextEncoder().encode(submitted);
  const expectedBytes = new TextEncoder().encode(expected);

  if (submittedBytes.length !== expectedBytes.length) return false;

  let mismatch = 0;
  for (let i = 0; i < submittedBytes.length; i += 1) {
    mismatch |= (submittedBytes[i] ?? 0) ^ (expectedBytes[i] ?? 0);
  }
  return mismatch === 0;
}

export function csrfFieldName(): string {
  return CSRF_FIELD;
}
