"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi } from "@/shared/api/auth-client";
import { primaryButton } from "@/shared/ui/styles";
import { SavedResultsList } from "@/features/saved-results/saved-results-list";
import { DeleteAccount } from "./delete-account";
import { AccountScreen } from "./form-parts";
import { loginHref } from "./return-path";
import { applyOutcome, useSession } from "./session";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { formatNodes } from "@/shared/i18n/format";

// Account page: email, log out, saved results, and account deletion (D-52, D-83).
export function AccountOverview({ locale }: { locale: string }) {
  const session = useSession();
  const t = useDictionary();
  const o = t.account.overview;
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
      <AccountScreen title={o.title}>
        <p aria-live="polite" className="text-ink-muted">
          {t.common.loading}
        </p>
      </AccountScreen>
    );
  }

  if (deleted) {
    return (
      <AccountScreen title={o.deletedTitle}>
        <p>{o.deletedText}</p>
        <p className="text-ink-muted">{o.withoutAccount}</p>
      </AccountScreen>
    );
  }

  if (session.status === "anonymous") {
    return (
      <AccountScreen title={loggedOut ? o.loggedOutTitle : o.title}>
        <p>{loggedOut ? o.withoutAccount : o.notLoggedIn}</p>
        <Link href={loginHref(locale)} className={primaryButton + " self-start"}>
          {t.common.logIn}
        </Link>
      </AccountScreen>
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-10">
      <AccountScreen title={o.title}>
        <p>{formatNodes(o.loggedInAs, { email: <span className="font-medium">{session.email}</span> })}</p>
        {failed && <p role="alert">{t.common.cannotReachServer}</p>}
        <button type="button" className={primaryButton + " self-start"} onClick={logout} disabled={busy}>
          {busy ? o.loggingOut : o.logOut}
        </button>
      </AccountScreen>
      <SavedResultsList locale={locale} />
      <DeleteAccount onDeleted={() => setDeleted(true)} />
    </div>
  );
}
