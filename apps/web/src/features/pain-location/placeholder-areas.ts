// PLACEHOLDER pain areas for the closer shoulder view.
//
// These are NOT clinical definitions. How the shoulder is divided into pain
// areas is clinical content (DF-01, Deferred) and must be defined with
// professional review. Neutral names and keys are used on purpose so nothing
// here reads as a clinical division. Real keys will come from the backend
// Anatomy domain (D-63).
//
// Shapes use the same 300 x 680 figure coordinates as figure.tsx.

import type { FigureView } from "@/features/body-map/figure";

export interface PainArea {
  key: string;
  label: string;
  view: FigureView;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export const placeholderShoulderAreas: PainArea[] = [
  { key: "placeholder-front-1", label: "Front area 1", view: "front", cx: 90, cy: 140, rx: 16, ry: 10 },
  { key: "placeholder-front-2", label: "Front area 2", view: "front", cx: 80, cy: 174, rx: 15, ry: 18 },
  { key: "placeholder-front-3", label: "Front area 3", view: "front", cx: 117, cy: 164, rx: 12, ry: 15 },
  { key: "placeholder-back-1", label: "Back area 1", view: "back", cx: 82, cy: 170, rx: 17, ry: 20 },
  { key: "placeholder-back-2", label: "Back area 2", view: "back", cx: 120, cy: 168, rx: 13, ry: 18 },
];
