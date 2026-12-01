"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { resultsApi, ResultsError, type SavedResult } from "@/shared/api/results-client";
import { quietLink } from "@/shared/ui/styles";
import { loginHref } from "@/features/account/return-path";
import { resultLabel } from "./format";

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
      Back to your account
    </Link>
  );

  if (state.kind === "loading") {
    return (
      <p aria-live="polite" className="text-[var(--muted)]">
        Loading…
      </p>
    );
  }

  if (state.kind === "error") {
    return (
      <section className="flex max-w-xl flex-col gap-4">
        <h1 className="text-[28px] font-semibold leading-tight">
          {state.code === "not_authenticated" ? "Log in to see this result" : "Result not found"}
        </h1>
        {state.code === "not_authenticated" ? (
          <Link href={loginHref(locale, `/${locale}/account/`)} className={quietLink + " self-start"}>
            Log in
          </Link>
        ) : (
          <p>
            {state.code === "result_not_found"
              ? "It may have been deleted, or it is older than one year."
              : "The result could not be loaded. Try again later."}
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
        <p className="text-sm text-[var(--muted)]">{resultLabel(result)}</p>
        <h1 className="text-[28px] font-semibold leading-tight">{result.title}</h1>
      </header>

      {result.versionDisabled && (
        <p role="note" className="rounded-md border border-[var(--accent)]/60 p-4">
          This assessment version was later withdrawn for safety reasons. This result may no longer
          be reliable. Start a new assessment for an up-to-date result.
        </p>
      )}

      <p className="whitespace-pre-line">{result.summary}</p>

      {result.rehabilitationAvailable && (
        <p className="text-sm text-[var(--muted)]">Rehabilitation information is not built yet.</p>
      )}
      <p className="text-sm text-[var(--muted)]">
        Saved results don’t include your answers, so the limits listed at the end of the assessment
        are not shown here.
      </p>
      <p className="text-sm text-[var(--muted)]">
        This is not a medical diagnosis. A professional opinion may still be needed.
      </p>

      {confirming ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4 text-sm">
            <span>Delete this result?</span>
            <button type="button" className={quietLink} onClick={() => void remove(result.id)}>
              Delete
            </button>
            <button type="button" className={quietLink} onClick={() => setConfirming(false)}>
              Keep
            </button>
          </div>
          {deleteFailed && (
            <p role="alert" className="text-sm">
              The result could not be deleted. Try again.
            </p>
          )}
        </div>
      ) : (
        <button type="button" className={quietLink + " self-start"} onClick={() => setConfirming(true)}>
          Delete this result
        </button>
      )}
      {back}
    </section>
  );
}
