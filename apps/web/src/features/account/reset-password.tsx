"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi, type FieldError } from "@/shared/api/auth-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import {
  AccountScreen,
  EmailField,
  FAILED_MESSAGE,
  FormMessages,
  PasswordField,
  errorsFor,
  formErrors,
} from "./form-parts";
import { loginHref } from "./return-path";

export function ResetPasswordRequest({ locale }: { locale: string }) {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors([]);
    const outcome = await authApi.requestPasswordReset(email);
    setBusy(false);
    if (outcome.kind === "invalid") setErrors(outcome.errors);
    else if (outcome.kind === "failed") setErrors([{ message: FAILED_MESSAGE }]);
    else setSent(true);
  }

  if (sent) {
    return (
      <AccountScreen title="Check your email">
        {/* The same text whether or not an account exists, so addresses cannot be probed. */}
        <p>If an account exists for {email}, we sent a link to reset your password.</p>
        <Link href={loginHref(locale)} className={quietLink + " self-start"}>
          Back to log in
        </Link>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title="Reset your password" intro="We will email you a link to choose a new password.">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <FormMessages messages={formErrors(errors, ["email"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <Link href={loginHref(locale)} className={quietLink + " self-start"}>
        Back to log in
      </Link>
    </AccountScreen>
  );
}

export function ResetPasswordWithKey({ locale }: { locale: string }) {
  const key = useSearchParams().get("key");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!key) return;
    setBusy(true);
    setErrors([]);
    const outcome = await authApi.resetPassword(key, password);
    setBusy(false);
    if (outcome.kind === "invalid") setErrors(outcome.errors);
    else if (outcome.kind === "failed") setErrors([{ message: FAILED_MESSAGE }]);
    else setChanged(true);
  }

  if (changed) {
    return (
      <AccountScreen title="Your password is changed">
        <p>Log in with your new password.</p>
        <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
          Log in
        </Link>
      </AccountScreen>
    );
  }

  const keyErrors = errorsFor(errors, "key");
  if (!key || keyErrors.length > 0) {
    return (
      <AccountScreen title="This link no longer works">
        <p>The link is incomplete, already used, or expired. Ask for a new one.</p>
        <Link href={`/${locale}/account/reset-password/`} className={primaryButton + " self-start"}>
          Send a new link
        </Link>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title="Choose a new password">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <PasswordField
          label="New password"
          value={password}
          onChange={setPassword}
          errors={errorsFor(errors, "password")}
          hint="At least 8 characters."
          newPassword
        />
        <FormMessages messages={formErrors(errors, ["password", "key"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? "Changing password…" : "Change password"}
        </button>
      </form>
    </AccountScreen>
  );
}
