"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/shared/api/auth-client";
import { safeReturnPath } from "./return-path";

// "Continue with Google" (D-80). Shown only when the backend offers Google.
export function GoogleButton({ locale, next }: { locale: string; next: string | null }) {
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void authApi.providers().then((ids) => {
      if (active) setAvailable(ids.includes("google"));
    });
    return () => {
      active = false;
    };
  }, []);

  if (!available) return null;

  function start() {
    setBusy(true);
    const back = encodeURIComponent(safeReturnPath(next, locale));
    void authApi.startProviderLogin(
      "google",
      `${window.location.origin}/${locale}/account/google/?next=${back}`,
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className="self-start rounded-md border border-line px-5 py-2 font-medium hover:border-primary disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      <p className="text-sm text-ink-muted">Or use your email:</p>
    </div>
  );
}
