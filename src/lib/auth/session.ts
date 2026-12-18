import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/config";
import { getSessionMaxAge, SESSION_COOKIE } from "./secret";
import { signSessionToken, verifySessionToken, type SessionInput, type SessionPayload } from "./token";
import { isAdmin, isStaff } from "./rbac";

export type { SessionPayload };
export { verifySessionToken };

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  sessionVersion: number;
};

export async function createSession(payload: SessionInput): Promise<void> {
  const maxAge = getSessionMaxAge();
  const token = await signSessionToken(payload);

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function isSessionVersionCurrent(
  tokenVersion: number | undefined,
  userVersion: number,
): boolean {
  return (tokenVersion ?? 0) === userVersion;
}

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
});

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, role: true, isActive: true, sessionVersion: true },
  });

  if (!user || !user.isActive) return null;
  // A password change bumps sessionVersion, so cookies issued before it stop working.
  if (!isSessionVersionCurrent(session.sv, user.sessionVersion)) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    sessionVersion: user.sessionVersion,
  };
});

export async function requireUser(locale: Locale, nextPath?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    const next = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/${locale}/login${next}`);
  }
  return user;
}

export async function requireStaff(locale: Locale, nextPath?: string): Promise<CurrentUser> {
  const user = await requireUser(locale, nextPath);
  if (!isStaff(user.role)) {
    redirect(`/${locale}/account?error=forbidden`);
  }
  return user;
}

export async function requireAdmin(locale: Locale, nextPath?: string): Promise<CurrentUser> {
  const user = await requireUser(locale, nextPath);
  if (!isAdmin(user.role)) {
    redirect(`/${locale}/admin?error=forbidden`);
  }
  return user;
}
