// Body regions shown on the whole-body map.
//
// PLACEHOLDER: region keys must match the pain location / region keys of the
// backend Anatomy domain (D-63). They will come from the API once it exists.
// The frontend only sends the selected key; the backend decides what it means.
export type BodyRegionKey = "shoulder";

export interface BodyRegion {
  key: BodyRegionKey;
  label: string;
}

// Only the shoulder can be assessed in the MVP (FR-BM-4).
export const selectableRegions: BodyRegion[] = [
  { key: "shoulder", label: "Shoulder" },
];
