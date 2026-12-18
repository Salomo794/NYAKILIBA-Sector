"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { validateCsrf } from "@/lib/auth/csrf";
import { getMessages } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { getClientIp, normalizeIp } from "@/lib/request";
import {
  changePasswordSchema,
  fieldErrors,
  forgotPasswordSchema,
  formDataToObject,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import { sendPasswordResetEmail } from "@/lib/email";
import type { ActionState } from "@/lib/action-state";

const DUMMY_HASH = "$2b$12$z0uvrt4LGAVJ3OrXJdqfb.yS8bSZDjdYX0zwHxI6YWz8pMHfATwTG";

function resolveLocale(raw: Record<string, string>): Locale {
  return isLocale(raw.locale) ? raw.locale : "rw";
}

function safeNext(value: string | undefined, locale: Locale, role: string): string {
  const fallback = role === "ADMIN" || role === "STAFF" ? `/${locale}/admin` : `/${locale}/account`;
  if (!value) return fallback;
  if (!value.startsWith(`/${locale}/`) || value.startsWith("//")) return fallback;
  return value;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function loginAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const ip = normalizeIp(await getClientIp());
  const key = `login:${ip}:${(raw.email ?? "").toLowerCase()}`;
  if (!rateLimit(key, 8, 15 * 60 * 1000).success) {
    return { status: "error", message: messages["auth.tooMany"] };
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const passwordOk = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !passwordOk) {
    return { status: "error", message: messages["auth.invalidCredentials"] };
  }
  if (!user.isActive) {
    return { status: "error", message: messages["auth.accountDisabled"] };
  }

  resetRateLimit(key);
  await createSession({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    sv: user.sessionVersion,
  });

  // An account whose password was set by an administrator must choose its own first.
  if (user.mustChangePassword) {
    redirect(`/${locale}/account/password`);
  }

  redirect(safeNext(typeof raw.next === "string" ? raw.next : undefined, locale, user.role));
}

export async function registerAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const ip = normalizeIp(await getClientIp());
  if (!rateLimit(`register:${ip}`, 5, 60 * 60 * 1000).success) {
    return { status: "error", message: messages["auth.tooMany"] };
  }

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return {
      status: "error",
      message: messages["auth.emailTaken"],
      errors: { email: [messages["auth.emailTaken"]] },
    };
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      role: "RESIDENT",
    },
  });

  await createSession({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    sv: user.sessionVersion,
  });

  redirect(`/${locale}/account`);
}

export async function forgotPasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const ip = normalizeIp(await getClientIp());
  if (!rateLimit(`forgot:${ip}`, 5, 60 * 60 * 1000).success) {
    return { status: "error", message: messages["auth.tooMany"] };
  }

  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });

  if (user) {
    const token = randomBytes(32).toString("hex");
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await prisma.passwordResetToken.create({
      data: {
        tokenHash: hashToken(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await sendPasswordResetEmail(user.email, token);
  }

  return { status: "success", message: messages["auth.resetSent"] };
}

export async function resetPasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt < new Date() || !record.user.isActive) {
    return { status: "error", message: messages["auth.resetInvalid"] };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.deleteMany({
      where: { userId: record.userId, id: { not: record.id }, usedAt: null },
    }),
  ]);

  return { status: "success", message: messages["auth.resetDone"] };
}

export async function changePasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  const current = await getCurrentUser();
  if (!current) {
    redirect(`/${locale}/login`);
  }

  const user = await prisma.user.findUnique({ where: { id: current.id } });
  if (!user || !user.isActive) {
    return { status: "error", message: messages["auth.invalidCredentials"] };
  }

  const parsed = changePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: messages["common.error"],
      errors: fieldErrors(parsed.error),
    };
  }

  if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return {
      status: "error",
      message: messages["auth.invalidCredentials"],
      errors: { currentPassword: [messages["auth.invalidCredentials"]] },
    };
  }

  if (await verifyPassword(parsed.data.password, user.passwordHash)) {
    return {
      status: "error",
      message: messages["auth.passwordUnchanged"],
      errors: { password: [messages["auth.passwordUnchanged"]] },
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const sessionVersion = user.sessionVersion + 1;
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, mustChangePassword: false, sessionVersion },
  });
  await createSession({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    sv: sessionVersion,
  });

  redirect(`/${locale}/account`);
}

export async function logoutAction(formData: FormData): Promise<void> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  if (await validateCsrf(formData)) {
    await destroySession();
  }
  redirect(`/${locale}`);
}
