"use client";

import { useId, useState, type ReactNode } from "react";
import type { FieldError } from "@/shared/api/auth-client";

// Small form building blocks for the account screens. Error messages come from
// the backend (allauth) and are shown under the field they belong to.

const inputClass =
  "w-full rounded-md border border-[var(--figure-line)]/25 bg-transparent px-3 py-2 text-[var(--text)] " +
  "hover:border-[var(--figure-line)]/60 focus-visible:border-[var(--accent)] focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] aria-[invalid=true]:border-[var(--text)]";

export function errorsFor(errors: FieldError[], param: string) {
  return errors.filter((e) => e.param === param).map((e) => e.message);
}

export function formErrors(errors: FieldError[], params: string[]) {
  return errors.filter((e) => !e.param || !params.includes(e.param)).map((e) => e.message);
}

function FieldMessages({ id, messages, hint }: { id: string; messages: string[]; hint?: string }) {
  if (messages.length === 0) {
    return hint ? <p id={id} className="text-sm text-[var(--muted)]">{hint}</p> : null;
  }
  return (
    <div id={id} className="flex flex-col gap-1 text-sm">
      {messages.map((m) => (
        <p key={m}>{m}</p>
      ))}
    </div>
  );
}

export function EmailField({
  value,
  onChange,
  errors,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  errors: string[];
  autoFocus?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}>Email</label>
      <input
        id={id}
        type="email"
        name="email"
        autoComplete="email"
        required
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={errors.length > 0}
        aria-describedby={`${id}-messages`}
        className={inputClass}
      />
      <FieldMessages id={`${id}-messages`} messages={errors} />
    </div>
  );
}

export function PasswordField({
  label = "Password",
  value,
  onChange,
  errors,
  hint,
  newPassword,
  trailing,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  errors: string[];
  hint?: string;
  newPassword?: boolean;
  trailing?: ReactNode;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-controls={id}
          aria-pressed={visible}
          className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <input
        id={id}
        type={visible ? "text" : "password"}
        name="password"
        autoComplete={newPassword ? "new-password" : "current-password"}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={errors.length > 0}
        aria-describedby={`${id}-messages`}
        className={inputClass}
      />
      <FieldMessages id={`${id}-messages`} messages={errors} hint={hint} />
      {trailing}
    </div>
  );
}

export function FormMessages({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <div role="alert" className="flex flex-col gap-1">
      {messages.map((m) => (
        <p key={m}>{m}</p>
      ))}
    </div>
  );
}

export const FAILED_MESSAGE = "Could not reach the server. Check your connection, then try again.";

export function AccountScreen({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex w-full max-w-sm flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
        {intro && <div className="text-[var(--muted)]">{intro}</div>}
      </header>
      {children}
    </section>
  );
}
