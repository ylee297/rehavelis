import type { AnatomyView } from "@/features/body-map/anatomy/male-shapes";

// How the web app draws one body region (D-91). Content (which regions exist,
// pain location keys and labels) always comes from the backend; this only maps
// backend keys to shapes of the artwork. Adding a region = one config file.

/** Artwork shapes are found by muscle id, optionally narrowed to a subregion. */
export interface ShapeMatch {
  muscleId: string;
  subregion?: string;
}

export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PainAreaShapes {
  /** The backend's pain location key. */
  key: string;
  match: ShapeMatch[];
}

export interface RegionConfig {
  key: string;
  /** Shapes that form the region on the whole-body map, both sides and views. */
  map: ShapeMatch[];
  /**
   * The closer view: a crop of the artwork per view and which body side it
   * shows. "both" shows both sides and the shapes on the midline (the neck).
   */
  closerView: {
    crops: Record<AnatomyView, Crop>;
    side: Record<AnatomyView, "left" | "right" | "both">;
  };
  /**
   * Shapes for each pain location in the closer view. PENDING CLINICAL REVIEW:
   * the areas follow the drawing and are a starting point, not a clinical
   * definition. Users choose a location, never a muscle (FR-BM-6).
   */
  painAreas: PainAreaShapes[];
}
