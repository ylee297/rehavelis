"use client";

import { usePreviewSelect } from "@/shared/ui/use-preview-select";
import {
  FIGURE_HEIGHT,
  FIGURE_WIDTH,
  FigureArtwork,
  MIRROR_TRANSFORM,
  SHOULDER_BACK,
  SHOULDER_FRONT,
} from "./figure";
import { selectableRegions, type BodyRegion, type BodyRegionKey } from "./regions";

// Whole-body map (D-63, D-64, D-65).
// - Front and back views side by side, one body type.
// - Hovering or focusing a region highlights it in both views (D-38, D-64).
// - Mouse, touch, and keyboard behavior come from usePreviewSelect.
// The map only reports the selected region key. It makes no clinical decision.

const GAP = 40;
const FRONT_X = 0;
const BACK_X = FIGURE_WIDTH + GAP;
const VIEW_WIDTH = FIGURE_WIDTH * 2 + GAP;

// Hit areas for the shoulder region: both sides, both views.
const SHOULDER_HIT_AREAS = [
  { x: FRONT_X, d: SHOULDER_FRONT },
  { x: BACK_X, d: SHOULDER_BACK },
];

interface Props {
  initialRegion?: BodyRegionKey | null;
  onContinue: (region: BodyRegion) => void;
}

export function BodyMap({ initialRegion = null, onContinue }: Props) {
  const { active, selected, setSelected, handlersFor } =
    usePreviewSelect<BodyRegionKey>(initialRegion);

  const region = selectableRegions[0];
  const activeLabel = selectableRegions.find((r) => r.key === active)?.label;
  const isActive = active === region.key;
  const isSelected = selected === region.key;

  const hitClass = isSelected
    ? "fill-[var(--accent)]"
    : isActive
      ? "fill-[var(--accent)]/75"
      : "fill-transparent";

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${FIGURE_HEIGHT}`}
        role="group"
        aria-label="Body map, front and back"
        className="w-full max-w-[600px] select-none"
      >
        <FigureArtwork view="front" x={FRONT_X} />
        <FigureArtwork view="back" x={BACK_X} />

        {/* Hit areas: one focusable group per region, covering both views. */}
        <g
          role="button"
          tabIndex={0}
          aria-label={region.label}
          aria-pressed={isSelected}
          className="cursor-pointer outline-none [&:focus-visible_path]:stroke-[var(--accent)]"
          {...handlersFor(region.key)}
        >
          {SHOULDER_HIT_AREAS.flatMap(({ x, d }) =>
            [undefined, MIRROR_TRANSFORM].map((mirror) => (
              <g key={`${x}-${mirror ?? "plain"}`} transform={`translate(${x} 0)`}>
                <path
                  d={d}
                  transform={mirror}
                  pointerEvents="all"
                  className={`${hitClass} stroke-[var(--figure-line)]`}
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                />
                {/* A wide transparent stroke enlarges the tap target (FR-BM-5). */}
                <path
                  d={d}
                  transform={mirror}
                  pointerEvents="stroke"
                  className="fill-none stroke-transparent"
                  strokeWidth={14}
                />
              </g>
            )),
          )}
        </g>
      </svg>

      {/* View labels as HTML so they stay readable on small screens. */}
      <div
        aria-hidden="true"
        className="-mt-4 grid w-full max-w-[600px] grid-cols-2 text-center text-sm text-[var(--muted)]"
      >
        <span>Front</span>
        <span>Back</span>
      </div>

      <div className="flex min-h-[88px] w-full max-w-md flex-col items-center gap-3 text-center">
        {isSelected ? (
          <>
            <p>
              <span className="font-medium">{region.label}</span> selected.
            </p>
            <button
              type="button"
              onClick={() => onContinue(region)}
              className="rounded-md bg-[var(--accent)] px-5 py-2 font-medium text-[var(--ground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Continue
            </button>
          </>
        ) : activeLabel ? (
          <>
            <p>{activeLabel}</p>
            <button
              type="button"
              onClick={() => setSelected(region.key)}
              className="rounded-md bg-[var(--accent)] px-5 py-2 font-medium text-[var(--ground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Select {activeLabel.toLowerCase()}
            </button>
          </>
        ) : (
          <p className="text-[var(--muted)]">Tap or click a shoulder to choose it.</p>
        )}
      </div>
    </div>
  );
}
