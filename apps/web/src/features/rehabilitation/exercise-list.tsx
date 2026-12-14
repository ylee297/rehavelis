"use client";

import type { ExerciseItem } from "@/shared/api/assessment-contract";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format } from "@/shared/i18n/format";

// Rehabilitation exercises for a finished result (D-39). The backend chooses
// them from the result; this component only shows them. Exercises are never
// shown from the pain location alone and there is no public exercise library.
export function ExerciseList({ exercises }: { exercises: ExerciseItem[] }) {
  const t = useDictionary().exercises;
  if (exercises.length === 0) return null;
  return (
    <section aria-labelledby="exercises-title" className="flex flex-col gap-6 border-t border-line pt-8">
      <header className="flex flex-col gap-1">
        <h3 id="exercises-title" className="font-display text-h2 font-semibold text-primary">
          {t.title}
        </h3>
        <p className="text-sm text-ink-muted">
          {t.intro}
        </p>
      </header>
      <ol className="flex flex-col gap-6">
        {exercises.map((exercise) => (
          <li
            key={exercise.key}
            className="flex flex-col gap-4 rounded-xl border border-line bg-surface-raised p-5"
          >
            <h4 className="text-h3 font-bold">{exercise.title}</h4>
            <ExerciseMedia exercise={exercise} />
            <Dose exercise={exercise} />
            <p className="whitespace-pre-line">{exercise.instructions}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Sets, repetitions, hold, and how often, as sent by the backend (T-58). */
function Dose({ exercise }: { exercise: ExerciseItem }) {
  const t = useDictionary().exercises;
  const rows = [
    [t.sets, exercise.sets ? String(exercise.sets) : null],
    [t.repetitions, exercise.repetitions],
    [t.hold, exercise.holdSeconds ? format(t.holdSeconds, { seconds: exercise.holdSeconds }) : null],
    [t.howOften, exercise.frequency],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  if (rows.length === 0) return null;
  return (
    <dl className="flex flex-wrap gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex min-w-32 flex-1 flex-col gap-0.5 rounded-md bg-surface-subtle px-3 py-2">
          <dt className="text-sm text-ink-muted">{label}</dt>
          <dd className="font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExerciseMedia({ exercise }: { exercise: ExerciseItem }) {
  const t = useDictionary();
  if (exercise.videoUrl) {
    return (
      <video
        src={exercise.videoUrl}
        controls
        playsInline
        className="w-full rounded-md bg-surface-subtle"
        aria-label={format(t.exercises.demoAlt, { title: exercise.title })}
      />
    );
  }
  if (exercise.imageUrl) {
    return (
      // Media URLs come from the API at run time; Static Export has no image
      // optimizer, so a plain image element is used.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={exercise.imageUrl}
        alt={format(t.assessment.positionsAlt, { title: exercise.title })}
        loading="lazy"
        className="w-full rounded-md border border-line bg-surface-raised"
      />
    );
  }
  return <p className="text-sm text-ink-muted">{t.exercises.demoLater}</p>;
}
