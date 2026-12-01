"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resultsApi, ResultsError, type SavedResultSummary } from "@/shared/api/results-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { resultHref, resultLabel } from "./format";

// Saved results on the account page (D-52, D-83). Newest first; results older
// than one year are already left out by the backend.

type State =
  | { kind: "loading" }
  | { kind: "failed" }
  | { kind: "loaded"; results: SavedResultSummary[] };

export function SavedResultsList({ locale }: { locale: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleteFailed, setDeleteFailed] = useState(false);

  async function load() {
    setState({ kind: "loading" });
    try {
      setState({ kind: "loaded", results: await resultsApi.list() });
    } catch {
      setState({ kind: "failed" });
    }
  }

  useEffect(() => {
    // Loading data from the API after mounting (Static Export, no server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function remove(id: string) {
    setDeleteFailed(false);
    try {
      await resultsApi.remove(id);
    } catch (error) {
      // Already gone (for example deleted in another tab): drop it from the list too.
      if (!(error instanceof ResultsError && error.code === "result_not_found")) {
        setDeleteFailed(true);
        return;
      }
    }
    setConfirming(null);
    setState((s) => (s.kind === "loaded" ? { kind: "loaded", results: s.results.filter((r) => r.id !== id) } : s));
  }

  return (
    <section aria-labelledby="saved-results" className="flex flex-col gap-3">
      <h2 id="saved-results" className="text-xl font-semibold">
        Saved results
      </h2>

      {state.kind === "loading" && (
        <p aria-live="polite" className="text-[var(--muted)]">
          Loading…
        </p>
      )}

      {state.kind === "failed" && (
        <div className="flex flex-col gap-2">
          <p role="alert">Your saved results could not be loaded.</p>
          <button type="button" className={quietLink + " self-start"} onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}

      {state.kind === "loaded" && state.results.length === 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-[var(--muted)]">
            No saved results yet. Finish an assessment, then save its result.
          </p>
          <Link href={`/${locale}/assess/`} className={primaryButton + " self-start"}>
            Start an assessment
          </Link>
        </div>
      )}

      {state.kind === "loaded" && state.results.length > 0 && (
        <ul className="flex flex-col divide-y divide-[var(--figure-line)]/20">
          {state.results.map((result) => (
            <li key={result.id} className="flex flex-col gap-1 py-3">
              <Link href={resultHref(locale, result.id)} className="font-medium underline-offset-4 hover:underline">
                {result.title}
              </Link>
              <span className="text-sm text-[var(--muted)]">{resultLabel(result)}</span>
              {confirming === result.id ? (
                <div className="flex items-center gap-4 pt-1 text-sm">
                  <span>Delete this result?</span>
                  <button type="button" className={quietLink} onClick={() => void remove(result.id)}>
                    Delete
                  </button>
                  <button type="button" className={quietLink} onClick={() => setConfirming(null)}>
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={quietLink + " self-start"}
                  onClick={() => {
                    setDeleteFailed(false);
                    setConfirming(result.id);
                  }}
                >
                  Delete
                </button>
              )}
              {confirming === result.id && deleteFailed && (
                <p role="alert" className="text-sm">
                  The result could not be deleted. Try again.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-[var(--muted)]">
        Saved results are deleted automatically one year after you saved them.
      </p>
    </section>
  );
}
