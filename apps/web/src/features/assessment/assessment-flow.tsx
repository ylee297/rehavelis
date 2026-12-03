"use client";

import { useEffect, useRef, useState } from "react";
import { BodyMap } from "@/features/body-map/body-map";
import { drawableRegions, type BodyRegion } from "@/features/body-map/regions";
import { PainLocationPicker } from "@/features/pain-location/pain-location-picker";
import { ApiError, getAssessmentApi } from "@/shared/api/assessment-client";
import type {
  CurrentAssessment,
  NextStep,
  PainLocationOption,
  StepResponse,
} from "@/shared/api/assessment-contract";
import {
  clearProgress,
  loadProgress,
  saveProgress,
  type AssessmentProgress,
} from "@/shared/storage/assessment-progress";
import { clearPendingResult } from "@/shared/storage/pending-result";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { ResultSave } from "@/features/saved-results/result-save";
import { accountsEnabled } from "@/shared/config/features";
import { StageProgress } from "./stage-progress";
import { ErrorPanel, QuestionStep, ResultStep, SafetyStopStep, TestStep } from "./steps";

// Assessment flow (D-70, D-71).
// - The frontend shows each step the backend returns and sends back every
//   response so far. The server keeps nothing (D-40).
// - In-progress data is kept in this browser for up to 24 hours (D-71).
// - Every step adds a browser history entry (?step=N). The Previous button
//   calls history.back(), so it behaves exactly like the browser back button.

type Phase =
  | { kind: "region" }
  | { kind: "location"; region: BodyRegion; current: Pick<CurrentAssessment, "version" | "painLocations"> }
  | {
      kind: "engine";
      region: BodyRegion;
      current: Pick<CurrentAssessment, "version" | "painLocations">;
      painLocation: PainLocationOption;
      responses: StepResponse[];
      step: NextStep;
    };

type EngineBase = Omit<Extract<Phase, { kind: "engine" }>, "kind" | "responses" | "step">;
type HistoryMode = "push" | "none" | "rebuild";

interface Failure {
  error: unknown;
  retry: () => void;
}

const HEADINGS: Record<string, { title: string; intro: string }> = {
  region: {
    title: "Where does it hurt?",
    intro: "Choose the area where you feel pain.",
  },
  location: {
    title: "Where exactly?",
    intro: "Choose the one area where it hurts most. This is a starting point, not a diagnosis.",
  },
  question: {
    title: "Before any movement",
    // Replaces the cancer-history question, without a stop (owner, 2026-12-02).
    intro:
      "A few safety questions come first. If you have or have had cancer, check with your doctor before using this assessment.",
  },
  test: { title: "Movement test", intro: "Follow the instructions, then tell us what you felt." },
  result: { title: "Your result", intro: "What your answers suggest, and its limits." },
  safety_stop: { title: "Assessment stopped", intro: "Your safety comes first." },
};

function depthOf(phase: Phase) {
  if (phase.kind === "region") return 0;
  if (phase.kind === "location") return 1;
  return phase.responses.length + 2;
}

function depthFromUrl() {
  const value = Number(new URLSearchParams(window.location.search).get("step"));
  return Number.isInteger(value) && value > 0 ? value : 0;
}

function pushDepth(depth: number) {
  window.history.pushState(null, "", depth === 0 ? window.location.pathname : `?step=${depth}`);
}

export function AssessmentFlow({ locale }: { locale: string }) {
  const [phase, setPhase] = useState<Phase>({ kind: "region" });
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [resumable, setResumable] = useState<AssessmentProgress | null>(null);
  // Regions the backend offers (GET /api/v1/regions); null while loading.
  const [regions, setRegions] = useState<BodyRegion[] | null>(null);
  const phaseRef = useRef(phase);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const headingKey = phase.kind === "engine" ? phase.step.type : phase.kind;
  const heading =
    phase.kind === "location"
      ? { ...HEADINGS.location, title: `Where on the ${phase.region.label.toLowerCase()}?` }
      : HEADINGS[headingKey];
  const intro =
    phase.kind === "region" && regions?.length === 1
      ? `${heading.intro} Right now only the ${regions[0].label.toLowerCase()} can be assessed.`
      : heading.intro;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFailure(null);
    try {
      await action();
    } catch (error) {
      if (error instanceof ApiError && error.requiresRestart) clearProgress();
      setFailure({ error, retry: () => void run(action) });
    } finally {
      setBusy(false);
    }
  }

  function requestNext(base: EngineBase, responses: StepResponse[], history: HistoryMode) {
    void run(async () => {
      const api = await getAssessmentApi();
      const step = await api.next(base.region.key, base.current.version, {
        painLocation: base.painLocation.key,
        responses,
      });
      const next: Phase = { kind: "engine", ...base, responses, step };
      setPhase(next);

      if (step.type === "question" || step.type === "test") {
        saveProgress({
          region: { key: base.region.key, label: base.region.label },
          painLocation: base.painLocation,
          version: base.current.version,
          responses,
        });
      } else {
        clearProgress(); // The assessment ended (D-71).
      }

      if (history === "push") pushDepth(depthOf(next));
      if (history === "rebuild") {
        // After a resume, recreate one history entry per step so Back works.
        window.history.replaceState(null, "", window.location.pathname);
        for (let d = 1; d <= depthOf(next); d++) pushDepth(d);
      }
    });
  }

  function loadRegions() {
    void run(async () => {
      const api = await getAssessmentApi();
      setRegions(drawableRegions(await api.getRegions()));
    });
  }

  useEffect(() => {
    // Loading data from the API after mounting (Static Export, no server).
    loadRegions();
    // loadRegions only uses stable setters and the API client.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Offer to continue stored progress (D-71).
  useEffect(() => {
    // After a refresh, the in-memory steps are gone: reset the URL to the
    // first step. Continuing a stored assessment rebuilds the history entries.
    if (depthFromUrl() > 0) window.history.replaceState(null, "", window.location.pathname);
    // Reading browser storage is only possible after mounting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResumable(loadProgress());
  }, []);

  // Browser back (and Previous) moves one step back.
  useEffect(() => {
    function onPopState() {
      const current = phaseRef.current;
      const target = depthFromUrl();
      if (target >= depthOf(current)) return;

      setFailure(null);
      if (target === 0) {
        clearProgress();
        setPhase({ kind: "region" });
      } else if (target === 1 && current.kind !== "region") {
        clearProgress();
        setPhase({ kind: "location", region: current.region, current: current.current });
      } else if (current.kind === "engine") {
        requestNext(current, current.responses.slice(0, target - 2), "none");
      }
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // requestNext only uses stable setters and the API client.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function restart() {
    clearProgress();
    clearPendingResult(); // A new assessment replaces a result waiting to be saved (D-83).
    setFailure(null);
    setResumable(null);
    setPhase({ kind: "region" });
    window.history.replaceState(null, "", window.location.pathname);
  }

  function chooseRegion(region: BodyRegion) {
    clearPendingResult();
    void run(async () => {
      const api = await getAssessmentApi();
      const current = await api.getCurrent(region.key);
      const next: Phase = { kind: "location", region, current };
      setPhase(next);
      pushDepth(depthOf(next));
    });
  }

  function resume(progress: AssessmentProgress) {
    setResumable(null);
    const region = { key: progress.region.key, label: progress.region.label } as BodyRegion;
    requestNext(
      {
        region,
        current: { version: progress.version, painLocations: [progress.painLocation] },
        painLocation: progress.painLocation,
      },
      progress.responses,
      "rebuild",
    );
  }

  // Which stage label to show (display only).
  const stage =
    phase.kind !== "engine"
      ? 0
      : phase.step.type === "question"
        ? 1
        : phase.step.type === "test"
          ? 2
          : 3;

  const showsNotice = phase.kind !== "region" && !(phase.kind === "engine" && (phase.step.type === "result" || phase.step.type === "safety_stop"));

  return (
    <div className="flex w-full flex-col gap-8">
      <header className="flex max-w-xl flex-col gap-6">
        <StageProgress current={stage} />
        <div className="flex flex-col gap-2">
          <h1 className="text-h1 text-primary">{heading.title}</h1>
          <p className="text-ink-muted">{intro}</p>
        </div>
      </header>

      {failure ? (
        <ErrorPanel error={failure.error} onRetry={failure.retry} onRestart={restart} />
      ) : (
        <>
          {phase.kind === "region" && resumable && (
            <section className="flex max-w-xl flex-col gap-3 rounded-md border border-line bg-surface-subtle p-4">
              <p>
                You have an unfinished assessment on this device ({resumable.painLocation.label}).
              </p>
              <div className="flex items-center gap-5">
                <button type="button" className={primaryButton} onClick={() => resume(resumable)}>
                  Continue it
                </button>
                <button type="button" className={quietLink} onClick={restart}>
                  Start over
                </button>
              </div>
            </section>
          )}

          {phase.kind === "region" && regions && regions.length > 0 && (
            <BodyMap regions={regions} onContinue={chooseRegion} />
          )}
          {phase.kind === "region" && regions && regions.length === 0 && (
            <p>No assessment is available right now. Please try again later.</p>
          )}

          {phase.kind === "location" && (
            <PainLocationPicker
              region={phase.region}
              locations={phase.current.painLocations}
              onBack={() => window.history.back()}
              onContinue={(painLocation) =>
                requestNext({ region: phase.region, current: phase.current, painLocation }, [], "push")
              }
            />
          )}

          {phase.kind === "engine" && (
            <EngineStep
              key={phase.responses.length}
              phase={phase}
              busy={busy}
              onAnswer={(answer) => {
                if (phase.step.type !== "question" && phase.step.type !== "test") return;
                requestNext(phase, [...phase.responses, { itemKey: phase.step.key, answer }], "push");
              }}
              onPrevious={() => window.history.back()}
              onRestart={restart}
              locale={locale}
            />
          )}
        </>
      )}

      {busy && (
        <p role="status" aria-live="polite" className="text-sm text-ink-muted">
          Loading…
        </p>
      )}

      {showsNotice && (
        <p className="text-sm text-ink-muted">
          Your progress is kept only on this device and is deleted after 24 hours.
        </p>
      )}
    </div>
  );
}

function EngineStep({
  phase,
  busy,
  onAnswer,
  onPrevious,
  onRestart,
  locale,
}: {
  phase: Extract<Phase, { kind: "engine" }>;
  busy: boolean;
  onAnswer: (answer: string) => void;
  onPrevious: () => void;
  onRestart: () => void;
  locale: string;
}) {
  const { step } = phase;
  switch (step.type) {
    case "question":
      return <QuestionStep step={step} busy={busy} onAnswer={onAnswer} onPrevious={onPrevious} />;
    case "test":
      return <TestStep step={step} busy={busy} onAnswer={onAnswer} onPrevious={onPrevious} />;
    case "result":
      return (
        <ResultStep step={step} onRestart={onRestart}>
          {accountsEnabled && (
            <ResultSave
              locale={locale}
              input={{
                region: phase.region.key,
                version: phase.current.version,
                painLocation: phase.painLocation.key,
                responses: phase.responses,
              }}
            />
          )}
        </ResultStep>
      );
    case "safety_stop":
      return <SafetyStopStep step={step} onRestart={onRestart} />;
  }
}
