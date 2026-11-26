"use client";

import { FigureArtwork, type FigureView } from "@/features/body-map/figure";
import { usePreviewSelect } from "@/shared/ui/use-preview-select";
import { placeholderShoulderAreas, type PainArea } from "./placeholder-areas";

// Closer shoulder view (FR-BM-5, D-28): the same artwork, cropped around the
// shoulder, front and back side by side. The user picks exactly one pain area
// (D-36). The picker only reports the area key; it makes no clinical decision.

// Crop of the 300 x 680 figure around the shoulder.
const CROP = { x: 30, y: 95, width: 150, height: 185 };

interface Props {
  onBack: () => void;
  onContinue: (area: PainArea) => void;
}

export function PainLocationPicker({ onBack, onContinue }: Props) {
  const { active, selected, setSelected, handlersFor } = usePreviewSelect<string>();
  const activeArea = placeholderShoulderAreas.find((a) => a.key === active);
  const selectedArea = placeholderShoulderAreas.find((a) => a.key === selected);

  function areaClass(key: string) {
    if (selected === key) return "fill-[var(--accent)] stroke-[var(--figure-line)]";
    if (active === key) return "fill-[var(--accent)]/75 stroke-[var(--accent)]";
    return "fill-[var(--ground)]/35 stroke-[var(--figure-line)] [stroke-dasharray:3_3]";
  }

  function renderView(view: FigureView, title: string) {
    const areas = placeholderShoulderAreas.filter((a) => a.view === view);
    return (
      <figure className="flex flex-col items-center gap-2">
        <svg
          viewBox={`${CROP.x} ${CROP.y} ${CROP.width} ${CROP.height}`}
          role="group"
          aria-label={`Shoulder, ${title.toLowerCase()} view`}
          className="w-full max-w-[280px] select-none"
        >
          <FigureArtwork view={view} x={0} strokeWidth={1.25} />
          {areas.map((area, i) => (
            <g
              key={area.key}
              role="button"
              tabIndex={0}
              aria-label={area.label}
              aria-pressed={selected === area.key}
              className="cursor-pointer outline-none [&:focus-visible_ellipse]:stroke-[var(--accent)]"
              {...handlersFor(area.key)}
            >
              <ellipse
                cx={area.cx}
                cy={area.cy}
                rx={area.rx}
                ry={area.ry}
                pointerEvents="all"
                strokeWidth={1.25}
                className={areaClass(area.key)}
              />
              {/* Transparent ring enlarges the tap target (FR-BM-5). */}
              <ellipse
                cx={area.cx}
                cy={area.cy}
                rx={area.rx}
                ry={area.ry}
                pointerEvents="stroke"
                strokeWidth={8}
                className="fill-none stroke-transparent"
              />
              <text
                x={area.cx}
                y={area.cy + 3.5}
                textAnchor="middle"
                pointerEvents="none"
                className="fill-[var(--text)] text-[10px] font-medium"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
        <figcaption className="text-sm text-[var(--muted)]">{title}</figcaption>
      </figure>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid w-full max-w-[600px] grid-cols-2 gap-4">
        {renderView("front", "Front")}
        {renderView("back", "Back")}
      </div>

      <p className="max-w-md text-center text-sm text-[var(--muted)]">
        These areas are placeholders for testing the flow. The real shoulder areas will be
        defined with clinical review.
      </p>

      <div className="flex min-h-[88px] w-full max-w-md flex-col items-center gap-3 text-center">
        {selectedArea ? (
          <>
            <p>
              <span className="font-medium">{selectedArea.label}</span> selected.
            </p>
            <button
              type="button"
              onClick={() => onContinue(selectedArea)}
              className="rounded-md bg-[var(--accent)] px-5 py-2 font-medium text-[var(--ground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Continue
            </button>
          </>
        ) : activeArea ? (
          <>
            <p>{activeArea.label}</p>
            <button
              type="button"
              onClick={() => setSelected(activeArea.key)}
              className="rounded-md bg-[var(--accent)] px-5 py-2 font-medium text-[var(--ground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Select this area
            </button>
          </>
        ) : (
          <p className="text-[var(--muted)]">Tap or click the area where it hurts most.</p>
        )}
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--text)]"
        >
          Back to the body map
        </button>
      </div>
    </div>
  );
}
