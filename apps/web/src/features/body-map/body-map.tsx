"use client";

import { useRef, useState } from "react";
import {
  FIGURE_HEIGHT,
  FIGURE_WIDTH,
  FigureArtwork,
  MIRROR_TRANSFORM,
  SHOULDER_BACK,
  SHOULDER_FRONT,
} from "./figure";
import { selectableRegions, type BodyRegionKey } from "./regions";

// Whole-body map (D-63, D-64, D-65).
// - Front and back views side by side, one body type.
// - Hovering or focusing a region highlights it in both views (D-38, D-64).
// - Mouse: hover previews, click selects.
// - Touch: first tap previews, second tap or the button selects.
// - Keyboard: Tab to a region, Enter or Space selects.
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

export function BodyMap() {
  const [preview, setPreview] = useState<BodyRegionKey | null>(null);
  const [selected, setSelected] = useState<BodyRegionKey | null>(null);
  const lastPointerType = useRef<string>("mouse");

  const region = selectableRegions[0];
  const active = preview ?? selected;
  const activeLabel = selectableRegions.find((r) => r.key === active)?.label;

  function handleClick(key: BodyRegionKey) {
    if (lastPointerType.current === "touch" && preview !== key) {
      setPreview(key);
      return;
    }
    setSelected(key);
  }

  function handleKeyDown(event: React.KeyboardEvent, key: BodyRegionKey) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelected(key);
    }
  }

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
          onPointerDown={(e) => {
            lastPointerType.current = e.pointerType;
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setPreview(region.key);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setPreview(null);
          }}
          onFocus={() => setPreview(region.key)}
          onBlur={() => setPreview(null)}
          onClick={() => handleClick(region.key)}
          onKeyDown={(e) => handleKeyDown(e, region.key)}
        >
          {SHOULDER_HIT_AREAS.flatMap(({ x, d }) =>
            [undefined, MIRROR_TRANSFORM].map((mirror) => (
              <g key={`${x}-${mirror ?? "plain"}`} transform={`translate(${x} 0)`}>
                {/* A wide transparent stroke enlarges the tap target (FR-BM-5). */}
                <path
                  d={d}
                  transform={mirror}
                  pointerEvents="all"
                  className={`${hitClass} stroke-[var(--figure-line)]`}
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                />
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
              disabled
              className="rounded-md border border-[var(--figure-line)]/40 px-5 py-2 opacity-60"
            >
              Continue (next step not built yet)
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
