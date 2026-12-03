import type { RegionConfig } from "./types";

// Ankle and foot (D-91). The heel is drawn by the app (anatomy/app-shapes.ts);
// the back of the ankle uses the Achilles tendon shape. Muscle ids are never shown.
export const ankleFoot: RegionConfig = {
  key: "ankle-foot",
  map: [{ muscleId: "heel" }, { muscleId: "achilles_tendon" }],
  closerView: {
    crops: {
      front: { x: 170, y: 1000, width: 150, height: 172 },
      back: { x: 790, y: 1000, width: 150, height: 172 },
    },
    // One foot per view, as for the shoulder.
    side: { front: "right", back: "left" },
  },
  painAreas: [
    { key: "foot-heel", match: [{ muscleId: "heel" }] },
    { key: "ankle-back", match: [{ muscleId: "achilles_tendon" }] },
  ],
};
