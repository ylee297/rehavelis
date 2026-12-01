"use client";

import Link from "next/link";
import type { SaveResultInput } from "@/shared/api/results-client";
import { keepPendingResult } from "@/shared/storage/pending-result";
import { primaryButton } from "@/shared/ui/styles";
import { loginHref } from "@/features/account/return-path";
import { useSession } from "@/features/account/session";
import { SaveResultPanel } from "./save-result-panel";

// The save option under a finished result (D-83). Saving is optional: every
// feature works without an account.
export function ResultSave({ input, locale }: { input: SaveResultInput; locale: string }) {
  const session = useSession();

  if (session.status === "loading") return null;
  if (session.status === "authenticated") return <SaveResultPanel input={input} locale={locale} />;

  return (
    <section aria-label="Save this result" className="flex flex-col gap-3 border-t border-[var(--figure-line)]/20 pt-5">
      <p>Want to keep this result? Log in or create an account to save it for one year.</p>
      <Link
        href={loginHref(locale, `/${locale}/account/save-result/`)}
        className={primaryButton + " self-start"}
        // Kept in this tab only, for at most 1 hour.
        onClick={() => keepPendingResult(input)}
      >
        Log in to save
      </Link>
    </section>
  );
}
