import type { RegionConfig } from "./types";

// Wrist and hand (D-91). The drawing has no hand shapes, so the app draws the
// thumb side of the wrist and the rest of the hand (anatomy/app-shapes.ts,
// front view). Muscle ids are never shown.
export const wristHand: RegionConfig = {
  key: "wrist-hand",
  map: [{ muscleId: "wrist_hand" }],
  closerView: {
    crops: {
      front: { x: 30, y: 540, width: 150, height: 172 },
      back: { x: 670, y: 540, width: 150, height: 172 },
    },
    // One hand per view, as for the shoulder; the shapes are in the front view.
    side: { front: "right", back: "left" },
  },
  painAreas: [
    { key: "wrist-thumb-side", match: [{ muscleId: "wrist_hand", subregion: "thumb_side" }] },
    { key: "wrist-hand-other", match: [{ muscleId: "wrist_hand", subregion: "palm" }] },
  ],
};
