// Body artwork (D-63, D-65, D-69).
// Geometry comes from Open-Muscle-Map (MIT, see THIRD_PARTY_NOTICES.md).
// This file only applies the app's style: dark ground, flat gray muscles, and
// white outlines. The artwork is never clickable; hit areas are a separate
// layer drawn by the body map and the pain location picker.
// Users select body regions, never individual muscles (FR-BM-6).

import { maleShapes, type AnatomyShape, type AnatomyView } from "./anatomy/male-shapes";

export type FigureView = AnatomyView;

interface ShapePathProps {
  shape: AnatomyShape;
  className?: string;
  strokeWidth?: number;
  pointerEvents?: React.SVGAttributes<SVGPathElement>["pointerEvents"];
}

// One shape in canvas coordinates. Strokes keep a constant screen width.
export function ShapePath({ shape, className, strokeWidth = 1.5, pointerEvents }: ShapePathProps) {
  return (
    <g transform={shape.transform}>
      <path
        d={shape.d}
        transform={shape.pathTransform ?? undefined}
        vectorEffect="non-scaling-stroke"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        pointerEvents={pointerEvents}
        className={className}
      />
    </g>
  );
}

interface ArtworkProps {
  views: FigureView[];
  /** Outline width in screen pixels. */
  strokeWidth?: number;
  /** Shapes drawn in the lighter "can be chosen" fill. */
  selectable?: Set<AnatomyShape>;
}

export function AnatomyArtwork({ views, strokeWidth = 1.5, selectable }: ArtworkProps) {
  const shapes = maleShapes.filter((s) => views.includes(s.view));

  return (
    <g aria-hidden="true" pointerEvents="none">
      {shapes.map((shape, i) => (
        <ShapePath
          key={i}
          shape={shape}
          strokeWidth={strokeWidth}
          className={
            shape.kind === "silhouette"
              ? "fill-[var(--ground)] stroke-[var(--figure-line)]"
              : selectable?.has(shape)
                ? "fill-[var(--figure-fill-selectable)] stroke-[var(--figure-line)]"
                : "fill-[var(--figure-fill)] stroke-[var(--figure-line)]"
          }
        />
      ))}
    </g>
  );
}
