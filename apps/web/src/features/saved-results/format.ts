import type { SavedResultSummary } from "@/shared/api/results-client";
import { format } from "@/shared/i18n/format";

/**
 * "Shoulder assessment v0.1.0, 2026-12-01" (D-52). The date is the user's local date.
 * The template comes from the dictionary (savedResults.label).
 */
export function resultLabel(
  result: Pick<SavedResultSummary, "regionName" | "version" | "savedAt">,
  template: string,
) {
  const date = new Date(result.savedAt);
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  return format(template, { region: result.regionName, version: result.version, date: day });
}

export function resultHref(locale: string, id: string) {
  return `/${locale}/account/result/?id=${encodeURIComponent(id)}`;
}
