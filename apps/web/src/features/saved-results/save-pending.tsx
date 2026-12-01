"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  clearPendingResult,
  loadPendingResult,
  type PendingResult,
} from "@/shared/storage/pending-result";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { AccountScreen } from "@/features/account/form-parts";
import { loginHref } from "@/features/account/return-path";
import { useSession } from "@/features/account/session";
import { SaveResultPanel } from "./save-result-panel";

// After logging in, offer to save the result the user finished before (D-83).
export function SavePending({ locale }: { locale: string }) {
  const session = useSession();
  const [pending, setPending] = useState<PendingResult | null | undefined>(undefined);

  useEffect(() => {
    // Reading browser storage is only possible after mounting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPending(loadPendingResult());
  }, []);

  if (session.status === "loading" || pending === undefined) {
    return (
      <AccountScreen title="Save your result">
        <p aria-live="polite" className="text-[var(--muted)]">
          Loading…
        </p>
      </AccountScreen>
    );
  }

  if (!pending) {
    return (
      <AccountScreen title="Nothing to save">
        <p>
          A finished result waits here for one hour, in the browser tab where you finished the
          assessment. Start a new assessment to get a result you can save.
        </p>
        <div className="flex items-center gap-5">
          <Link href={`/${locale}/assess/`} className={primaryButton}>
            Start an assessment
          </Link>
          <Link href={`/${locale}/account/`} className={quietLink}>
            Your account
          </Link>
        </div>
      </AccountScreen>
    );
  }

  if (session.status === "anonymous") {
    return (
      <AccountScreen title="Save your result">
        <p>Log in or create an account to save the result you just finished.</p>
        <Link href={loginHref(locale, `/${locale}/account/save-result/`)} className={primaryButton + " self-start"}>
          Log in
        </Link>
      </AccountScreen>
    );
  }

  const finished = new Date(pending.finishedAt).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <AccountScreen title="Save your result">
      <p>You finished a {pending.region} assessment at {finished}. Do you want to save its result?</p>
      <SaveResultPanel input={pending} locale={locale} onSaved={clearPendingResult} />
    </AccountScreen>
  );
}
