"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi } from "@/shared/api/auth-client";
import { primaryButton } from "@/shared/ui/styles";
import { AccountScreen, FAILED_MESSAGE } from "./form-parts";
import { loginHref } from "./return-path";
import { applyOutcome, useSession } from "./session";

// Minimal account page for now: email and log out. Saved results and account
// deletion come with the saved-results step (D-52).
export function AccountOverview({ locale }: { locale: string }) {
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);

  async function logout() {
    setBusy(true);
    setFailed(false);
    const outcome = await authApi.logout();
    setBusy(false);
    if (outcome.kind === "failed") {
      setFailed(true);
      return;
    }
    applyOutcome(outcome);
    setLoggedOut(true);
  }

  if (session.status === "loading") {
    return (
      <AccountScreen title="Your account">
        <p aria-live="polite" className="text-[var(--muted)]">
          Loading…
        </p>
      </AccountScreen>
    );
  }

  if (session.status === "anonymous") {
    return (
      <AccountScreen title={loggedOut ? "Logged out" : "Your account"}>
        <p>
          {loggedOut
            ? "You can keep using everything without an account."
            : "You are not logged in. You can use everything without an account."}
        </p>
        <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
          Log in
        </Link>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen title="Your account">
      <p>
        Logged in as <span className="font-medium">{session.email}</span>
      </p>
      {failed && <p role="alert">{FAILED_MESSAGE}</p>}
      <button type="button" className={primaryButton + " self-start"} onClick={logout} disabled={busy}>
        {busy ? "Logging out…" : "Log out"}
      </button>
    </AccountScreen>
  );
}
