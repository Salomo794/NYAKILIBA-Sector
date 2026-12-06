"use client";

import { useActionState } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { initialActionState } from "@/lib/action-state";
import { changePasswordAction } from "@/actions/auth";
import { PasswordInput } from "@/components/forms/password-input";

export function ChangePasswordForm({
  locale,
  csrf,
  messages,
  mustChange,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  mustChange: boolean;
}) {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialActionState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="card space-y-4 p-6">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
              : "rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
          }
        >
          {state.message}
        </p>
      ) : null}

      <PasswordInput
        id="current-password"
        name="currentPassword"
        label={messages["auth.currentPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="current-password"
        required
        error={errors.currentPassword?.[0]}
      />

      <PasswordInput
        id="new-password"
        name="password"
        label={messages["auth.newPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="new-password"
        required
        help={messages["auth.passwordHint"]}
        error={errors.password?.[0]}
      />

      <PasswordInput
        id="confirm-password"
        name="confirmPassword"
        label={messages["auth.confirmPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.[0]}
      />

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? messages["auth.saving"] : messages["auth.resetPassword"]}
      </button>

      {mustChange ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {messages["auth.mustChangePasswordIntro"]}
        </p>
      ) : null}
    </form>
  );
}
