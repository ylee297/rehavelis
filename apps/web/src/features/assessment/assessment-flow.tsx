"use client";

import { useState } from "react";
import { BodyMap } from "@/features/body-map/body-map";
import type { BodyRegion } from "@/features/body-map/regions";
import { PainLocationPicker } from "@/features/pain-location/pain-location-picker";
import type { PainArea } from "@/features/pain-location/placeholder-areas";

// Front-end flow for the first two steps: body region, then one pain area.
// Later steps (safety screening, tests, result) are decided by the backend
// engine and are not built yet. Nothing is saved yet: browser storage (D-40)
// details are still open (T-45).

type Step =
  | { kind: "region" }
  | { kind: "location"; region: BodyRegion }
  | { kind: "done"; region: BodyRegion; area: PainArea };

const HEADINGS: Record<Step["kind"], { title: string; intro: string }> = {
  region: {
    title: "Where does it hurt?",
    intro: "Choose the area where you feel pain. Right now only the shoulder can be assessed.",
  },
  location: {
    title: "Where on the shoulder?",
    intro: "Choose the one area where it hurts most. This is a starting point, not a diagnosis.",
  },
  done: {
    title: "Pain area chosen",
    intro: "The next step asks a few safety questions before any movement test.",
  },
};

export function AssessmentFlow() {
  const [step, setStep] = useState<Step>({ kind: "region" });
  const heading = HEADINGS[step.kind];

  return (
    <div className="flex w-full flex-col gap-8">
      <header className="flex max-w-xl flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-tight">{heading.title}</h1>
        <p className="text-[var(--muted)]">{heading.intro}</p>
      </header>

      {step.kind === "region" && (
        <BodyMap onContinue={(region) => setStep({ kind: "location", region })} />
      )}

      {step.kind === "location" && (
        <PainLocationPicker
          onBack={() => setStep({ kind: "region" })}
          onContinue={(area) => setStep({ kind: "done", region: step.region, area })}
        />
      )}

      {step.kind === "done" && (
        <div className="flex flex-col items-start gap-4">
          <p>
            You chose <span className="font-medium">{step.area.label}</span> on the{" "}
            {step.region.label.toLowerCase()}.
          </p>
          <p className="text-sm text-[var(--muted)]">
            Safety questions are not built yet. They come from the backend once the API exists.
          </p>
          <button
            type="button"
            onClick={() => setStep({ kind: "location", region: step.region })}
            className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--text)]"
          >
            Change the pain area
          </button>
        </div>
      )}
    </div>
  );
}
