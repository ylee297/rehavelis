import type { ExerciseItem } from "@/shared/api/assessment-contract";
import { HoldTimer } from "./hold-timer";

// Rehabilitation exercises for a finished result (D-39). The backend chooses
// them from the result; this component only shows them. Exercises are never
// shown from the pain location alone and there is no public exercise library.
export function ExerciseList({ exercises }: { exercises: ExerciseItem[] }) {
  if (exercises.length === 0) return null;
  return (
    <section aria-labelledby="exercises-title" className="flex flex-col gap-5 border-t border-[var(--figure-line)]/20 pt-5">
      <header className="flex flex-col gap-1">
        <h3 id="exercises-title" className="text-lg font-semibold">
          Exercises for this result
        </h3>
        <p className="text-sm text-[var(--muted)]">
          Suggested from your result. Follow each exercise as it is described.
        </p>
      </header>
      <ol className="flex flex-col gap-8">
        {exercises.map((exercise) => (
          <li key={exercise.key} className="flex flex-col gap-3">
            <h4 className="font-medium">{exercise.title}</h4>
            <ExerciseMedia exercise={exercise} />
            <Dose exercise={exercise} />
            <p className="whitespace-pre-line">{exercise.instructions}</p>
            {exercise.holdSeconds ? <HoldTimer seconds={exercise.holdSeconds} /> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Sets, repetitions, hold, and how often, as sent by the backend (T-58). */
function Dose({ exercise }: { exercise: ExerciseItem }) {
  const rows = [
    ["Sets", exercise.sets ? String(exercise.sets) : null],
    ["Repetitions", exercise.repetitions],
    ["Hold", exercise.holdSeconds ? `${exercise.holdSeconds} seconds` : null],
    ["How often", exercise.frequency],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  if (rows.length === 0) return null;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-[var(--muted)]">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExerciseMedia({ exercise }: { exercise: ExerciseItem }) {
  if (exercise.videoUrl) {
    return (
      <video
        src={exercise.videoUrl}
        controls
        playsInline
        className="w-full rounded-md bg-[var(--figure-line)]/5"
        aria-label={`${exercise.title}: demonstration`}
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
        alt={`${exercise.title}: start and end position`}
        loading="lazy"
        className="w-full rounded-md border border-[var(--figure-line)]/15 bg-white"
      />
    );
  }
  return <p className="text-sm text-[var(--muted)]">A demonstration comes later.</p>;
}
