import { cookies } from "next/headers";
import { CSRF_COOKIE, CSRF_FIELD } from "./secret";

export function generateCsrfToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function getCsrfToken(): Promise<string> {
  const jar = await cookies();
  return jar.get(CSRF_COOKIE)?.value ?? "";
}

export async function validateCsrf(formData: FormData): Promise<boolean> {
  const submitted = formData.get(CSRF_FIELD);
  if (typeof submitted !== "string" || submitted.length < 16) return false;
  const expected = await getCsrfToken();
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
