"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { initialActionState } from "@/lib/action-state";
import { submitServiceRequestAction } from "@/actions/public";
import { FieldError } from "@/components/forms/field-error";

export function RequestForm({
  locale,
  csrf,
  messages,
  services,
  defaultServiceId,
  defaultName,
  defaultEmail,
  showGuestHint = false,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
  services: Array<{ id: string; title: string }>;
  defaultServiceId?: string;
  defaultName?: string;
  defaultEmail?: string;
  showGuestHint?: boolean;
}) {
  const [state, action, pending] = useActionState(submitServiceRequestAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={action} className="card p-6" noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="request-website">{messages["contact.honeypot"]}</label>
        <input id="request-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "success" ? (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <p className="font-bold">{state.message}</p>
          {state.trackingCode ? (
            <p className="mt-2">
              {messages["account.trackingCode"]}:{" "}
              <strong className="font-mono text-base">{state.trackingCode}</strong>
            </p>
          ) : null}
          <Link
            href={`/${locale}/track-request`}
            className="mt-2 inline-block font-bold text-emerald-800 underline"
          >
            {messages["account.trackTitle"]}
          </Link>
        </div>
      ) : null}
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
          <label htmlFor="request-name" className="label">
            {messages["contact.name"]}
          </label>
          <input
            id="request-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            defaultValue={defaultName}
            autoComplete="name"
            className="input"
            aria-invalid={!!state.errors?.name}
          />
          <FieldError errors={state.errors?.name} />
        </div>
        <div>
          <label htmlFor="request-email" className="label">
            {messages["contact.email"]}
          </label>
          <input
            id="request-email"
            name="email"
            type="email"
            required
            maxLength={254}
            defaultValue={defaultEmail}
            autoComplete="email"
            className="input"
            aria-invalid={!!state.errors?.email}
          />
          <FieldError errors={state.errors?.email} />
        </div>
        <div>
          <label htmlFor="request-phone" className="label">
            {messages["contact.phone"]}
          </label>
          <input
            id="request-phone"
            name="phone"
            type="tel"
            maxLength={30}
            autoComplete="tel"
            className="input"
            aria-invalid={!!state.errors?.phone}
          />
          <FieldError errors={state.errors?.phone} />
        </div>
        <div>
          <label htmlFor="request-service" className="label">
            {messages["account.service"]}
          </label>
          <select
            id="request-service"
            name="serviceId"
            defaultValue={defaultServiceId ?? ""}
            className="select"
          >
            <option value="">{messages["account.selectService"]}</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="request-details" className="label">
          {messages["account.details"]}
        </label>
        <textarea
          id="request-details"
          name="details"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className="textarea"
          aria-invalid={!!state.errors?.details}
        />
        <FieldError errors={state.errors?.details} />
      </div>

      <button type="submit" className="btn-primary mt-5" disabled={pending}>
        {pending ? messages["account.submitting"] : messages["account.submitRequest"]}
      </button>
      {showGuestHint ? <p className="field-help">{messages["account.guestHint"]}</p> : null}
    </form>
  );
}
