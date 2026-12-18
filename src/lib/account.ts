import { createHash, randomBytes } from "node:crypto";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  accountEmailSchema,
  accountNameSchema,
  accountPasswordSchema,
} from "@/lib/validation";

/**
 * Self-service account settings. Every function here acts on the signed-in
 * user's own id: the actor id is passed separately from the submitted form, so
 * a crafted `userId` field in the form can never target another account.
 *
 * Storage and email delivery are injected so the rules can be unit tested
 * without a database or an SMTP server.
 */

export type AccountUserRecord = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  isActive: boolean;
  mustChangePassword: boolean;
  sessionVersion: number;
};

export type AuditAction =
  | "account.name_changed"
  | "account.password_changed"
  | "account.email_change_requested"
  | "account.email_changed";

export type AuditEntry = {
  actorId: string;
  actorEmail: string;
  action: AuditAction;
  /** Non-secret context only, for example "old=... new=...". */
  detail?: string;
};

export type EmailChangeTokenRecord = {
  id: string;
  userId: string;
  newEmail: string;
  expiresAt: Date;
  usedAt: Date | null;
};

export type AccountRepo = {
  findUserById(id: string): Promise<AccountUserRecord | null>;
  findUserByEmail(email: string): Promise<AccountUserRecord | null>;
  updateName(id: string, name: string): Promise<void>;
  updateEmail(id: string, email: string): Promise<void>;
  updatePassword(
    id: string,
    data: { passwordHash: string; sessionVersion: number },
  ): Promise<void>;
  recordAudit(entry: AuditEntry): Promise<void>;
  createEmailChangeToken(input: {
    userId: string;
    tokenHash: string;
    newEmail: string;
    expiresAt: Date;
  }): Promise<void>;
  deleteEmailChangeTokens(userId: string): Promise<void>;
  findEmailChangeToken(tokenHash: string): Promise<EmailChangeTokenRecord | null>;
  markEmailChangeTokenUsed(id: string): Promise<void>;
};

export type AccountMailer = {
  configured(): boolean;
  sendEmailChangeConfirmation(input: {
    to: string;
    token: string;
    currentEmail: string;
  }): Promise<void>;
  sendEmailChangedNotice(input: { to: string; newEmail: string }): Promise<void>;
};

export type AccountField =
  | "name"
  | "email"
  | "currentPassword"
  | "password"
  | "confirmPassword";

export type AccountErrorCode =
  | "invalidName"
  | "invalidEmail"
  | "currentPasswordRequired"
  | "invalidPassword"
  | "passwordMismatch"
  | "wrongPassword"
  | "passwordUnchanged"
  | "emailUnchanged"
  | "emailTaken"
  | "invalidToken"
  | "accountUnavailable";

export type AccountResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: AccountErrorCode; field?: AccountField };

const EMAIL_CHANGE_TTL_MS = 60 * 60 * 1000;

export function createEmailChangeTokenValue(): string {
  return randomBytes(32).toString("hex");
}

export function hashEmailChangeToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function issueField(error: { issues: Array<{ path: readonly PropertyKey[] }> }): string {
  return String(error.issues[0]?.path[0] ?? "");
}

async function loadOwnAccount(
  repo: AccountRepo,
  actorId: string,
): Promise<AccountUserRecord | null> {
  const user = await repo.findUserById(actorId);
  return user && user.isActive ? user : null;
}

export async function changeOwnName(
  repo: AccountRepo,
  actorId: string,
  form: Record<string, string>,
): Promise<AccountResult<{ name: string }>> {
  const parsed = accountNameSchema.safeParse(form);
  if (!parsed.success) {
    return { ok: false, code: "invalidName", field: "name" };
  }

  const user = await loadOwnAccount(repo, actorId);
  if (!user) return { ok: false, code: "accountUnavailable" };

  await repo.updateName(user.id, parsed.data.name);
  await repo.recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "account.name_changed",
  });

  return { ok: true, value: { name: parsed.data.name } };
}

export async function changeOwnEmail(
  repo: AccountRepo,
  mailer: AccountMailer,
  actorId: string,
  form: Record<string, string>,
  options: { now?: Date } = {},
): Promise<AccountResult<{ status: "changed" | "pending"; email: string }>> {
  const parsed = accountEmailSchema.safeParse(form);
  if (!parsed.success) {
    return issueField(parsed.error) === "email"
      ? { ok: false, code: "invalidEmail", field: "email" }
      : { ok: false, code: "currentPasswordRequired", field: "currentPassword" };
  }

  const user = await loadOwnAccount(repo, actorId);
  if (!user) return { ok: false, code: "accountUnavailable" };

  if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, code: "wrongPassword", field: "currentPassword" };
  }

  if (parsed.data.email === user.email) {
    return { ok: false, code: "emailUnchanged", field: "email" };
  }

  const existing = await repo.findUserByEmail(parsed.data.email);
  if (existing && existing.id !== user.id) {
    return { ok: false, code: "emailTaken", field: "email" };
  }

  // With mail configured the new address must be confirmed before it becomes
  // the login email; without mail the verified current password is enough.
  if (mailer.configured()) {
    const token = createEmailChangeTokenValue();
    const expiresAt = new Date((options.now ?? new Date()).getTime() + EMAIL_CHANGE_TTL_MS);

    await repo.deleteEmailChangeTokens(user.id);
    await repo.createEmailChangeToken({
      userId: user.id,
      tokenHash: hashEmailChangeToken(token),
      newEmail: parsed.data.email,
      expiresAt,
    });
    await mailer.sendEmailChangeConfirmation({
      to: parsed.data.email,
      token,
      currentEmail: user.email,
    });
    await repo.recordAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: "account.email_change_requested",
      detail: `new=${parsed.data.email}`,
    });

    return { ok: true, value: { status: "pending", email: parsed.data.email } };
  }

  await repo.updateEmail(user.id, parsed.data.email);
  await repo.recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "account.email_changed",
    detail: `old=${user.email} new=${parsed.data.email}`,
  });
  await mailer.sendEmailChangedNotice({ to: user.email, newEmail: parsed.data.email });

  return { ok: true, value: { status: "changed", email: parsed.data.email } };
}

export async function changeOwnPassword(
  repo: AccountRepo,
  actorId: string,
  form: Record<string, string>,
): Promise<AccountResult<{ sessionVersion: number; user: AccountUserRecord }>> {
  const parsed = accountPasswordSchema.safeParse(form);
  if (!parsed.success) {
    const field = issueField(parsed.error);
    if (field === "confirmPassword") {
      return { ok: false, code: "passwordMismatch", field: "confirmPassword" };
    }
    if (field === "password") {
      return { ok: false, code: "invalidPassword", field: "password" };
    }
    return { ok: false, code: "currentPasswordRequired", field: "currentPassword" };
  }

  const user = await loadOwnAccount(repo, actorId);
  if (!user) return { ok: false, code: "accountUnavailable" };

  if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, code: "wrongPassword", field: "currentPassword" };
  }

  if (await verifyPassword(parsed.data.password, user.passwordHash)) {
    return { ok: false, code: "passwordUnchanged", field: "password" };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const sessionVersion = user.sessionVersion + 1;

  await repo.updatePassword(user.id, { passwordHash, sessionVersion });
  await repo.recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "account.password_changed",
  });

  return {
    ok: true,
    value: {
      sessionVersion,
      user: { ...user, passwordHash, mustChangePassword: false, sessionVersion },
    },
  };
}

export async function confirmEmailChange(
  repo: AccountRepo,
  mailer: AccountMailer,
  rawToken: string,
  options: { now?: Date } = {},
): Promise<AccountResult<{ userId: string; email: string; previousEmail: string }>> {
  if (!rawToken || rawToken.length < 32) {
    return { ok: false, code: "invalidToken" };
  }

  const record = await repo.findEmailChangeToken(hashEmailChangeToken(rawToken));
  const now = options.now ?? new Date();
  if (!record || record.usedAt || record.expiresAt.getTime() <= now.getTime()) {
    return { ok: false, code: "invalidToken" };
  }

  const user = await loadOwnAccount(repo, record.userId);
  if (!user) return { ok: false, code: "accountUnavailable" };

  const existing = await repo.findUserByEmail(record.newEmail);
  if (existing && existing.id !== user.id) {
    return { ok: false, code: "emailTaken", field: "email" };
  }

  await repo.updateEmail(user.id, record.newEmail);
  await repo.markEmailChangeTokenUsed(record.id);
  await repo.deleteEmailChangeTokens(user.id);
  await repo.recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "account.email_changed",
    detail: `old=${user.email} new=${record.newEmail}`,
  });
  await mailer.sendEmailChangedNotice({ to: user.email, newEmail: record.newEmail });

  return {
    ok: true,
    value: { userId: user.id, email: record.newEmail, previousEmail: user.email },
  };
}
