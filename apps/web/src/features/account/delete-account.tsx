"use client";

import { useId, useState, type FormEvent } from "react";
import { resultsApi, ResultsError } from "@/shared/api/results-client";
import { FAILED_MESSAGE } from "./form-parts";
import { applyOutcome } from "./session";

// Account deletion (D-52, D-83): deletes the account and every saved result.
// Confirmed by typing "delete"; Google accounts have no password to re-enter.
export function DeleteAccount({ onDeleted }: { onDeleted: () => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (typed.trim().toLowerCase() !== "delete") return;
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
          ? "Staff accounts can only be deleted by an administrator."
          : code === "network_error"
            ? FAILED_MESSAGE
            : "Your account could not be deleted. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3 border-t border-[var(--figure-line)]/20 pt-6">
      <h2 id={`${id}-title`} className="text-xl font-semibold">
        Delete account
      </h2>
      <p className="text-[var(--muted)]">
        This deletes your account and all your saved results. It can’t be undone.
      </p>
      {!open ? (
        <button
          type="button"
          className="self-start rounded-md border border-[var(--text)]/50 px-5 py-2 font-medium hover:border-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          onClick={() => setOpen(true)}
        >
          Delete account…
        </button>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor={`${id}-confirm`}>
            Type <span className="font-mono font-medium">delete</span> to confirm
          </label>
          <input
            id={`${id}-confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full rounded-md border border-[var(--figure-line)]/25 bg-transparent px-3 py-2 focus-visible:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          />
          {error && <p role="alert">{error}</p>}
          <div className="flex items-center gap-5">
            <button
              type="submit"
              disabled={busy || typed.trim().toLowerCase() !== "delete"}
              className="rounded-md border border-[var(--text)] px-5 py-2 font-medium disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {busy ? "Deleting…" : "Delete my account"}
            </button>
            <button
              type="button"
              className="text-sm text-[var(--muted)] underline underline-offset-4"
              onClick={() => {
                setOpen(false);
                setTyped("");
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
