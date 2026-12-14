"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resultsApi, ResultsError, type SavedResultSummary } from "@/shared/api/results-client";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { resultHref, resultLabel } from "./format";
import { useDictionary } from "@/shared/i18n/dictionary-context";

// Saved results on the account page (D-52, D-83). Newest first; results older
// than one year are already left out by the backend.

type State =
  | { kind: "loading" }
  | { kind: "failed" }
  | { kind: "loaded"; results: SavedResultSummary[] };

export function SavedResultsList({ locale }: { locale: string }) {
  const t = useDictionary();
  const s = t.savedResults;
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
      <h2 id="saved-results" className="text-h2 text-primary">
        {s.listTitle}
      </h2>

      {state.kind === "loading" && (
        <p aria-live="polite" className="text-ink-muted">
          {t.common.loading}
        </p>
      )}

      {state.kind === "failed" && (
        <div className="flex flex-col gap-2">
          <p role="alert">{s.listFailed}</p>
          <button type="button" className={quietLink + " self-start"} onClick={() => void load()}>
            {t.common.tryAgain}
          </button>
        </div>
      )}

      {state.kind === "loaded" && state.results.length === 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-ink-muted">
            {s.listEmpty}
          </p>
          <Link href={`/${locale}/assess/`} className={primaryButton + " self-start"}>
            {t.common.startAssessment}
          </Link>
        </div>
      )}

      {state.kind === "loaded" && state.results.length > 0 && (
        <ul className="flex flex-col divide-y divide-line">
          {state.results.map((result) => (
            <li key={result.id} className="flex flex-col gap-1 py-3">
              <Link href={resultHref(locale, result.id)} className="font-medium underline-offset-4 hover:underline">
                {result.title}
              </Link>
              <span className="text-sm text-ink-muted">{resultLabel(result, s.label)}</span>
              {confirming === result.id ? (
                <div className="flex items-center gap-4 pt-1 text-sm">
                  <span>{s.deleteQuestion}</span>
                  <button type="button" className={quietLink} onClick={() => void remove(result.id)}>
                    {t.common.delete}
                  </button>
                  <button type="button" className={quietLink} onClick={() => setConfirming(null)}>
                    {t.common.keep}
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
                  {t.common.delete}
                </button>
              )}
              {confirming === result.id && deleteFailed && (
                <p role="alert" className="text-sm">
                  {s.deleteFailed}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-ink-muted">
        {s.autoDelete}
      </p>
    </section>
  );
}
