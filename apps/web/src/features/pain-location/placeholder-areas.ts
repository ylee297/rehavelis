// Shoulder pain areas for the closer view, drawn from the artwork itself (D-69).
//
// PENDING CLINICAL REVIEW: which areas to offer, and their names, are clinical
// content (DF-01). This list follows the artwork's shapes around the shoulder
// and uses plain location names. It is a starting point for review, not a
// clinical definition. Real keys will come from the backend Anatomy domain (D-63).
//
// Users choose a location, never a muscle (FR-BM-6). A location is a starting
// point, not an injured structure (FR-PL-1). Muscle ids below are only used to
// find the matching drawing shapes and are never shown to users.

import type { AnatomyShape } from "@/features/body-map/anatomy/male-shapes";
import type { FigureView } from "@/features/body-map/figure";

export interface PainArea {
  key: string;
  label: string;
  /** Artwork shapes that form this area, per view. */
  match: { muscleId: string; subregion?: string }[];
}

export const shoulderPainAreas: PainArea[] = [
  {
    key: "shoulder-front",
    label: "Front of the shoulder",
    match: [{ muscleId: "anterior_deltoid" }],
  },
  {
    key: "shoulder-outer",
    label: "Outer shoulder",
    match: [{ muscleId: "lateral_deltoid" }],
  },
  {
    key: "shoulder-back",
    label: "Back of the shoulder",
    match: [{ muscleId: "posterior_deltoid" }],
  },
  {
    key: "shoulder-blade",
    label: "Shoulder blade",
    match: [{ muscleId: "posterior_rotator_cuff" }],
  },
  {
    key: "shoulder-top",
    label: "Top of the shoulder, toward the neck",
    match: [{ muscleId: "trapezius", subregion: "upper" }],
  },
];

// The closer view shows one shoulder per view: the person's right side in the
// front view (screen left) and the left side in the back view (screen left).
// Side does not matter for the assessment (D-38).
export const ZOOM_SIDE: Record<FigureView, "left" | "right"> = { front: "right", back: "left" };

export function shapeMatchesArea(shape: AnatomyShape, area: PainArea, view: FigureView) {
  if (shape.view !== view || shape.side !== ZOOM_SIDE[view]) return false;
  return area.match.some(
    (m) =>
      m.muscleId === shape.muscleId && (m.subregion === undefined || m.subregion === shape.subregion),
  );
}
