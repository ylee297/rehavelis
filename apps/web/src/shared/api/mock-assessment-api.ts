// DEVELOPMENT-ONLY MOCK of the assessment API (D-70).
//
// Loaded only in `next dev` when NEXT_PUBLIC_API_BASE_URL is not set; never in a build.
// It follows the API contract with a FIXED SCRIPT and PLACEHOLDER text so the
// screens can be built before the backend exists. It contains no clinical
// logic and no clinical content. The real engine runs in the Django backend.

import { ApiError, type AssessmentApi } from "./assessment-client";
import {
  NOT_PERFORMED_ANSWER,
  type AnswerOption,
  type CurrentAssessment,
  type NextStep,
} from "./assessment-contract";

const VERSION = "0.0.0-mock";

const CURRENT: CurrentAssessment = {
  version: VERSION,
  language: "en",
  painLocations: [
    { key: "shoulder-front", label: "Front of the shoulder" },
    { key: "shoulder-outer", label: "Outer shoulder" },
    { key: "shoulder-back", label: "Back of the shoulder" },
    { key: "shoulder-blade", label: "Shoulder blade" },
    { key: "shoulder-top", label: "Top of the shoulder, toward the neck" },
  ],
};

const YES_NO: AnswerOption[] = [
  { key: "yes", label: "Yes" },
  { key: "no", label: "No" },
  { key: "not_sure", label: "Not sure" },
];

const TEST_OPTIONS: AnswerOption[] = [
  { key: "no_pain", label: "No pain" },
  { key: "pain", label: "Pain" },
  { key: "cannot_move_fully", label: "I can't move it fully" },
  { key: "cannot_perform", label: "I can't do this movement" },
  { key: "not_sure", label: "Not sure" },
];

const SCRIPT: Exclude<NextStep, { type: "result" } | { type: "safety_stop" }>[] = [
  {
    type: "question",
    key: "mock-safety-1",
    text: "Placeholder safety question 1. Real safety questions come from clinical review.",
    options: YES_NO,
  },
  {
    type: "question",
    key: "mock-safety-2",
    text: "Placeholder safety question 2. Answering “Yes” shows the safety stop screen.",
    options: YES_NO,
  },
  {
    type: "test",
    key: "mock-test-a",
    title: "Movement test A (placeholder)",
    instructions:
      "Placeholder instructions. The real movement tests and their videos come later.",
    videoUrl: null,
    imageUrl: null,
    options: TEST_OPTIONS,
    hardToDoAlone: false,
  },
  {
    type: "test",
    key: "mock-test-b",
    title: "Movement test B (placeholder)",
    instructions: "Placeholder for a test that is hard to do alone.",
    videoUrl: null,
    imageUrl: null,
    options: TEST_OPTIONS,
    hardToDoAlone: true,
  },
];

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), 250));
}

export const mockAssessmentApi: AssessmentApi = {
  async getRegions() {
    return delay([{ key: "shoulder", name: "Shoulder" }]);
  },

  async getCurrent(region) {
    if (region !== "shoulder") throw new ApiError("assessment_not_found", 404);
    return delay(CURRENT);
  },

  async next(region, version, { painLocation, responses }) {
    if (region !== "shoulder" || version !== VERSION) {
      throw new ApiError("assessment_not_found", 404);
    }
    if (!CURRENT.painLocations.some((l) => l.key === painLocation)) {
      throw new ApiError("invalid_responses", 422);
    }
    // Responses must answer the scripted items in order, with allowed answers.
    responses.forEach((r, i) => {
      const item = SCRIPT[i];
      const allowed =
        item &&
        r.itemKey === item.key &&
        (item.options.some((o) => o.key === r.answer) ||
          (item.type === "test" && item.hardToDoAlone && r.answer === NOT_PERFORMED_ANSWER));
      if (!allowed) throw new ApiError("invalid_responses", 422);
    });

    if (responses.some((r) => r.itemKey === "mock-safety-2" && r.answer === "yes")) {
      return delay<NextStep>({
        type: "safety_stop",
        message: "Placeholder safety stop. The assessment ends here.",
        guidance: "Placeholder guidance: please see a health professional.",
      });
    }
    if (responses.length < SCRIPT.length) return delay<NextStep>(SCRIPT[responses.length]);

    const notPerformed = responses.some((r) => r.answer === NOT_PERFORMED_ANSWER);
    return delay<NextStep>({
      type: "result",
      outcome: "inconclusive",
      title: "Placeholder result",
      summary:
        "Placeholder result text. Real results come from the backend engine after clinical review.",
      limitations: notPerformed
        ? ["Movement test B (placeholder) was not performed. A professional is recommended."]
        : [],
      rehabilitationAvailable: false,
      exercises: [],
    });
  },
};
