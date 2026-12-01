"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi } from "@/shared/api/auth-client";
import { primaryButton } from "@/shared/ui/styles";
import { SavedResultsList } from "@/features/saved-results/saved-results-list";
import { DeleteAccount } from "./delete-account";
import { AccountScreen, FAILED_MESSAGE } from "./form-parts";
import { loginHref } from "./return-path";
import { applyOutcome, useSession } from "./session";

// Account page: email, log out, saved results, and account deletion (D-52, D-83).
export function AccountOverview({ locale }: { locale: string }) {
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [deleted, setDeleted] = useState(false);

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

  if (deleted) {
    return (
      <AccountScreen title="Account deleted">
        <p>Your account and all your saved results were deleted.</p>
        <p className="text-[var(--muted)]">You can keep using everything without an account.</p>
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
    <div className="flex max-w-xl flex-col gap-10">
      <AccountScreen title="Your account">
        <p>
          Logged in as <span className="font-medium">{session.email}</span>
        </p>
        {failed && <p role="alert">{FAILED_MESSAGE}</p>}
        <button type="button" className={primaryButton + " self-start"} onClick={logout} disabled={busy}>
          {busy ? "Logging out…" : "Log out"}
        </button>
      </AccountScreen>
      <SavedResultsList locale={locale} />
      <DeleteAccount onDeleted={() => setDeleted(true)} />
    </div>
  );
}
