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
import { safeReturnPath } from "./return-path";
import { applyOutcome } from "./session";

export function LoginForm({ locale }: { locale: string }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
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
    else setErrors([{ message: FAILED_MESSAGE }]);
  }

  if (needsVerification) {
    return (
      <AccountScreen title="Verify your email first">
        <p>
          Open the link we sent to {email}. If you can’t find it, check your spam folder. A new
          link is sent when you log in again after a few minutes.
        </p>
        <button type="button" className={quietLink + " self-start"} onClick={() => setNeedsVerification(false)}>
          Back to log in
        </button>
      </AccountScreen>
    );
  }

  const signupHref = `/${locale}/account/signup/${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <AccountScreen
      title="Log in"
      intro="Save your results and see them later. You can use everything without an account."
    >
      <GoogleButton locale={locale} next={next} />
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <EmailField value={email} onChange={setEmail} errors={errorsFor(errors, "email")} autoFocus />
        <PasswordField value={password} onChange={setPassword} errors={errorsFor(errors, "password")} />
        <FormMessages messages={formErrors(errors, ["email", "password"])} />
        <button type="submit" className={primaryButton + " self-start"} disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
      <div className="flex flex-col gap-2">
        <Link href={`/${locale}/account/reset-password/`} className={quietLink + " self-start"}>
          Forgot your password?
        </Link>
        <p className="text-sm text-[var(--muted)]">
          No account?{" "}
          <Link href={signupHref} className={quietLink}>
            Create one
          </Link>
        </p>
      </div>
    </AccountScreen>
  );
}
