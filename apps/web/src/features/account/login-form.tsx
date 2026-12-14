"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { GoogleButton } from "./google-button";
import { safeReturnPath } from "./return-path";
import { applyOutcome } from "./session";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

export function LoginForm({ locale }: { locale: string }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const t = useDictionary();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [busy, setBusy] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors([]);
    const outcome = await authApi.login(email, password);
    setBusy(false);
    applyOutcome(outcome);
    if (outcome.kind === "authenticated") router.push(safeReturnPath(next, locale));
    else if (outcome.kind === "verify_email") setNeedsVerification(true);
    else if (outcome.kind === "invalid") setErrors(outcome.errors);
    else setErrors([{ message: t.common.cannotReachServer }]);
  }

  if (needsVerification) {
    return (
      <AccountScreen title={t.account.login.verifyTitle}>
        <p>{format(t.account.login.verifyText, { email })}</p>
        <button type="button" className={quietLink + " self-start"} onClick={() => setNeedsVerification(false)}>
          {t.common.backToLogin}
        </button>
      </AccountScreen>
    );
  }

  const signupHref = `/${locale}/account/signup/${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <AccountScreen
      title={t.account.login.title}
      intro={t.account.login.intro}
    >
      <GoogleButton locale={locale} next={next} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <PasswordField value={password} onChange={setPassword} errors={errorsFor(errors, "password")} />
        <FormMessages messages={formErrors(errors, ["email", "password"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? t.account.login.busy : t.common.logIn}
        </button>
      </form>
      <div className="flex flex-col gap-2">
        <Link href={`/${locale}/account/reset-password/`} className={quietLink + " self-start"}>
          {t.account.login.forgot}
        </Link>
        <p className="text-sm text-ink-muted">
          {t.account.login.noAccount}{" "}
          <Link href={signupHref} className={quietLink}>
            {t.account.login.createOne}
          </Link>
        </p>
      </div>
    </AccountScreen>
  );
}
