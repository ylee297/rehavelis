"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { resultsApi, ResultsError, type SaveResultInput } from "@/shared/api/results-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { loginHref } from "@/features/account/return-path";

// Saving a finished result for a logged-in user (D-83). The first save asks
// for consent (D-53); the backend decides whether consent is still needed.

type State =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "consent" }
  | { kind: "declined" }
  | { kind: "saved" }
  | { kind: "error"; code: string };

const ERROR_TEXT: Record<string, string> = {
  not_saveable: "Only a finished assessment can be saved.",
  invalid_responses: "This result can no longer be saved. Start a new assessment to save one.",
  assessment_not_found: "This result can no longer be saved. Start a new assessment to save one.",
  version_disabled:
    "This assessment version was withdrawn for safety reasons, so this result can’t be saved.",
  forbidden: "The request was refused. Reload the page, then try again.",
  network_error: "Could not reach the server. Check your connection, then try again.",
};
const FALLBACK_ERROR = "Something went wrong on our side. Try again.";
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
      See your saved results
    </Link>
  );

  switch (state.kind) {
    case "saved":
      return (
        <Panel>
          <p role="status">Saved to your account.</p>
          {accountLink}
        </Panel>
      );
    case "declined":
      return (
        <Panel>
          <p>Not saved. You can still use everything without saving.</p>
          <button type="button" className={quietLink + " self-start"} onClick={() => setState({ kind: "consent" })}>
            Save after all
          </button>
        </Panel>
      );
    case "consent":
      return (
        <Panel>
          <h3 className="font-medium">Save results to your account?</h3>
          {/* General consent wording until the privacy approach is decided (T-02). */}
          <p className="text-[var(--muted)]">
            A saved result describes your shoulder pain, so it is health information. We need
            your consent to keep it.
          </p>
          <ul className="list-disc pl-5 text-[var(--muted)]">
            <li>We keep only the result, not your answers, and use it only to show it to you.</li>
            <li>We do not share it with anyone or use it for advertising.</li>
            <li>We keep it for one year, then delete it.</li>
            <li>
              You can delete a result, or your whole account with all its results, at any time.
            </li>
          </ul>
          <p className="text-sm text-[var(--muted)]">You are asked once. Later results are saved directly.</p>
          <div className="flex items-center gap-5">
            <button type="button" className={primaryButton} onClick={() => void save(true)}>
              Agree and save
            </button>
            <button type="button" className={quietLink} onClick={() => setState({ kind: "declined" })}>
              Not now
            </button>
          </div>
        </Panel>
      );
    case "error":
      if (state.code === "not_authenticated") {
        return (
          <Panel>
            <p role="alert">You were logged out. Log in again to save this result.</p>
            <Link href={loginHref(locale, `/${locale}/account/save-result/`)} className={primaryButton + " self-start"}>
              Log in
            </Link>
          </Panel>
        );
      }
      return (
        <Panel>
          <p role="alert">{ERROR_TEXT[state.code] ?? FALLBACK_ERROR}</p>
          {RETRYABLE.has(state.code) && (
            <button type="button" className={primaryButton + " self-start"} onClick={() => void save(false)}>
              Try again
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
            {state.kind === "busy" ? "Saving…" : "Save this result"}
          </button>
          <p className="text-sm text-[var(--muted)]">Saved results are kept for one year.</p>
        </Panel>
      );
  }
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Save this result" className="flex flex-col gap-3 border-t border-[var(--figure-line)]/20 pt-5">
      {children}
    </section>
  );
}
