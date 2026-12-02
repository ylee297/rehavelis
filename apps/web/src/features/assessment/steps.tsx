"use client";

import { useState, type ReactNode } from "react";
import { ApiError } from "@/shared/api/assessment-client";
import {
  NOT_PERFORMED_ANSWER,
  type AnswerOption,
  type NextStep,
} from "@/shared/api/assessment-contract";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { ExerciseList } from "@/features/rehabilitation/exercise-list";

// Screens for the steps the backend engine returns (D-70). They display what
// the backend sends and report the user's answer. They make no decisions.

type Step<T extends NextStep["type"]> = Extract<NextStep, { type: T }>;

function OptionList({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: AnswerOption[];
  value: string | null;
  onChange: (key: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">Answer</legend>
      {options.map((option) => (
        <label
          key={option.key}
          className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)] ${
            value === option.key
              ? "border-[var(--accent)] bg-[var(--accent)]/10"
              : "border-[var(--figure-line)]/25 hover:border-[var(--figure-line)]/60"
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option.key}
            checked={value === option.key}
            onChange={() => onChange(option.key)}
            className="accent-[var(--accent)]"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

interface AnswerProps {
  busy: boolean;
  onAnswer: (answer: string) => void;
  onPrevious: () => void;
}

export function QuestionStep({ step, busy, onAnswer, onPrevious }: AnswerProps & { step: Step<"question"> }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <section className="flex max-w-xl flex-col gap-5">
      <p className="text-lg">{step.text}</p>
      <OptionList name={step.key} options={step.options} value={value} onChange={setValue} />
      <div className="flex items-center gap-5">
        <button type="button" className={primaryButton} disabled={!value || busy} onClick={() => value && onAnswer(value)}>
          Continue
        </button>
        <button type="button" className={quietLink} onClick={onPrevious} disabled={busy}>
          Previous
        </button>
      </div>
    </section>
  );
}

export function TestStep({ step, busy, onAnswer, onPrevious }: AnswerProps & { step: Step<"test"> }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <section className="flex max-w-xl flex-col gap-5">
      <h2 className="text-xl font-semibold">{step.title}</h2>
      {step.videoUrl ? (
        <div className="aspect-video w-full">
          <video src={step.videoUrl} controls playsInline className="h-full w-full rounded-md" />
        </div>
      ) : step.imageUrl ? (
        // Media URLs come from the API at run time; Static Export has no image optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={step.imageUrl}
          alt={`${step.title}: start and end position`}
          className="w-full rounded-md border border-[var(--figure-line)]/15 bg-white"
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-md border border-[var(--figure-line)]/25 text-sm text-[var(--muted)]">
          Demonstration video comes later.
        </div>
      )}
      <p className="whitespace-pre-line">{step.instructions}</p>

      {step.hardToDoAlone ? (
        <>
          <p className="rounded-md border border-[var(--accent)]/50 px-4 py-3">
            This test is hard to do on your own. Please ask a health professional to do it with
            you. You can skip it here.
          </p>
          <div className="flex items-center gap-5">
            <button type="button" className={primaryButton} disabled={busy} onClick={() => onAnswer(NOT_PERFORMED_ANSWER)}>
              Skip this test
            </button>
            <button type="button" className={quietLink} onClick={onPrevious} disabled={busy}>
              Previous
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-[var(--muted)]">What did you feel?</p>
          <OptionList name={step.key} options={step.options} value={value} onChange={setValue} />
          <div className="flex items-center gap-5">
            <button type="button" className={primaryButton} disabled={!value || busy} onClick={() => value && onAnswer(value)}>
              Continue
            </button>
            <button type="button" className={quietLink} onClick={onPrevious} disabled={busy}>
              Previous
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export function ResultStep({
  step,
  onRestart,
  children,
}: {
  step: Step<"result">;
  onRestart: () => void;
  /** Extra actions under the result, for example saving it (D-83). */
  children?: ReactNode;
}) {
  return (
    <section className="flex max-w-xl flex-col gap-5">
      <h2 className="text-xl font-semibold">{step.title}</h2>
      <p className="whitespace-pre-line">{step.summary}</p>
      {step.limitations.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-medium">Limits of this result</h3>
          <ul className="list-disc pl-5 text-[var(--muted)]">
            {step.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}
      <ExerciseList exercises={step.exercises} />
      <p className="text-sm text-[var(--muted)]">
        This is not a medical diagnosis. A professional opinion may still be needed.
      </p>
      {children}
      <button type="button" className={quietLink + " self-start"} onClick={onRestart}>
        Start a new assessment
      </button>
    </section>
  );
}

export function SafetyStopStep({ step, onRestart }: { step: Step<"safety_stop">; onRestart: () => void }) {
  return (
    <section className="flex max-w-xl flex-col gap-4 rounded-md border border-[var(--accent)]/60 p-5">
      <h2 className="text-xl font-semibold">Please stop here</h2>
      <p>{step.message}</p>
      <p>{step.guidance}</p>
      <button type="button" className={quietLink + " self-start"} onClick={onRestart}>
        Start a new assessment
      </button>
    </section>
  );
}

const ERROR_TEXT: Record<string, string> = {
  version_disabled:
    "This assessment was updated for safety reasons. Please start again; your earlier answers were not kept.",
  assessment_not_found: "This assessment is no longer available. Please start again.",
  invalid_responses: "Your answers could not be used. Please start the assessment again.",
  rate_limited: "Too many requests right now. Wait a moment, then try again.",
  network_error: "Could not reach the server. Check your connection, then try again.",
  server_error: "Something went wrong on our side. Your answers are kept; try again.",
};

export function ErrorPanel({
  error,
  onRetry,
  onRestart,
}: {
  error: unknown;
  onRetry: () => void;
  onRestart: () => void;
}) {
  const apiError = error instanceof ApiError ? error : null;
  const restart = apiError?.requiresRestart ?? false;
  const text = apiError ? ERROR_TEXT[apiError.code] : "The assessment service is not available.";
  return (
    <section role="alert" className="flex max-w-xl flex-col gap-4">
      <p>{text}</p>
      <button type="button" className={primaryButton + " self-start"} onClick={restart ? onRestart : onRetry}>
        {restart ? "Start again" : "Try again"}
      </button>
    </section>
  );
}
