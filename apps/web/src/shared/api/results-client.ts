import type { ExerciseItem, StepResponse } from "./assessment-contract";
import { ensureCsrfToken } from "./csrf";
import { languageHeader } from "./language";

// Client for saved results and account deletion (D-83). Logged-in users only:
// the session cookie and the CSRF token go with every request. The server
// recomputes every result from the responses and keeps only the result.

export interface SaveResultInput {
  region: string;
  version: string;
  painLocation: string;
  responses: StepResponse[];
}

export type SavedOutcome = "condition" | "multiple" | "elsewhere" | "inconclusive";

export interface SavedResultSummary {
  id: string;
  regionName: string;
  version: string;
  savedAt: string;
  outcome: SavedOutcome;
  title: string;
}

export interface SavedResult extends SavedResultSummary {
  summary: string;
  rehabilitationAvailable: boolean;
  exercises: ExerciseItem[];
  /** The version was later disabled for safety (D-52). */
  versionDisabled: boolean;
}

export type ResultsErrorCode =
  | "not_authenticated"
  | "consent_required"
  | "not_saveable"
  | "invalid_responses"
  | "version_disabled"
  | "assessment_not_found"
  | "result_not_found"
  | "staff_account"
  | "forbidden"
  | "server_error"
  | "network_error";

export class ResultsError extends Error {
  constructor(public readonly code: ResultsErrorCode) {
    super(code);
    this.name = "ResultsError";
  }
}

function url(path: string) {
  return `${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "")}/api/v1${path}`;
}

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...languageHeader(),
    };
    if (method !== "GET") headers["X-CSRFToken"] = await ensureCsrfToken();
    response = await fetch(url(path), {
      method,
      credentials: "include",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ResultsError("network_error");
  }
  if (!response.ok) {
    const json = (await response.json().catch(() => null)) as { code?: ResultsErrorCode } | null;
    throw new ResultsError(json?.code ?? "server_error");
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const resultsApi = {
  save: (input: SaveResultInput, consent: boolean) =>
    call<SavedResult>("/results", "POST", { ...input, consent }),
  list: () => call<SavedResultSummary[]>("/results"),
  get: (id: string) => call<SavedResult>(`/results/${encodeURIComponent(id)}`),
  remove: (id: string) => call<void>(`/results/${encodeURIComponent(id)}`, "DELETE"),
  deleteAccount: () => call<void>("/account", "DELETE", { confirmation: "delete" }),
};
