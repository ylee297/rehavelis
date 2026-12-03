import type { RegionConfig } from "./types";

// Knee (D-91). Pain locations use the drawing's kneecap, kneecap tendon, and
// back-of-knee shapes. Muscle ids only find drawing shapes; they are never shown.
export const knee: RegionConfig = {
  key: "knee",
  map: [
    { muscleId: "patella_region" },
    { muscleId: "patellar_tendon_region" },
    { muscleId: "popliteal_region" },
  ],
  closerView: {
    crops: {
      front: { x: 175, y: 770, width: 150, height: 172 },
      back: { x: 785, y: 760, width: 150, height: 172 },
    },
    // One knee per view, as for the shoulder: the person's right knee in the front
    // view and the left knee in the back view (both on the screen's left).
    side: { front: "right", back: "left" },
  },
  painAreas: [
    { key: "knee-front", match: [{ muscleId: "patella_region" }] },
    { key: "knee-below-kneecap", match: [{ muscleId: "patellar_tendon_region" }] },
    { key: "knee-back", match: [{ muscleId: "popliteal_region" }] },
  ],
};
