"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { resultsApi, ResultsError, type SaveResultInput } from "@/shared/api/results-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { loginHref } from "@/features/account/return-path";
import { useDictionary } from "@/shared/i18n/dictionary-context";

// Saving a finished result for a logged-in user (D-83). The first save asks
// for consent (D-53); the backend decides whether consent is still needed.

type State =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "consent" }
  | { kind: "declined" }
  | { kind: "saved" }
  | { kind: "error"; code: string };

const RETRYABLE = new Set(["forbidden", "network_error", "server_error"]);

export function SaveResultPanel({
  input,
  locale,
  onSaved,
}: {
  input: SaveResultInput;
  locale: string;
  onSaved?: () => void;
}) {
  const t = useDictionary();
  const s = t.savedResults;
  const errors: Record<string, string> = s.errors;
  const [state, setState] = useState<State>({ kind: "idle" });

  async function save(consent: boolean) {
    setState({ kind: "busy" });
    try {
      await resultsApi.save(input, consent);
      setState({ kind: "saved" });
      onSaved?.();
    } catch (error) {
      const code = error instanceof ResultsError ? error.code : "server_error";
      setState(code === "consent_required" ? { kind: "consent" } : { kind: "error", code });
    }
  }

  const accountLink = (
    <Link href={`/${locale}/account/`} className={quietLink + " self-start"}>
      {s.seeSaved}
    </Link>
  );

  switch (state.kind) {
    case "saved":
      return (
        <Panel>
          <p role="status">{s.saved}</p>
          {accountLink}
        </Panel>
      );
    case "declined":
      return (
        <Panel>
          <p>{s.declined}</p>
          <button type="button" className={quietLink + " self-start"} onClick={() => setState({ kind: "consent" })}>
            {s.saveAfterAll}
          </button>
        </Panel>
      );
    case "consent":
      return (
        <Panel>
          <h3 className="font-medium">{s.consentTitle}</h3>
          {/* General consent wording until the privacy approach is decided (T-02). */}
          <p className="text-ink-muted">{s.consentText}</p>
          <ul className="list-disc pl-5 text-ink-muted">
            {s.consentPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="text-sm text-ink-muted">{s.consentOnce}</p>
          <div className="flex items-center gap-5">
            <button type="button" className={primaryButton} onClick={() => void save(true)}>
              {s.agree}
            </button>
            <button type="button" className={quietLink} onClick={() => setState({ kind: "declined" })}>
              {s.notNow}
            </button>
          </div>
        </Panel>
      );
    case "error":
      if (state.code === "not_authenticated") {
        return (
          <Panel>
            <p role="alert">{s.loggedOut}</p>
            <Link href={loginHref(locale, `/${locale}/account/save-result/`)} className={primaryButton + " self-start"}>
              {t.common.logIn}
            </Link>
          </Panel>
        );
      }
      return (
        <Panel>
          <p role="alert">{errors[state.code] ?? errors.fallback}</p>
          {RETRYABLE.has(state.code) && (
            <button type="button" className={primaryButton + " self-start"} onClick={() => void save(false)}>
              {t.common.tryAgain}
            </button>
          )}
        </Panel>
      );
    default:
      return (
        <Panel>
          <button
            type="button"
            className={primaryButton + " self-start"}
            onClick={() => void save(false)}
            disabled={state.kind === "busy"}
          >
            {state.kind === "busy" ? s.saving : s.save}
          </button>
          <p className="text-sm text-ink-muted">{s.keptOneYear}</p>
        </Panel>
      );
  }
}

function Panel({ children }: { children: ReactNode }) {
  const t = useDictionary();
  return (
    <section aria-label={t.savedResults.saveRegion} className="flex flex-col gap-3 border-t border-line pt-5">
      {children}
    </section>
  );
}
