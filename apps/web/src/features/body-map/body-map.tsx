"use client";

import { usePreviewSelect } from "@/shared/ui/use-preview-select";
import { ANATOMY_CANVAS } from "./anatomy/male-shapes";
import { AnatomyArtwork, ShapePath, shoulderShapes } from "./figure";
import { selectableRegions, type BodyRegion, type BodyRegionKey } from "./regions";

// Whole-body map (D-63, D-64, D-65, D-69).
// - Front and back views side by side, one body type.
// - The shoulder region (all deltoid shapes, both sides, both views) highlights
//   together on hover or focus (D-38, D-64).
// - Mouse, touch, and keyboard behavior come from usePreviewSelect.
// The map only reports the selected region key. It makes no clinical decision.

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
    ? "fill-[var(--accent)] stroke-[var(--figure-line)]"
    : isActive
      ? "fill-[var(--accent)]/75 stroke-[var(--figure-line)]"
      : "fill-transparent stroke-transparent";

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <svg
        viewBox={`0 20 ${ANATOMY_CANVAS} ${ANATOMY_CANVAS - 40}`}
        role="group"
        aria-label="Body map, front and back"
        className="w-full max-w-[640px] select-none"
      >
        <AnatomyArtwork views={["front", "back"]} />

        {/* Hit layer: one focusable group for the whole shoulder region. */}
        <g
          role="button"
          tabIndex={0}
          aria-label={region.label}
          aria-pressed={isSelected}
          className="cursor-pointer outline-none [&:focus-visible_path]:stroke-[var(--accent)]"
          {...handlersFor(region.key)}
        >
          {shoulderShapes.map((shape, i) => (
            <g key={i}>
              <ShapePath shape={shape} pointerEvents="all" className={hitClass} />
              {/* A wide transparent stroke enlarges the tap target (FR-BM-5). */}
              <ShapePath
                shape={shape}
                pointerEvents="stroke"
                strokeWidth={14}
                className="fill-none stroke-transparent"
              />
            </g>
          ))}
        </g>
      </svg>

      {/* View labels as HTML so they stay readable on small screens. */}
      <div
        aria-hidden="true"
        className="-mt-4 grid w-full max-w-[640px] grid-cols-2 text-center text-sm text-[var(--muted)]"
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
