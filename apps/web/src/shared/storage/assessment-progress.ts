// In-progress assessment kept in this browser only (D-40, D-71).
// - localStorage, so it survives closing the tab.
// - Only what is needed to continue: region, pain location, version, responses.
//   Results are never stored here.
// - Deleted 24 hours after the last progress, and when the assessment ends or
//   restarts.
// Storage can be unavailable (private mode, blocked storage); every access is
// guarded so the assessment still works without it.

import type { PainLocationOption, StepResponse } from "@/shared/api/assessment-contract";

const STORAGE_KEY = "rehavelis.assessment-progress.v1";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface AssessmentProgress {
  region: { key: string; label: string };
  painLocation: PainLocationOption;
  version: string;
  responses: StepResponse[];
  updatedAt: number;
}

function isProgress(value: unknown): value is AssessmentProgress {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  const region = v.region as Record<string, unknown> | undefined;
  const location = v.painLocation as Record<string, unknown> | undefined;
  return (
    typeof region?.key === "string" &&
    typeof region?.label === "string" &&
    typeof location?.key === "string" &&
    typeof location?.label === "string" &&
    typeof v.version === "string" &&
    typeof v.updatedAt === "number" &&
    Array.isArray(v.responses) &&
    v.responses.every(
      (r) =>
        r && typeof r === "object" && typeof r.itemKey === "string" && typeof r.answer === "string",
    )
  );
}

export function loadProgress(): AssessmentProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isProgress(parsed) || Date.now() - parsed.updatedAt > MAX_AGE_MS) {
      clearProgress();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveProgress(progress: Omit<AssessmentProgress, "updatedAt">) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...progress, updatedAt: Date.now() } satisfies AssessmentProgress),
    );
  } catch {
    // Storage unavailable: the assessment continues without resume support.
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
