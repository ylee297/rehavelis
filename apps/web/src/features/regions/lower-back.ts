import type { RegionConfig } from "./types";

// Lower back (D-91). The low back uses the two back muscle shapes beside the
// spine; the buttock uses the large buttock muscle shapes. On the whole-body map
// only the back muscle shapes open this region, so the buttock stays free for a
// later hip region. Muscle ids only find drawing shapes; they are never shown.
export const lowerBack: RegionConfig = {
  key: "lower-back",
  map: [{ muscleId: "erector_spinae" }],
  closerView: {
    crops: {
      front: { x: 212, y: 405, width: 213, height: 245 },
      back: { x: 825, y: 405, width: 213, height: 245 },
    },
    // Both sides: low back pain can be on either side or across the back.
    side: { front: "both", back: "both" },
  },
  painAreas: [
    { key: "lower-back", match: [{ muscleId: "erector_spinae" }] },
    { key: "lower-back-buttock", match: [{ muscleId: "gluteus_maximus" }] },
  ],
};
