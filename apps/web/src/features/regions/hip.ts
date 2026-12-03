import type { RegionConfig } from "./types";

// Hip (D-91). The outside of the hip uses the tensor fasciae latae shape (front)
// and the gluteus medius shape (back); the groin uses the iliopsoas shape. The
// gluteus maximus stays with the lower back's "Buttock". Muscle ids are never shown.
export const hip: RegionConfig = {
  key: "hip",
  map: [
    { muscleId: "tensor_fasciae_latae" },
    { muscleId: "gluteus_medius" },
    { muscleId: "iliopsoas" },
  ],
  closerView: {
    crops: {
      front: { x: 175, y: 470, width: 150, height: 172 },
      back: { x: 790, y: 460, width: 150, height: 172 },
    },
    // One hip per view, as for the shoulder.
    side: { front: "right", back: "left" },
  },
  painAreas: [
    {
      key: "hip-outer",
      match: [{ muscleId: "tensor_fasciae_latae" }, { muscleId: "gluteus_medius" }],
    },
    { key: "hip-groin", match: [{ muscleId: "iliopsoas" }] },
  ],
};
