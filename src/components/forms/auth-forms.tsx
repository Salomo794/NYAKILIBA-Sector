"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { initialActionState } from "@/lib/action-state";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
} from "@/actions/auth";
import { FieldError } from "@/components/forms/field-error";

function FormAlert({ status, message }: { status: string; message?: string }) {
  if (!message) return null;
  if (status === "success") {
    return (
      <p
        role="status"
        className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
      >
        {message}
      </p>
    );
  }
  if (status === "error") {
    return (
      <p
        role="alert"
        className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
      >
        {message}
      </p>
    );
  }
  return null;
}

export function LoginForm({
  locale,
  csrf,
  messages,
  next,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  next?: string;
}) {
  const [state, action, pending] = useActionState(loginAction, initialActionState);

  return (
    <form action={action} className="card p-6" noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <FormAlert status={state.status} message={state.message} />

      <div>
        <label htmlFor="login-email" className="label">
          {messages["auth.email"]}
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="input"
          aria-invalid={!!state.errors?.email}
        />
        <FieldError errors={state.errors?.email} />
      </div>

      <div className="mt-4">
        <label htmlFor="login-password" className="label">
          {messages["auth.password"]}
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          maxLength={72}
          autoComplete="current-password"
          className="input"
          aria-invalid={!!state.errors?.password}
        />
        <FieldError errors={state.errors?.password} />
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
        {pending ? messages["auth.loggingIn"] : messages["auth.login"]}
      </button>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href={`/${locale}/forgot-password`} className="link">
          {messages["auth.forgotPassword"]}
        </Link>
        <p className="text-slate-600">
          {messages["auth.noAccount"]}{" "}
          <Link href={`/${locale}/register`} className="link">
            {messages["auth.register"]}
          </Link>
        </p>
      </div>
    </form>
  );
}

export function RegisterForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  const [state, action, pending] = useActionState(registerAction, initialActionState);

  return (
    <form action={action} className="card p-6" noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <FormAlert status={state.status} message={state.message} />

      <div>
        <label htmlFor="register-name" className="label">
          {messages["auth.name"]}
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className="input"
          aria-invalid={!!state.errors?.name}
        />
        <FieldError errors={state.errors?.name} />
      </div>

      <div className="mt-4">
        <label htmlFor="register-email" className="label">
          {messages["auth.email"]}
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="input"
          aria-invalid={!!state.errors?.email}
        />
        <FieldError errors={state.errors?.email} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="register-password" className="label">
            {messages["auth.password"]}
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            required
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
            className="input"
            aria-invalid={!!state.errors?.password}
            aria-describedby="register-password-help"
          />
          <p id="register-password-help" className="field-help">
            {messages["auth.passwordHint"]}
          </p>
          <FieldError errors={state.errors?.password} />
        </div>
        <div>
          <label htmlFor="register-confirm" className="label">
            {messages["auth.confirmPassword"]}
          </label>
          <input
            id="register-confirm"
            name="confirmPassword"
            type="password"
            required
            maxLength={72}
            autoComplete="new-password"
            className="input"
            aria-invalid={!!state.errors?.confirmPassword}
          />
          <FieldError errors={state.errors?.confirmPassword} />
        </div>
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
        {pending ? messages["auth.registering"] : messages["auth.register"]}
      </button>

      <p className="mt-5 text-sm text-slate-600">
        {messages["auth.alreadyAccount"]}{" "}
        <Link href={`/${locale}/login`} className="link">
          {messages["auth.login"]}
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  const [state, action, pending] = useActionState(forgotPasswordAction, initialActionState);

  return (
    <form action={action} className="card p-6" noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <FormAlert status={state.status} message={state.message} />

      <div>
        <label htmlFor="forgot-email" className="label">
          {messages["auth.email"]}
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="input"
          aria-invalid={!!state.errors?.email}
        />
        <FieldError errors={state.errors?.email} />
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
        {pending ? messages["auth.sendingReset"] : messages["auth.sendReset"]}
      </button>

      <p className="mt-5 text-sm">
        <Link href={`/${locale}/login`} className="link">
          {messages["auth.login"]}
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({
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
  const [state, action, pending] = useActionState(resetPasswordAction, initialActionState);

  return (
    <form action={action} className="card p-6" noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />

      <FormAlert status={state.status} message={state.message} />

      <div>
        <label htmlFor="reset-password" className="label">
          {messages["auth.newPassword"]}
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          required
          minLength={10}
          maxLength={72}
          autoComplete="new-password"
          className="input"
          aria-invalid={!!state.errors?.password}
          aria-describedby="reset-password-help"
        />
        <p id="reset-password-help" className="field-help">
          {messages["auth.passwordHint"]}
        </p>
        <FieldError errors={state.errors?.password} />
      </div>

      <div className="mt-4">
        <label htmlFor="reset-confirm" className="label">
          {messages["auth.confirmPassword"]}
        </label>
        <input
          id="reset-confirm"
          name="confirmPassword"
          type="password"
          required
          maxLength={72}
          autoComplete="new-password"
          className="input"
          aria-invalid={!!state.errors?.confirmPassword}
        />
        <FieldError errors={state.errors?.confirmPassword} />
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
        {pending ? messages["auth.resetting"] : messages["auth.resetPassword"]}
      </button>

      {state.status === "success" ? (
        <p className="mt-5 text-sm">
          <Link href={`/${locale}/login`} className="link">
            {messages["auth.login"]}
          </Link>
        </p>
      ) : null}
    </form>
  );
}
