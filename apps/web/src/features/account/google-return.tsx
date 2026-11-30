"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { authApi } from "@/shared/api/auth-client";
import { primaryButton } from "@/shared/ui/styles";
import { AccountScreen } from "./form-parts";
import { loginHref, safeReturnPath } from "./return-path";
import { applyOutcome } from "./session";

// Google sends the user back here (D-80). The backend has already logged the
// user in or reported an error; this page only reads the session.
export function GoogleReturn({ locale }: { locale: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const error = params.get("error");
  const next = safeReturnPath(params.get("next"), locale);
  const [failed, setFailed] = useState(Boolean(error));

  useEffect(() => {
    if (error) return;
    let active = true;
    void authApi.session().then((outcome) => {
      if (!active) return;
      applyOutcome(outcome);
      if (outcome.kind === "authenticated") router.replace(next);
      else setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [error, next, router]);

  if (!failed) {
    return (
      <AccountScreen title="Signing you in">
        <p aria-live="polite">One moment…</p>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title="Google sign-in did not finish">
      <p>
        {error === "cancelled"
          ? "You cancelled the Google sign-in."
          : "Something went wrong with Google. Try again, or log in with your email."}
      </p>
      <Link href={loginHref(locale, next)} className={primaryButton + " self-start"}>
        Back to log in
      </Link>
    </AccountScreen>
  );
}
