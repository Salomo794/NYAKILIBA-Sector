"use client";

import { createContext, useContext } from "react";
import { useActionState, useEffect, useRef } from "react";
import type { ActionState } from "@/lib/action-state";
import { initialActionState } from "@/lib/action-state";

type AdminAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

const AdminFormContext = createContext<ActionState>(initialActionState);

export function AdminFieldError({ name }: { name: string }) {
  const state = useContext(AdminFormContext);
  const errors = state.errors?.[name];
  if (!errors || errors.length === 0) return null;
  return (
    <p className="mt-1 text-xs font-semibold text-red-700" role="alert">
      {errors.join(" ")}
    </p>
  );
}

export function AdminForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  resetOnSuccess = false,
  className = "space-y-5",
}: {
  action: AdminAction;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state.status === "success") ref.current?.reset();
  }, [resetOnSuccess, state.status]);

  return (
    <AdminFormContext.Provider value={state}>
      <form ref={ref} action={formAction} className={className}>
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
        {children}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={pending}>
            {pending ? (pendingLabel ?? "Saving...") : submitLabel}
          </button>
        </div>
      </form>
    </AdminFormContext.Provider>
  );
}

export function AdminInlineAction({
  action,
  hidden,
  label,
  pendingLabel = "...",
  className = "rounded px-1 font-semibold text-brand-700 hover:underline disabled:opacity-50",
}: {
  action: AdminAction;
  hidden: Record<string, string>;
  label: string;
  pendingLabel?: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  return (
    <form action={formAction} className="inline">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" disabled={pending} className={className}>
        {pending ? pendingLabel : label}
      </button>
      {state.status === "error" && state.message ? (
        <span className="ml-2 text-xs text-red-700">{state.message}</span>
      ) : null}
    </form>
  );
}

export function AdminDeleteForm({
  action,
  hidden,
  label,
  confirmText,
  className = "inline",
}: {
  action: AdminAction;
  hidden: Record<string, string>;
  label: string;
  confirmText: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        type="submit"
        disabled={pending}
        className="rounded px-1 font-semibold text-red-600 hover:underline disabled:opacity-50"
      >
        {pending ? "..." : label}
      </button>
      {state.status === "error" && state.message ? (
        <span className="ml-2 text-xs text-red-700">{state.message}</span>
      ) : null}
    </form>
  );
}
