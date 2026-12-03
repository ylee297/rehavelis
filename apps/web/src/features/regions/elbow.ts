import type { RegionConfig } from "./types";

// Elbow (D-91). The drawing has no elbow joint shape, so the forearm muscle
// shapes nearest the elbow stand for the outside (extensors, back view) and the
// inside (flexors, front view) of the elbow. Muscle ids are never shown.
export const elbow: RegionConfig = {
  key: "elbow",
  map: [{ muscleId: "forearm_extensors" }, { muscleId: "forearm_flexors" }],
  closerView: {
    crops: {
      front: { x: 45, y: 390, width: 150, height: 172 },
      back: { x: 672, y: 390, width: 150, height: 172 },
    },
    // One arm per view, as for the shoulder and knee.
    side: { front: "right", back: "left" },
  },
  painAreas: [
    { key: "elbow-outer", match: [{ muscleId: "forearm_extensors" }] },
    { key: "elbow-inner", match: [{ muscleId: "forearm_flexors" }] },
  ],
};
