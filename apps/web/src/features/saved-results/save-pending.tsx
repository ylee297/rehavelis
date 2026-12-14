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
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

// After logging in, offer to save the result the user finished before (D-83).
export function SavePending({ locale }: { locale: string }) {
  const session = useSession();
  const t = useDictionary();
  const s = t.savedResults;
  const [pending, setPending] = useState<PendingResult | null | undefined>(undefined);

  useEffect(() => {
    // Reading browser storage is only possible after mounting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPending(loadPendingResult());
  }, []);

  if (session.status === "loading" || pending === undefined) {
    return (
      <AccountScreen title={s.pendingTitle}>
        <p aria-live="polite" className="text-ink-muted">
          {t.common.loading}
        </p>
      </AccountScreen>
    );
  }

  if (!pending) {
    return (
      <AccountScreen title={s.nothingTitle}>
        <p>{s.nothingText}</p>
        <div className="flex items-center gap-5">
          <Link href={`/${locale}/assess/`} className={primaryButton}>
            {t.common.startAssessment}
          </Link>
          <Link href={`/${locale}/account/`} className={quietLink}>
            {s.yourAccount}
          </Link>
        </div>
      </AccountScreen>
    );
  }

  if (session.status === "anonymous") {
    return (
      <AccountScreen title={s.pendingTitle}>
        <p>{s.pendingLogIn}</p>
        <Link href={loginHref(locale, `/${locale}/account/save-result/`)} className={primaryButton + " self-start"}>
          {t.common.logIn}
        </Link>
      </AccountScreen>
    );
  }

  const finished = new Date(pending.finishedAt).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <AccountScreen title={s.pendingTitle}>
      <p>{format(s.pendingQuestion, { region: pending.region, time: finished })}</p>
      <SaveResultPanel input={pending} locale={locale} onSaved={clearPendingResult} />
    </AccountScreen>
  );
}
