import type {
  ApiErrorCode,
  CurrentAssessment,
  NextRequest,
  RegionOption,
  NextStep,
} from "./assessment-contract";
import { languageHeader } from "./language";

// Client for the assessment progression API (D-70).
// Errors are normalized to ApiError with a machine-readable code so screens can
// follow the agreed handling: restart for disabled versions and invalid data,
// retry for temporary failures.

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    public readonly status: number | null,
  ) {
    super(code);
    this.name = "ApiError";
  }

  /** Stored progress must be cleared and the assessment restarted. */
  get requiresRestart() {
    return (
      this.code === "version_disabled" ||
      this.code === "assessment_not_found" ||
      this.code === "invalid_responses"
    );
  }
}

export interface AssessmentApi {
  getRegions(): Promise<RegionOption[]>;
  getCurrent(region: string): Promise<CurrentAssessment>;
  next(region: string, version: string, request: NextRequest): Promise<NextStep>;
}

const STATUS_TO_CODE: Record<number, ApiErrorCode> = {
  404: "assessment_not_found",
  410: "version_disabled",
  422: "invalid_responses",
  429: "rate_limited",
};

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...languageHeader(), ...init?.headers },
    });
  } catch {
    throw new ApiError("network_error", null);
  }
  if (!response.ok) {
    // Prefer the Problem Details `code`; fall back to the status code.
    const body = (await response.json().catch(() => null)) as { code?: ApiErrorCode } | null;
    const code = body?.code ?? STATUS_TO_CODE[response.status] ?? "server_error";
    throw new ApiError(code, response.status);
  }
  return (await response.json()) as T;
}

function httpApi(baseUrl: string): AssessmentApi {
  return {
    getRegions: () => request<RegionOption[]>(`${baseUrl}/api/v1/regions`),
    getCurrent: (region) =>
      request<CurrentAssessment>(`${baseUrl}/api/v1/assessments/${region}/current`),
    next: (region, version, body) =>
      request<NextStep>(`${baseUrl}/api/v1/assessments/${region}/versions/${version}/next`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  };
}

let api: Promise<AssessmentApi> | null = null;

/**
 * Real API at NEXT_PUBLIC_API_BASE_URL when it is set (development against
 * Django). In production the API shares the site's domain under /api (D-78),
 * so a production build without it uses same-origin paths. In development
 * without it, a mock with placeholder content is loaded; the mock never ships.
 */
export function getAssessmentApi(): Promise<AssessmentApi> {
  if (api) return api;
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (baseUrl) {
    api = Promise.resolve(httpApi(baseUrl.replace(/\/$/, "")));
  } else if (process.env.NODE_ENV === "development") {
    api = import("./mock-assessment-api").then((m) => m.mockAssessmentApi);
  } else {
    api = Promise.resolve(httpApi(""));
  }
  return api;
}
