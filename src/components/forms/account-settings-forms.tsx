"use client";

import { useActionState, useEffect, useRef } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { initialActionState, type ActionState } from "@/lib/action-state";
import {
  confirmEmailChangeAction,
  updateEmailAction,
  updateNameAction,
  updatePasswordAction,
} from "@/actions/account";
import { PasswordInput } from "@/components/forms/password-input";

function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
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
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-semibold text-red-700">
      {message}
    </p>
  );
}

export function AccountNameForm({
  locale,
  csrf,
  messages,
  defaultName,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  defaultName: string;
}) {
  const [state, formAction, pending] = useActionState(updateNameAction, initialActionState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <FormMessage state={state} />

      <div>
        <label htmlFor="account-name" className="block text-sm font-semibold text-ink">
          {messages["account.displayName"]}
        </label>
        <input
          id="account-name"
          name="name"
          type="text"
          defaultValue={defaultName}
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          className="input mt-1 w-full"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "account-name-error" : undefined}
        />
        <FieldError id="account-name-error" message={errors.name?.[0]} />
      </div>

      <button type="submit" className="btn-primary" disabled={pending}>
        {messages["account.saveName"]}
      </button>
    </form>
  );
}

export function AccountEmailForm({
  locale,
  csrf,
  messages,
  defaultEmail,
  needsConfirmation,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  defaultEmail: string;
  needsConfirmation: boolean;
}) {
  const [state, formAction, pending] = useActionState(updateEmailAction, initialActionState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <FormMessage state={state} />

      <div>
        <label htmlFor="account-email" className="block text-sm font-semibold text-ink">
          {messages["account.loginEmail"]}
        </label>
        <input
          id="account-email"
          name="email"
          type="email"
          defaultValue={defaultEmail}
          required
          autoComplete="email"
          className="input mt-1 w-full"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "account-email-error" : undefined}
        />
        <FieldError id="account-email-error" message={errors.email?.[0]} />
      </div>

      <PasswordInput
        id="account-email-current-password"
        name="currentPassword"
        label={messages["auth.currentPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="current-password"
        required
        error={errors.currentPassword?.[0]}
      />

      <button type="submit" className="btn-primary" disabled={pending}>
        {messages["account.saveEmail"]}
      </button>

      {needsConfirmation ? (
        <p className="text-xs text-slate-500">{messages["account.emailPending"]}</p>
      ) : null}
    </form>
  );
}

export function AccountPasswordForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  const [state, formAction, pending] = useActionState(updatePasswordAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state.errors ?? {};

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <FormMessage state={state} />

      <PasswordInput
        id="account-current-password"
        name="currentPassword"
        label={messages["auth.currentPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="current-password"
        required
        error={errors.currentPassword?.[0]}
      />

      <PasswordInput
        id="account-new-password"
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
        id="account-confirm-password"
        name="confirmPassword"
        label={messages["auth.confirmPassword"]}
        showLabel={messages["auth.showPassword"]}
        hideLabel={messages["auth.hidePassword"]}
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.[0]}
      />

      <button type="submit" className="btn-primary" disabled={pending}>
        {messages["auth.changePassword"]}
      </button>
    </form>
  );
}

export function ConfirmEmailForm({
  locale,
  csrf,
  messages,
  token,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  token: string;
}) {
  const [state, formAction, pending] = useActionState(confirmEmailChangeAction, initialActionState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />

      <button type="submit" className="btn-primary" disabled={pending || token.length === 0}>
        {messages["account.confirmEmailButton"]}
      </button>
    </form>
  );
}
