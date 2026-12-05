const DEV_SECRET = "nyakiliba-development-secret-do-not-use-in-production-000000";

export const SESSION_COOKIE = "nyakiliba_session";
export const CSRF_COOKIE = "nyakiliba_csrf";
export const CSRF_FIELD = "csrf";
export const CSRF_HEADER = "x-csrf-token";

export function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET must be set to a random string of at least 32 characters in production.",
      );
    }
    return new TextEncoder().encode(DEV_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export function getSessionMaxAge(): number {
  const parsed = Number(process.env.SESSION_MAX_AGE);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 60 * 60 * 24 * 7;
}
