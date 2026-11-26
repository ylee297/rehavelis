"use client";

import { useState } from "react";
import { BodyMap } from "@/features/body-map/body-map";
import type { BodyRegion } from "@/features/body-map/regions";
import { PainLocationPicker } from "@/features/pain-location/pain-location-picker";
import { getAssessmentApi } from "@/shared/api/assessment-client";
import type {
  CurrentAssessment,
  NextStep,
  PainLocationOption,
  StepResponse,
} from "@/shared/api/assessment-contract";
import { ErrorPanel, QuestionStep, ResultStep, SafetyStopStep, TestStep } from "./steps";

// Assessment flow (D-70). The frontend shows each step the backend returns and
// sends back every response so far. The server keeps nothing (D-40). Progress
// is not stored in the browser yet (T-45).

type Phase =
  | { kind: "region" }
  | { kind: "location"; region: BodyRegion; current: CurrentAssessment }
  | {
      kind: "engine";
      region: BodyRegion;
      current: CurrentAssessment;
      painLocation: PainLocationOption;
      responses: StepResponse[];
      step: NextStep;
    };

interface Pending {
  error: unknown;
  retry: () => void;
}

const HEADINGS: Record<string, { title: string; intro: string }> = {
  region: {
    title: "Where does it hurt?",
    intro: "Choose the area where you feel pain. Right now only the shoulder can be assessed.",
  },
  location: {
    title: "Where on the shoulder?",
    intro: "Choose the one area where it hurts most. This is a starting point, not a diagnosis.",
  },
  question: { title: "Before any movement", intro: "A few safety questions come first." },
  test: { title: "Movement test", intro: "Follow the instructions, then tell us what you felt." },
  result: { title: "Your result", intro: "What your answers suggest, and its limits." },
  safety_stop: { title: "Assessment stopped", intro: "Your safety comes first." },
};

export function AssessmentFlow() {
  const [phase, setPhase] = useState<Phase>({ kind: "region" });
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Pending | null>(null);

  const headingKey = phase.kind === "engine" ? phase.step.type : phase.kind;
  const heading = HEADINGS[headingKey];

  function restart() {
    setFailure(null);
    setPhase({ kind: "region" });
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFailure(null);
    try {
      await action();
    } catch (error) {
      setFailure({ error, retry: () => void run(action) });
    } finally {
      setBusy(false);
    }
  }

  function chooseRegion(region: BodyRegion) {
    void run(async () => {
      const api = await getAssessmentApi();
      const current = await api.getCurrent(region.key);
      setPhase({ kind: "location", region, current });
    });
  }

  function requestNext(
    base: { region: BodyRegion; current: CurrentAssessment; painLocation: PainLocationOption },
    responses: StepResponse[],
  ) {
    const { region, current, painLocation } = base;
    void run(async () => {
      const api = await getAssessmentApi();
      const step = await api.next(region.key, current.version, {
        painLocation: painLocation.key,
        responses,
      });
      setPhase({ kind: "engine", region, current, painLocation, responses, step });
    });
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <header className="flex max-w-xl flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-tight">{heading.title}</h1>
        <p className="text-[var(--muted)]">{heading.intro}</p>
      </header>

      {failure ? (
        <ErrorPanel error={failure.error} onRetry={failure.retry} onRestart={restart} />
      ) : (
        <>
          {phase.kind === "region" && <BodyMap onContinue={chooseRegion} />}

          {phase.kind === "location" && (
            <PainLocationPicker
              locations={phase.current.painLocations}
              onBack={restart}
              onContinue={(painLocation) =>
                requestNext({ region: phase.region, current: phase.current, painLocation }, [])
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
                requestNext(phase, [...phase.responses, { itemKey: phase.step.key, answer }]);
              }}
              onPrevious={() => {
                if (phase.responses.length === 0) {
                  setPhase({ kind: "location", region: phase.region, current: phase.current });
                } else {
                  requestNext(phase, phase.responses.slice(0, -1));
                }
              }}
              onRestart={restart}
            />
          )}
        </>
      )}

      {busy && (
        <p role="status" className="text-sm text-[var(--muted)]">
          Loading…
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
}: {
  phase: Extract<Phase, { kind: "engine" }>;
  busy: boolean;
  onAnswer: (answer: string) => void;
  onPrevious: () => void;
  onRestart: () => void;
}) {
  const { step } = phase;
  switch (step.type) {
    case "question":
      return <QuestionStep step={step} busy={busy} onAnswer={onAnswer} onPrevious={onPrevious} />;
    case "test":
      return <TestStep step={step} busy={busy} onAnswer={onAnswer} onPrevious={onPrevious} />;
    case "result":
      return <ResultStep step={step} onRestart={onRestart} />;
    case "safety_stop":
      return <SafetyStopStep step={step} onRestart={onRestart} />;
  }
}
