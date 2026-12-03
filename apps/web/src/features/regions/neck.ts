import type { RegionConfig } from "./types";

// Neck (D-91). The back of the neck uses the app's own shapes (anatomy/app-shapes.ts);
// where the neck meets the shoulder uses the upper trapezius, which the shoulder
// region also offers as "top of the shoulder" in its own closer view.
// Muscle ids only find drawing shapes; they are never shown.
export const neck: RegionConfig = {
  key: "neck",
  map: [
    { muscleId: "neck_back" },
    { muscleId: "trapezius", subregion: "upper" },
    { muscleId: "sternocleidomastoid" },
  ],
  closerView: {
    crops: {
      front: { x: 243, y: 140, width: 150, height: 172 },
      back: { x: 857, y: 115, width: 150, height: 172 },
    },
    // Both sides: neck pain can be in the middle or on either side.
    side: { front: "both", back: "both" },
  },
  painAreas: [
    { key: "neck-back-middle", match: [{ muscleId: "neck_back", subregion: "middle" }] },
    { key: "neck-back-side", match: [{ muscleId: "neck_back", subregion: "side" }] },
    { key: "neck-base", match: [{ muscleId: "trapezius", subregion: "upper" }] },
  ],
};
