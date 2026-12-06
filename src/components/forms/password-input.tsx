"use client";

import { useState } from "react";

type AutoComplete = "current-password" | "new-password" | "off";

export type PasswordInputProps = {
  id: string;
  name: string;
  label: string;
  /** Translated "Show password" label. */
  showLabel: string;
  /** Translated "Hide password" label. */
  hideLabel: string;
  autoComplete?: AutoComplete;
  required?: boolean;
  defaultValue?: string;
  help?: string;
  error?: string;
  disabled?: boolean;
};

const inputClass =
  "input w-full pr-12 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden";

const toggleClass =
  "absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg " +
  "text-slate-500 transition-colors hover:text-brand-700 " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-brand-600 dark:text-slate-300 dark:hover:text-white";

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12S6 5.5 12 5.5c1.6 0 3 .4 4.2 1M21.5 12S18 18.5 12 18.5c-1.6 0-3-.4-4.2-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

/**
 * Password field with a show/hide toggle.
 * The toggle is a real <button type="button"> so it never submits the form,
 * and it exposes its state through aria-pressed plus a translated aria-label.
 */
export function PasswordInput({
  id,
  name,
  label,
  showLabel,
  hideLabel,
  autoComplete = "current-password",
  required = false,
  defaultValue,
  help,
  error,
  disabled = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const toggleLabel = visible ? hideLabel : showLabel;

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="text-brand-700"> *</span> : null}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          defaultValue={defaultValue}
          className={inputClass}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          aria-label={toggleLabel}
          aria-controls={id}
          title={toggleLabel}
          tabIndex={0}
          disabled={disabled}
          className={toggleClass}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {help ? (
        <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
