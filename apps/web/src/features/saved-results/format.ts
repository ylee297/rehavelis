import type { SavedResultSummary } from "@/shared/api/results-client";

/** "Shoulder assessment v0.1.0, 2026-12-01" (D-52). The date is the user's local date. */
export function resultLabel(result: Pick<SavedResultSummary, "regionName" | "version" | "savedAt">) {
  const date = new Date(result.savedAt);
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  return `${result.regionName} assessment v${result.version}, ${day}`;
}

export function resultHref(locale: string, id: string) {
  return `/${locale}/account/result/?id=${encodeURIComponent(id)}`;
}
