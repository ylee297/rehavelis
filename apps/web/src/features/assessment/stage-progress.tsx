// Progress by stage, not by count (docs/ux-guidelines.md § 5): the engine decides how
// many questions and tests come, so a count would be wrong. This only labels the
// kind of screen the backend sent; it decides nothing.

export const STAGES = ["Where it hurts", "Questions", "Movements", "Result"] as const;

export function StageProgress({ current }: { current: number }) {
  return (
    <nav aria-label="Assessment progress">
      <p className="sr-only">
        Step {current + 1} of {STAGES.length}: {STAGES[current]}
      </p>
      <ol aria-hidden="true" className="flex items-center gap-2">
        {STAGES.map((stage, i) => {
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
