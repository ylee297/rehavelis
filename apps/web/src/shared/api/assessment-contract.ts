// Assessment progression API contract (D-70).
// The backend engine decides every step; the frontend only displays it.

/** A body region that can be assessed now (GET /api/v1/regions). */
export interface RegionOption {
  key: string;
  name: string;
}

export interface PainLocationOption {
  key: string;
  label: string;
}

export interface CurrentAssessment {
  /** Published assessment version, MAJOR.MINOR.PATCH (D-49, D-52). */
  version: string;
  /** The whole assessment's language: "en" when a translation is missing (D-98). */
  language: "en" | "ko";
  painLocations: PainLocationOption[];
}

export interface AnswerOption {
  key: string;
  label: string;
}

export interface StepResponse {
  itemKey: string;
  answer: string;
  attributes?: Record<string, string>;
}

export interface NextRequest {
  painLocation: string;
  /** Every response so far, in order. The server keeps nothing (D-40). */
  responses: StepResponse[];
}

/** A rehabilitation exercise sent with a single-condition result (D-39). */
export interface ExerciseItem {
  key: string;
  title: string;
  instructions: string;
  /** Drawing of the start and end position, until a video exists (T-34). */
  imageUrl: string | null;
  videoUrl: string | null;
  /** Structured dose (T-58); each part is optional. */
  sets: number | null;
  repetitions: string | null;
  frequency: string | null;
  /** Seconds to hold the end position; the screen offers a timer. */
  holdSeconds: number | null;
}

export type NextStep =
  | { type: "question"; key: string; text: string; options: AnswerOption[] }
  | {
      type: "test";
      key: string;
      title: string;
      instructions: string;
      videoUrl: string | null;
      /** Drawing of the start and end position, until a video exists (T-34). */
      imageUrl: string | null;
      options: AnswerOption[];
      /** The user is not asked to perform it; a professional is recommended (D-43). */
      hardToDoAlone: boolean;
    }
  | {
      type: "result";
      outcome: "condition" | "multiple" | "elsewhere" | "inconclusive";
      title: string;
      summary: string;
      limitations: string[];
      /** Only for a single supported condition (D-39, D-56). */
      rehabilitationAvailable: boolean;
      /** Exercises chosen by the backend for this result; empty unless one condition (D-39). */
      exercises: ExerciseItem[];
    }
  | { type: "safety_stop"; message: string; guidance: string };

/** Machine-readable error codes (D-70). */
export type ApiErrorCode =
  | "version_disabled"
  | "assessment_not_found"
  | "invalid_responses"
  | "rate_limited"
  | "server_error"
  | "network_error";

/** Answer recorded when a hard-to-do-alone test is not performed (D-55). */
export const NOT_PERFORMED_ANSWER = "not_performed";
