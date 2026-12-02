import type { RegionConfig } from "./types";

// Shoulder (D-63, D-69). Muscle ids only find drawing shapes; they are never shown.
export const shoulder: RegionConfig = {
  key: "shoulder",
  map: [
    { muscleId: "anterior_deltoid" },
    { muscleId: "lateral_deltoid" },
    { muscleId: "posterior_deltoid" },
  ],
  closerView: {
    crops: {
      front: { x: 135, y: 175, width: 200, height: 230 },
      back: { x: 745, y: 160, width: 200, height: 230 },
    },
    // One shoulder per view: the person's right side in the front view (screen
    // left) and the left side in the back view (screen left). Side does not
    // matter for the assessment (D-38).
    side: { front: "right", back: "left" },
  },
  painAreas: [
    { key: "shoulder-front", match: [{ muscleId: "anterior_deltoid" }] },
    { key: "shoulder-outer", match: [{ muscleId: "lateral_deltoid" }] },
    { key: "shoulder-back", match: [{ muscleId: "posterior_deltoid" }] },
    { key: "shoulder-blade", match: [{ muscleId: "posterior_rotator_cuff" }] },
    { key: "shoulder-top", match: [{ muscleId: "trapezius", subregion: "upper" }] },
  ],
};
