"use client";

import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

// Progress by stage, not by count (docs/ux-guidelines.md § 5): the engine decides how
// many questions and tests come, so a count would be wrong. This only labels the
// kind of screen the backend sent; it decides nothing.
// Stages: where it hurts, questions, movements, result.

export function StageProgress({ current }: { current: number }) {
  const t = useDictionary().assessment;
  const stages = t.stages;
  return (
    <nav aria-label={t.progressLabel}>
      <p className="sr-only">
        {format(t.stageStatus, { current: current + 1, total: stages.length, stage: stages[current] })}
      </p>
      <ol aria-hidden="true" className="flex items-center gap-2">
        {stages.map((stage, i) => {
          const state = i < current ? "done" : i === current ? "current" : "next";
          return (
            <li key={stage} className="flex min-w-0 flex-1 flex-col gap-2">
              {/* Coral marks the current step only (D-93). */}
              <span
                className={`h-1.5 rounded-full ${
                  state === "current" ? "bg-accent" : state === "done" ? "bg-primary" : "bg-line"
                }`}
              />
              <span
                className={`truncate text-sm ${
                  state === "current" ? "font-bold text-ink" : "text-ink-muted"
                } ${state === "current" ? "" : "hidden sm:block"}`}
              >
                {stage}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
