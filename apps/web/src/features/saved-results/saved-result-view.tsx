"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { resultsApi, ResultsError, type SavedResult } from "@/shared/api/results-client";
import { quietLink } from "@/shared/ui/styles";
import { loginHref } from "@/features/account/return-path";
import { ExerciseList } from "@/features/rehabilitation/exercise-list";
import { resultLabel } from "./format";
import { useDictionary } from "@/shared/i18n/dictionary-context";

// One saved result, shown again from the assessment version it was made with
// (D-52, D-83). The answers were not saved, so the limits listed at the end of
// the assessment cannot be shown here.

type State =
  | { kind: "loading" }
  | { kind: "error"; code: string }
  | { kind: "loaded"; result: SavedResult };

export function SavedResultView({ locale }: { locale: string }) {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const t = useDictionary();
  const s = t.savedResults;
  const [state, setState] = useState<State>({ kind: "loading" });
  const [confirming, setConfirming] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const accountHref = `/${locale}/account/`;

  useEffect(() => {
    let active = true;
    if (!id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ kind: "error", code: "result_not_found" });
      return;
    }
    resultsApi.get(id).then(
      (result) => active && setState({ kind: "loaded", result }),
      (error) => active && setState({ kind: "error", code: error instanceof ResultsError ? error.code : "server_error" }),
    );
    return () => {
      active = false;
    };
  }, [id]);

  async function remove(resultId: string) {
    setDeleteFailed(false);
    try {
      await resultsApi.remove(resultId);
    } catch (error) {
      if (!(error instanceof ResultsError && error.code === "result_not_found")) {
        setDeleteFailed(true);
        return;
      }
    }
    router.push(accountHref);
  }

  const back = (
    <Link href={accountHref} className={quietLink + " self-start"}>
      {s.back}
    </Link>
  );

  if (state.kind === "loading") {
    return (
      <p aria-live="polite" className="text-ink-muted">
        {t.common.loading}
      </p>
    );
  }

  if (state.kind === "error") {
    return (
      <section className="flex max-w-xl flex-col gap-4">
        <h1 className="text-h1 text-primary">
          {state.code === "not_authenticated" ? s.logInToSee : s.notFound}
        </h1>
        {state.code === "not_authenticated" ? (
          <Link href={loginHref(locale, `/${locale}/account/`)} className={quietLink + " self-start"}>
            {t.common.logIn}
          </Link>
        ) : (
          <p>
            {state.code === "result_not_found"
              ? s.notFoundText
              : s.loadFailed}
          </p>
        )}
        {back}
      </section>
    );
  }

  const { result } = state;
  return (
    <section className="flex max-w-xl flex-col gap-5">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-ink-muted">{resultLabel(result, s.label)}</p>
        <h1 className="text-h1 text-primary">{result.title}</h1>
      </header>

      {result.versionDisabled && (
        <p role="note" className="rounded-md border border-line bg-surface-subtle p-4">
          {s.withdrawn}
        </p>
      )}

      <p className="whitespace-pre-line">{result.summary}</p>

      <ExerciseList exercises={result.exercises} />
      <p className="text-sm text-ink-muted">
        {s.noAnswers}
      </p>
      <p className="text-sm text-ink-muted">
        {t.common.notDiagnosis}
      </p>

      {confirming ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4 text-sm">
            <span>{s.deleteQuestion}</span>
            <button type="button" className={quietLink} onClick={() => void remove(result.id)}>
              {t.common.delete}
            </button>
            <button type="button" className={quietLink} onClick={() => setConfirming(false)}>
              {t.common.keep}
            </button>
          </div>
          {deleteFailed && (
            <p role="alert" className="text-sm">
              {s.deleteFailed}
            </p>
          )}
        </div>
      ) : (
        <button type="button" className={quietLink + " self-start"} onClick={() => setConfirming(true)}>
          {s.deleteThis}
        </button>
      )}
      {back}
    </section>
  );
}
