"use client";

import { useId, useState, type FormEvent } from "react";
import { resultsApi, ResultsError } from "@/shared/api/results-client";
import { applyOutcome } from "./session";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { formatNodes } from "@/shared/i18n/format";

// Account deletion (D-52, D-83): deletes the account and every saved result.
// Confirmed by typing a word ("delete" or "삭제"); Google accounts have no password to re-enter.
export function DeleteAccount({ onDeleted }: { onDeleted: () => void }) {
  const id = useId();
  const t = useDictionary();
  const d = t.account.delete;
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (typed.trim().toLowerCase() !== d.confirmWord) return;
    setBusy(true);
    setError(null);
    try {
      await resultsApi.deleteAccount();
      applyOutcome({ kind: "anonymous" });
      onDeleted();
    } catch (failure) {
      const code = failure instanceof ResultsError ? failure.code : "server_error";
      setError(
        code === "staff_account"
          ? d.staff
          : code === "network_error"
            ? t.common.cannotReachServer
            : d.failed,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3 border-t border-line pt-6">
      <h2 id={`${id}-title`} className="text-h2 text-primary">
        {d.title}
      </h2>
      <p className="text-ink-muted">{d.text}</p>
      {!open ? (
        <button
          type="button"
          className="self-start rounded-md border border-ink/50 px-5 py-2 font-medium hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={() => setOpen(true)}
        >
          {d.open}
        </button>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor={`${id}-confirm`}>
            {formatNodes(d.confirmLabel, {
              word: <span className="font-mono font-medium">{d.confirmWord}</span>,
            })}
          </label>
          <input
            id={`${id}-confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          {error && <p role="alert">{error}</p>}
          <div className="flex items-center gap-5">
            <button
              type="submit"
              disabled={busy || typed.trim().toLowerCase() !== d.confirmWord}
              className="rounded-md border border-ink px-5 py-2 font-medium disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {busy ? d.busy : d.submit}
            </button>
            <button
              type="button"
              className="text-sm text-ink-muted underline underline-offset-4"
              onClick={() => {
                setOpen(false);
                setTyped("");
                setError(null);
              }}
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
