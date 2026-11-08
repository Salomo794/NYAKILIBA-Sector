"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { initialActionState } from "@/lib/action-state";
import { trackRequestAction } from "@/actions/public";
import { FieldError } from "@/components/forms/field-error";
import { badgeClassForStatus } from "@/lib/status";
import { formatDateTime } from "@/lib/utils";

export function TrackForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  const [state, action, pending] = useActionState(trackRequestAction, initialActionState);
  const result = state.trackingResult;

  return (
    <div className="space-y-6">
      <form action={action} className="card p-6" noValidate>
        <input type="hidden" name="csrf" value={csrf} />
        <input type="hidden" name="locale" value={locale} />

        {state.status === "error" && state.message ? (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
          >
            {state.message}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="track-code" className="label">
              {messages["account.trackingCode"]}
            </label>
            <input
              id="track-code"
              name="trackingCode"
              type="text"
              required
              maxLength={40}
              placeholder="NYK-XXXXXXXX"
              className="input font-mono uppercase"
              aria-invalid={!!state.errors?.trackingCode}
            />
            <FieldError errors={state.errors?.trackingCode} />
          </div>
          <div>
            <label htmlFor="track-email" className="label">
              {messages["contact.email"]}
            </label>
            <input
              id="track-email"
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
        </div>

        <button type="submit" className="btn-primary mt-5" disabled={pending}>
          {pending ? messages["common.loading"] : messages["account.track"]}
        </button>
      </form>

      {result ? (
        <div className="card p-6" role="status">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {messages["account.trackingCode"]}
              </p>
              <p className="font-mono text-lg font-bold text-ink">{result.trackingCode}</p>
            </div>
            <span className={badgeClassForStatus(result.status)}>
              {messages[`status.${result.status}` as keyof Messages] ?? result.status}
            </span>
          </div>
          {result.service ? (
            <p className="mt-4 text-sm text-slate-700">
              <span className="font-semibold">{messages["account.service"]}:</span> {result.service}
            </p>
          ) : null}
          <p className="mt-2 text-sm text-slate-700">
            <span className="font-semibold">{messages["account.submittedAt"]}:</span>{" "}
            {formatDateTime(result.updatedAt, locale)}
          </p>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {result.details}
          </p>
          <Link href={`/${locale}/request-service`} className="link mt-5 inline-block text-sm">
            {messages["account.newRequest"]}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
