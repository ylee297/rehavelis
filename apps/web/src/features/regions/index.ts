import { anatomyShapes, type AnatomyShape, type AnatomyView } from "@/features/body-map/anatomy/shapes";
import { ankleFoot } from "./ankle-foot";
import { elbow } from "./elbow";
import { hip } from "./hip";
import { knee } from "./knee";
import { lowerBack } from "./lower-back";
import { neck } from "./neck";
import { shoulder } from "./shoulder";
import type { RegionConfig, ShapeMatch } from "./types";
import { wristHand } from "./wrist-hand";

export type { RegionConfig } from "./types";

// Regions the web app can draw (D-87, D-91). A region appears only when the
// backend offers it and it is listed here.
const CONFIGS: RegionConfig[] = [neck, shoulder, elbow, wristHand, lowerBack, hip, knee, ankleFoot];

export function regionConfig(key: string): RegionConfig | undefined {
  return CONFIGS.find((config) => config.key === key);
}

function matches(shape: AnatomyShape, match: ShapeMatch[]) {
  return match.some(
    (m) =>
      m.muscleId === shape.muscleId && (m.subregion === undefined || m.subregion === shape.subregion),
  );
}

/** Map shapes of every region the web app can draw, offered or not (landing page artwork). */
export function allMapShapes(): AnatomyShape[] {
  return anatomyShapes.filter((shape) => CONFIGS.some((config) => matches(shape, config.map)));
}

/** Shapes of a region on the whole-body map. */
export function mapShapes(key: string): AnatomyShape[] {
  const config = regionConfig(key);
  return config ? anatomyShapes.filter((shape) => matches(shape, config.map)) : [];
}

/** Shapes of one pain area in one view of the region's closer view. */
export function painAreaShapes(config: RegionConfig, areaKey: string, view: AnatomyView) {
  const area = config.painAreas.find((a) => a.key === areaKey);
  if (!area) return [];
  return anatomyShapes.filter(
    (shape) =>
      shape.view === view &&
      (config.closerView.side[view] === "both" || shape.side === config.closerView.side[view]) &&
      matches(shape, area.match),
  );
}
