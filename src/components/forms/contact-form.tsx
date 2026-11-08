"use client";

import { useActionState, useEffect, useRef } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { initialActionState } from "@/lib/action-state";
import { submitContactAction } from "@/actions/public";
import { FieldError } from "@/components/forms/field-error";

export function ContactForm({
  locale,
  csrf,
  messages,
}: {
  locale: Locale;
  csrf: string;
  messages: Messages;
}) {
  const [state, action, pending] = useActionState(submitContactAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={action} className="card p-6" noValidate>
      <h2 className="text-xl font-extrabold text-ink">{messages["contact.formTitle"]}</h2>

      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="locale" value={locale} />

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">{messages["contact.honeypot"]}</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "success" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
        >
          {state.message}
        </p>
      ) : null}
      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            {messages["contact.name"]}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            className="input"
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? "contact-name-error" : undefined}
          />
          <FieldError id="contact-name-error" errors={state.errors?.name} />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            {messages["contact.email"]}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="input"
            aria-invalid={!!state.errors?.email}
            aria-describedby={state.errors?.email ? "contact-email-error" : undefined}
          />
          <FieldError id="contact-email-error" errors={state.errors?.email} />
        </div>
        <div>
          <label htmlFor="contact-phone" className="label">
            {messages["contact.phone"]}
          </label>
          <input
            id="contact-phone"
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
          <label htmlFor="contact-subject" className="label">
            {messages["contact.subject"]}
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            maxLength={150}
            className="input"
            aria-invalid={!!state.errors?.subject}
          />
          <FieldError errors={state.errors?.subject} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="label">
          {messages["contact.message"]}
        </label>
        <textarea
          id="contact-message"
          name="body"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className="textarea"
          aria-invalid={!!state.errors?.body}
          aria-describedby={state.errors?.body ? "contact-message-error" : undefined}
        />
        <FieldError id="contact-message-error" errors={state.errors?.body} />
      </div>

      <button type="submit" className="btn-primary mt-5" disabled={pending}>
        {pending ? messages["contact.sending"] : messages["contact.send"]}
      </button>
      <p className="field-help">{messages["contact.privacy"]}</p>
    </form>
  );
}
