"use client";

import { useEffect, useState } from "react";
import { quietLink } from "@/shared/ui/styles";

// A countdown for holding the end position of an exercise (T-58). It only
// counts; it never decides how long to hold. The time comes from the backend.
export function HoldTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (left === null || left === 0) return;
    const id = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const running = left !== null && left > 0;
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => setLeft(running ? null : seconds)}
        className="rounded-md border border-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {running ? "Stop" : `Start ${seconds}-second hold`}
      </button>
      <span aria-live="polite" className="tabular-nums text-sm">
        {running ? `Hold… ${left}` : left === 0 ? "Done. Lower slowly." : ""}
      </span>
      {left === 0 && (
        <button type="button" className={quietLink} onClick={() => setLeft(seconds)}>
          Again
        </button>
      )}
    </div>
  );
}
