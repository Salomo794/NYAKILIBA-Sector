"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  changeOwnEmail,
  changeOwnName,
  changeOwnPassword,
  confirmEmailChange,
  type AccountErrorCode,
  type AccountField,
} from "@/lib/account";
import { accountMailer, accountRepo } from "@/lib/account-repo";
import { validateCsrf } from "@/lib/auth/csrf";
import { createSession, getCurrentUser } from "@/lib/auth/session";
import { getMessages, type Messages } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { rateLimit } from "@/lib/rate-limit";
import { formDataToObject } from "@/lib/validation";
import type { ActionState } from "@/lib/action-state";

function resolveLocale(raw: Record<string, string>): Locale {
  return isLocale(raw.locale) ? raw.locale : "rw";
}

const ERROR_KEYS: Record<AccountErrorCode, keyof Messages> = {
  invalidName: "account.nameInvalid",
  invalidEmail: "account.emailInvalid",
  currentPasswordRequired: "account.currentPasswordRequired",
  invalidPassword: "account.passwordWeak",
  passwordMismatch: "account.passwordMismatch",
  wrongPassword: "account.passwordWrong",
  passwordUnchanged: "account.passwordSame",
  emailUnchanged: "account.emailUnchanged",
  emailTaken: "account.emailTaken",
  invalidToken: "account.confirmEmailInvalid",
  accountUnavailable: "account.accountUnavailable",
};

function failure(
  code: AccountErrorCode,
  field: AccountField | undefined,
  messages: Messages,
): ActionState {
  const message = messages[ERROR_KEYS[code]];
  return {
    status: "error",
    message,
    errors: field ? { [field]: [message] } : undefined,
  };
}

function refreshViews(locale: Locale): void {
  revalidatePath(`/${locale}/account/settings`);
  revalidatePath(`/${locale}/account`);
  revalidatePath(`/${locale}/admin`, "layout");
}

export async function updateNameAction(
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
  if (!current) redirect(`/${locale}/login`);

  if (!rateLimit(`account-name:${current.id}`, 10, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["account.rateLimited"] };
  }

  const result = await changeOwnName(accountRepo, current.id, raw);
  if (!result.ok) return failure(result.code, result.field, messages);

  await createSession({
    sub: current.id,
    role: current.role,
    email: current.email,
    name: result.value.name,
    sv: current.sessionVersion,
  });
  refreshViews(locale);

  return { status: "success", message: messages["account.nameUpdated"] };
}

export async function updateEmailAction(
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
  if (!current) redirect(`/${locale}/login`);

  if (!rateLimit(`account-email:${current.id}`, 5, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["account.rateLimited"] };
  }

  const result = await changeOwnEmail(accountRepo, accountMailer, current.id, raw);
  if (!result.ok) return failure(result.code, result.field, messages);

  if (result.value.status === "changed") {
    await createSession({
      sub: current.id,
      role: current.role,
      email: result.value.email,
      name: current.name,
      sv: current.sessionVersion,
    });
    refreshViews(locale);
    return { status: "success", message: messages["account.emailUpdated"] };
  }

  return { status: "success", message: messages["account.emailPending"] };
}

export async function updatePasswordAction(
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
  if (!current) redirect(`/${locale}/login`);

  if (!rateLimit(`account-password:${current.id}`, 5, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["account.rateLimited"] };
  }

  const result = await changeOwnPassword(accountRepo, current.id, raw);
  if (!result.ok) return failure(result.code, result.field, messages);

  // The password change bumped sessionVersion, which invalidates every older
  // cookie. Re-issue this device's cookie with the new version so the person
  // making the change stays signed in while all other sessions end.
  await createSession({
    sub: current.id,
    role: current.role,
    email: current.email,
    name: current.name,
    sv: result.value.sessionVersion,
  });
  refreshViews(locale);

  return { status: "success", message: messages["account.passwordUpdated"] };
}

export async function confirmEmailChangeAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const locale = resolveLocale(raw);
  const messages = getMessages(locale);

  if (!(await validateCsrf(formData))) {
    return { status: "error", message: messages["admin.csrf"] };
  }

  if (!rateLimit(`account-confirm:${raw.token ?? "none"}`, 10, 10 * 60 * 1000).success) {
    return { status: "error", message: messages["account.rateLimited"] };
  }

  const result = await confirmEmailChange(accountRepo, accountMailer, raw.token ?? "");
  if (!result.ok) return failure(result.code, result.field, messages);

  const current = await getCurrentUser();
  if (current && current.id === result.value.userId) {
    await createSession({
      sub: current.id,
      role: current.role,
      email: result.value.email,
      name: current.name,
      sv: current.sessionVersion,
    });
  }
  refreshViews(locale);

  return { status: "success", message: messages["account.confirmEmailDone"] };
}
