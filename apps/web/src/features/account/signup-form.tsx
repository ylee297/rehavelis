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
import { loginHref, rememberReturnPath, safeReturnPath } from "./return-path";
import { applyOutcome } from "./session";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

export function SignupForm({ locale }: { locale: string }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const t = useDictionary();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors([]);
    const outcome = await authApi.signup(email, password);
    setBusy(false);
    applyOutcome(outcome);
    if (outcome.kind === "verify_email") {
      // The verification link opens later, often in a new tab.
      rememberReturnPath(safeReturnPath(next, locale));
      setSentTo(email);
    } else if (outcome.kind === "authenticated") {
      router.push(safeReturnPath(next, locale));
    } else if (outcome.kind === "invalid") {
      setErrors(outcome.errors);
    } else {
      setErrors([{ message: t.common.cannotReachServer }]);
    }
  }

  if (sentTo) {
    return (
      <AccountScreen title={t.account.signup.checkTitle}>
        <p>{format(t.account.signup.checkText, { email: sentTo })}</p>
        <button
          type="button"
          className={quietLink + " self-start"}
          onClick={() => {
            setSentTo(null);
            setPassword("");
          }}
        >
          {t.account.signup.wrongEmail}
        </button>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen
      title={t.account.signup.title}
      intro={t.account.signup.intro}
    >
      <GoogleButton locale={locale} next={next} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <PasswordField
          value={password}
          onChange={setPassword}
          errors={errorsFor(errors, "password")}
          hint={t.account.passwordHint}
          newPassword
        />
        <FormMessages messages={formErrors(errors, ["email", "password"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? t.account.signup.busy : t.account.signup.submit}
        </button>
      </form>
      <p className="text-sm text-ink-muted">
        {t.account.signup.haveAccount}{" "}
        <Link href={loginHref(locale, next ?? undefined)} className={quietLink}>
          {t.common.logIn}
        </Link>
      </p>
    </AccountScreen>
  );
}
