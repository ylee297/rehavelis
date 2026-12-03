"use client";

import { useState } from "react";
import { primaryButton } from "@/shared/ui/styles";
import { usePreviewSelect } from "@/shared/ui/use-preview-select";
import { ANATOMY_CANVAS } from "./anatomy/male-shapes";
import { anatomyShapes } from "./anatomy/shapes";
import { AnatomyArtwork, ShapePath } from "./figure";
import { shapesFor, type BodyRegion, type BodyRegionKey } from "./regions";

// Whole-body map (D-63, D-64, D-65, D-69).
// - Front and back views side by side, one body type.
// - Each offered region (its shapes from features/regions, both sides, both
//   views) highlights together on hover or focus (D-38, D-64).
// - Mouse, touch, and keyboard behavior come from usePreviewSelect.
// - Only the offered regions show muscle detail; the rest of the body is a
//   plain outline. Tapping the outline explains that the area is not covered.
// The map only reports the selected region key. It makes no clinical decision.

interface Props {
  /** Regions the backend offers and the artwork can draw. */
  regions: BodyRegion[];
  initialRegion?: BodyRegionKey | null;
  onContinue: (region: BodyRegion) => void;
}

export function BodyMap({ regions, initialRegion = null, onContinue }: Props) {
  const { active, selected, setSelected, handlersFor } =
    usePreviewSelect<BodyRegionKey>(initialRegion);
  const [outsideTapped, setOutsideTapped] = useState(false);

  const selectable = new Set(regions.flatMap((r) => shapesFor(r.key)));
  const activeRegion = regions.find((r) => r.key === active);
  const selectedRegion = regions.find((r) => r.key === selected);

  function hitClass(key: BodyRegionKey) {
    if (selected === key) return "fill-accent stroke-on-stage";
    if (active === key) return "fill-accent/75 stroke-on-stage";
    return "fill-transparent stroke-transparent";
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {/* The figure sits on the dark teal stage (D-65, D-93). */}
      <div className="flex w-full max-w-[680px] flex-col items-center gap-2 rounded-xl bg-stage px-3 pb-4 pt-3 sm:px-5">
      <svg
        viewBox={`0 20 ${ANATOMY_CANVAS} ${ANATOMY_CANVAS - 40}`}
        role="group"
        aria-label="Body map, front and back"
        className="w-full max-w-[640px] select-none"
      >
        <AnatomyArtwork views={["front", "back"]} selectable={selectable} only={selectable} />

        {/* Tapping the plain outline (no assessment there yet) shows a notice. */}
        <g aria-hidden="true" onClick={() => setOutsideTapped(true)}>
          {anatomyShapes
            .filter((shape) => shape.kind === "silhouette")
            .map((shape, i) => (
              <ShapePath
                key={i}
                shape={shape}
                pointerEvents="all"
                className="fill-transparent stroke-transparent"
              />
            ))}
        </g>

        {/* Hit layer: one focusable group per region. */}
        {regions.map((region) => {
          const handlers = handlersFor(region.key);
          return (
            <g
              key={region.key}
              role="button"
              tabIndex={0}
              aria-label={region.label}
              aria-pressed={selected === region.key}
              className="cursor-pointer outline-none [&:focus-visible_path]:stroke-accent"
              {...handlers}
              onClick={() => {
                setOutsideTapped(false);
                handlers.onClick();
              }}
            >
              {shapesFor(region.key).map((shape, i) => (
                <g key={i}>
                  <ShapePath shape={shape} pointerEvents="all" className={hitClass(region.key)} />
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
          );
        })}
      </svg>

      {/* View labels as HTML so they stay readable on small screens. */}
      <div
        aria-hidden="true"
        className="grid w-full max-w-[640px] grid-cols-2 text-center text-sm text-on-stage"
      >
        <span>Front</span>
        <span>Back</span>
      </div>
      </div>

      <div className="flex min-h-[88px] w-full max-w-md flex-col items-center gap-3 text-center">
        {selectedRegion ? (
          <>
            <p>
              <span className="font-medium">{selectedRegion.label}</span> selected.
            </p>
            <button
              type="button"
              onClick={() => onContinue(selectedRegion)}
              className={primaryButton}
            >
              Continue
            </button>
          </>
        ) : activeRegion ? (
          <>
            <p>{activeRegion.label}</p>
            <button
              type="button"
              onClick={() => setSelected(activeRegion.key)}
              className={primaryButton}
            >
              Select {activeRegion.label.toLowerCase()}
            </button>
          </>
        ) : outsideTapped ? (
          <p role="status">
            This part of the body is not covered yet. Choose one of the lighter areas.
          </p>
        ) : (
          <p className="text-ink-muted">
            {regions.length === 1
              ? `Tap or click the ${regions[0].label.toLowerCase()} to choose it.`
              : "Tap or click one of the lighter areas to choose it."}
          </p>
        )}
      </div>
    </div>
  );
}
