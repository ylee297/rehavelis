import { mapShapes } from "@/features/regions";
import type { AnatomyShape } from "./anatomy/male-shapes";

// Body regions on the whole-body map (D-63).
// The backend says which regions can be assessed now (GET /api/v1/regions).
// The frontend only knows how to draw them: a region appears on the map when
// the backend offers it and a region config has shapes for it (features/regions).

export type BodyRegionKey = string;

export interface BodyRegion {
  key: BodyRegionKey;
  label: string;
}

export function shapesFor(key: BodyRegionKey): AnatomyShape[] {
  return mapShapes(key);
}

/** The offered regions that the map can draw, in the backend's order. */
export function drawableRegions(offered: { key: string; name: string }[]): BodyRegion[] {
  return offered.filter((r) => shapesFor(r.key).length > 0).map((r) => ({ key: r.key, label: r.name }));
}
