// Body artwork (D-63, D-65, D-69).
// Geometry comes from Open-Muscle-Map (MIT, see THIRD_PARTY_NOTICES.md).
// This file only applies the app's style: dark ground, flat gray muscles, and
// white outlines. The artwork is never clickable; hit areas are a separate
// layer drawn by the body map and the pain location picker.
// Users select body regions, never individual muscles (FR-BM-6).

import { anatomyShapes, type AnatomyShape, type AnatomyView } from "./anatomy/shapes";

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
  /**
   * When given, only the body outline and these shapes are drawn. Parts of the
   * body without assessment content then show as a plain outline, so muscle
   * detail appears only where the app has data.
   */
  only?: Set<AnatomyShape>;
}

export function AnatomyArtwork({ views, strokeWidth = 1.5, selectable, only }: ArtworkProps) {
  const shapes = anatomyShapes.filter(
    (s) => views.includes(s.view) && (s.kind === "silhouette" || !only || only.has(s)),
  );

  return (
    <g aria-hidden="true" pointerEvents="none">
      {shapes.map((shape, i) => (
        <ShapePath
          key={i}
          shape={shape}
          strokeWidth={strokeWidth}
          className={
            shape.kind === "silhouette"
              ? "fill-stage stroke-on-stage"
              : selectable?.has(shape)
                ? "fill-figure-fill-selectable stroke-on-stage"
                : "fill-figure-fill stroke-on-stage"
          }
        />
      ))}
    </g>
  );
}
