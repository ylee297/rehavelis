"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { authApi, type AuthOutcome } from "@/shared/api/auth-client";
import { primaryButton } from "@/shared/ui/styles";
import { AccountScreen, FAILED_MESSAGE } from "./form-parts";
import { loginHref, takeReturnPath } from "./return-path";
import { applyOutcome } from "./session";

// Opened from the verification email. A key is used once, so the request is
// shared between React's development double effects.
const requests = new Map<string, Promise<AuthOutcome>>();

function verifyOnce(key: string) {
  if (!requests.has(key)) requests.set(key, authApi.verifyEmail(key));
  return requests.get(key)!;
}

type View = "verifying" | "logged_in" | "verified" | "broken" | "failed";

export function VerifyEmail({ locale }: { locale: string }) {
  const key = useSearchParams().get("key");
  const [view, setView] = useState<View>(key ? "verifying" : "broken");
  const [continueTo, setContinueTo] = useState(`/${locale}/account/`);

  useEffect(() => {
    if (!key) return;
    let active = true;
    void verifyOnce(key).then((outcome) => {
      if (!active) return;
      applyOutcome(outcome);
      if (outcome.kind === "authenticated") {
        setContinueTo(takeReturnPath(locale));
        setView("logged_in");
      } else if (outcome.kind === "anonymous" || outcome.kind === "verify_email") {
        setView("verified");
      } else if (outcome.kind === "invalid") {
        setView("broken");
      } else {
        setView("failed");
      }
    });
    return () => {
      active = false;
    };
  }, [key, locale]);

  switch (view) {
    case "verifying":
      return (
        <AccountScreen title="Verifying your email">
          <p aria-live="polite">One moment…</p>
        </AccountScreen>
      );
    case "logged_in":
      return (
        <AccountScreen title="Your email is verified">
          <p>You are logged in.</p>
          <Link href={continueTo} className={primaryButton + " self-start"}>
            Continue
          </Link>
        </AccountScreen>
      );
    case "verified":
      return (
        <AccountScreen title="Your email is verified">
          <p>Log in to continue.</p>
          <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
            Log in
          </Link>
        </AccountScreen>
      );
    case "broken":
      return (
        <AccountScreen title="This link no longer works">
          <p>
            The link is incomplete, already used, or expired. Log in with your email and password
            to get a new link.
          </p>
          <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
            Log in
          </Link>
        </AccountScreen>
      );
    case "failed":
      return (
        <AccountScreen title="Verifying your email">
          <p role="alert">{FAILED_MESSAGE}</p>
          <button type="button" className={primaryButton + " self-start"} onClick={() => window.location.reload()}>
            Try again
          </button>
        </AccountScreen>
      );
  }
}
