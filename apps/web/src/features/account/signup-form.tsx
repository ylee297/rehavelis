"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { GoogleButton } from "./google-button";
import { loginHref, rememberReturnPath, safeReturnPath } from "./return-path";
import { applyOutcome } from "./session";

export function SignupForm({ locale }: { locale: string }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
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
      setErrors([{ message: FAILED_MESSAGE }]);
    }
  }

  if (sentTo) {
    return (
      <AccountScreen title="Check your email">
        <p>
          We sent a link to {sentTo}. Open it in this browser to finish and log in. If you can’t
          find it, check your spam folder.
        </p>
        <button
          type="button"
          className={quietLink + " self-start"}
          onClick={() => {
            setSentTo(null);
            setPassword("");
          }}
        >
          Wrong email? Start again
        </button>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen
      title="Create an account"
      intro="We only ask for your email. You can use everything without an account."
    >
      <GoogleButton locale={locale} next={next} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <PasswordField
          value={password}
          onChange={setPassword}
          errors={errorsFor(errors, "password")}
          hint="At least 8 characters."
          newPassword
        />
        <FormMessages messages={formErrors(errors, ["email", "password"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href={loginHref(locale, next ?? undefined)} className={quietLink}>
          Log in
        </Link>
      </p>
    </AccountScreen>
  );
}
