// A finished result waiting to be saved after logging in (D-83, amends D-71).
// - sessionStorage: only this tab, gone when the tab closes (shared devices).
// - Only the inputs the server needs to recompute the result. No result text.
// - At most 1 hour; cleared when saved or when a new assessment starts.

import type { SaveResultInput } from "@/shared/api/results-client";

const STORAGE_KEY = "rehavelis.pending-result.v1";
const MAX_AGE_MS = 60 * 60 * 1000;

export interface PendingResult extends SaveResultInput {
  finishedAt: number;
}

function isPending(value: unknown): value is PendingResult {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.region === "string" &&
    typeof v.version === "string" &&
    typeof v.painLocation === "string" &&
    typeof v.finishedAt === "number" &&
    Array.isArray(v.responses) &&
    v.responses.every(
      (r) =>
        r && typeof r === "object" && typeof r.itemKey === "string" && typeof r.answer === "string",
    )
  );
}

export function keepPendingResult(input: SaveResultInput) {
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...input, finishedAt: Date.now() } satisfies PendingResult),
    );
  } catch {
    // Storage unavailable: the result simply cannot be saved after logging in.
  }
}

export function loadPendingResult(): PendingResult | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPending(parsed) || Date.now() - parsed.finishedAt > MAX_AGE_MS) {
      clearPendingResult();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingResult() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
