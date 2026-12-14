"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi, type FieldError } from "@/shared/api/auth-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import {
  AccountScreen,
  EmailField,
  FormMessages,
  PasswordField,
  errorsFor,
  formErrors,
} from "./form-parts";
import { loginHref } from "./return-path";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

export function ResetPasswordRequest({ locale }: { locale: string }) {
  const t = useDictionary();
  const r = t.account.reset;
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
    else if (outcome.kind === "failed") setErrors([{ message: t.common.cannotReachServer }]);
    else setSent(true);
  }

  if (sent) {
    return (
      <AccountScreen title={r.checkTitle}>
        {/* The same text whether or not an account exists, so addresses cannot be probed. */}
        <p>{format(r.sentText, { email })}</p>
        <Link href={loginHref(locale)} className={quietLink + " self-start"}>
          {t.common.backToLogin}
        </Link>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title={r.title} intro={r.intro}>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <FormMessages messages={formErrors(errors, ["email"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? r.sending : r.send}
        </button>
      </form>
      <Link href={loginHref(locale)} className={quietLink + " self-start"}>
        {t.common.backToLogin}
      </Link>
    </AccountScreen>
  );
}

export function ResetPasswordWithKey({ locale }: { locale: string }) {
  const t = useDictionary();
  const r = t.account.reset;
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
    else if (outcome.kind === "failed") setErrors([{ message: t.common.cannotReachServer }]);
    else setChanged(true);
  }

  if (changed) {
    return (
      <AccountScreen title={r.changedTitle}>
        <p>{r.changedText}</p>
        <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
          {t.common.logIn}
        </Link>
      </AccountScreen>
    );
  }

  const keyErrors = errorsFor(errors, "key");
  if (!key || keyErrors.length > 0) {
    return (
      <AccountScreen title={r.brokenTitle}>
        <p>{r.brokenText}</p>
        <Link href={`/${locale}/account/reset-password/`} className={primaryButton + " self-start"}>
          {r.sendNew}
        </Link>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title={r.chooseTitle}>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <PasswordField
          label={t.account.newPassword}
          value={password}
          onChange={setPassword}
          errors={errorsFor(errors, "password")}
          hint={t.account.passwordHint}
          newPassword
        />
        <FormMessages messages={formErrors(errors, ["password", "key"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? r.changing : r.change}
        </button>
      </form>
    </AccountScreen>
  );
}
