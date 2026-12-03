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
          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-4 py-3 font-medium transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
            value === option.key
              ? "border-2 border-primary bg-accent-subtle"
              : "border-[1.5px] border-line-strong bg-surface-raised hover:border-primary"
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option.key}
            checked={value === option.key}
            onChange={() => onChange(option.key)}
            className="size-5 accent-primary"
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
      <p className="text-h3 font-bold">{step.text}</p>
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
      <h2 className="text-h2 text-primary">{step.title}</h2>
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
          className="w-full rounded-md border border-line bg-surface-raised"
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-md border border-line bg-surface-raised text-sm text-ink-muted">
          Demonstration video comes later.
        </div>
      )}
      <p className="whitespace-pre-line">{step.instructions}</p>

      {step.hardToDoAlone ? (
        <>
          <p className="rounded-md border border-line bg-surface-subtle px-4 py-3">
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
          <p className="font-bold">What did you feel?</p>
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
      <h2 className="text-h2 text-primary">{step.title}</h2>
      <p className="whitespace-pre-line">{step.summary}</p>
      {step.limitations.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-h3 font-bold">Limits of this result</h3>
          <ul className="list-disc pl-5 text-ink-muted">
            {step.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}
      <ExerciseList exercises={step.exercises} />
      <p className="border-l-4 border-primary bg-surface-subtle px-5 py-4">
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
    <section className="flex max-w-xl flex-col gap-4 rounded-xl border border-line bg-surface-raised p-6">
      <h2 className="text-h2 text-primary">Please stop here</h2>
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
    <section role="alert" className="flex max-w-xl flex-col gap-4 rounded-xl border border-danger/40 bg-danger-subtle p-5">
      <p className="flex items-start gap-3 text-ink">
        <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-5 shrink-0 fill-danger">
          <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm-.9 4.5h1.8v5.5H9.1V6Zm0 7h1.8v1.8H9.1V13Z" />
        </svg>
        {text}
      </p>
      <button type="button" className={primaryButton + " self-start"} onClick={restart ? onRestart : onRetry}>
        {restart ? "Start again" : "Try again"}
      </button>
    </section>
  );
}
