// Decorative artwork for one body figure (D-63, D-65).
// Drawn for this project in the style direction of D-65: flat gray muscle
// regions with white outlines on a dark ground. The owner's reference image is
// for style only and is not copied. Real illustrations may replace this (T-34).
//
// This layer is never clickable. Hit areas are drawn separately (body-map.tsx).
// Users select body regions, never individual muscles (FR-BM-6).
//
// Each figure is 300 x 680 units, centered on x = 150. Most parts are drawn for
// one side only and mirrored, so both sides match exactly.

export type FigureView = "front" | "back";

type PartKind = "muscle" | "selectable" | "skin" | "line";

interface Part {
  d: string;
  kind: PartKind;
  mirror?: boolean;
}

const MIRROR = "matrix(-1 0 0 1 300 0)";

// Shoulder (deltoid) outline, shared by the artwork and the hit areas.
export const SHOULDER_FRONT =
  "M 94 138 C 76 140 63 154 60 174 C 58 192 62 206 70 216 C 80 204 90 188 98 174 C 104 162 106 150 104 140 C 101 138 97 138 94 138 Z";
export const SHOULDER_BACK =
  "M 96 136 C 77 138 63 152 60 172 C 58 190 62 206 70 216 C 80 206 92 192 100 178 C 106 166 108 152 106 140 C 103 137 99 136 96 136 Z";

const HEAD: Part[] = [
  {
    kind: "skin",
    d: "M 150 22 C 126 22 116 40 117 62 C 118 84 126 100 138 110 C 143 114 147 116 150 116 C 153 116 157 114 162 110 C 174 100 182 84 183 62 C 184 40 174 22 150 22 Z",
  },
  {
    kind: "line",
    mirror: true,
    d: "M 118 58 C 112 57 110 70 113 78 C 115 83 118 84 120 81",
  },
  { kind: "line", mirror: true, d: "M 137 108 L 135 134" },
];

const ARMS: Part[] = [
  // Upper arm
  {
    kind: "muscle",
    mirror: true,
    d: "M 70 220 C 63 240 59 262 61 282 C 65 290 75 292 84 286 C 90 266 94 246 97 226 C 94 214 84 212 76 214 C 73 215 71 217 70 220 Z",
  },
  // Forearm
  {
    kind: "muscle",
    mirror: true,
    d: "M 61 283 C 51 310 44 336 40 362 C 42 370 50 372 56 368 C 66 344 76 318 85 288 C 77 291 68 290 61 283 Z",
  },
  // Hand
  {
    kind: "skin",
    mirror: true,
    d: "M 40 363 C 34 376 30 392 31 404 C 33 414 42 414 45 406 C 47 396 51 386 56 369 C 51 372 45 370 40 363 Z",
  },
];

const FRONT_PARTS: Part[] = [
  ...HEAD,
  // Trapezius (visible above the collarbone)
  {
    kind: "muscle",
    mirror: true,
    d: "M 136 118 C 124 127 108 133 94 138 L 130 139 C 133 132 135 125 136 118 Z",
  },
  { kind: "selectable", mirror: true, d: SHOULDER_FRONT },
  // Chest
  {
    kind: "muscle",
    mirror: true,
    d: "M 104 141 C 120 137 138 139 150 143 L 150 196 C 138 205 120 207 106 200 C 96 192 94 178 98 168 C 100 158 102 149 104 141 Z",
  },
  // Side of the torso
  {
    kind: "muscle",
    mirror: true,
    d: "M 104 206 C 112 211 121 213 128 213 C 124 250 124 290 129 320 C 119 325 109 328 100 328 C 98 290 99 246 104 206 Z",
  },
  // Abdomen
  {
    kind: "muscle",
    mirror: true,
    d: "M 130 211 L 150 213 L 150 332 C 141 328 133 314 129 294 C 127 266 127 236 130 211 Z",
  },
  { kind: "line", mirror: true, d: "M 132 242 C 138 240 144 241 150 243" },
  { kind: "line", mirror: true, d: "M 131 270 C 137 268 144 269 150 271" },
  { kind: "line", mirror: true, d: "M 131 298 C 137 296 144 297 150 299" },
  ...ARMS,
  // Thigh
  {
    kind: "muscle",
    mirror: true,
    d: "M 100 336 C 95 380 97 430 105 470 C 111 480 124 482 132 476 C 140 440 146 400 148 362 C 141 348 124 340 100 336 Z",
  },
  // Knee
  {
    kind: "line",
    mirror: true,
    d: "M 107 480 C 104 490 108 500 118 503 C 126 503 132 497 133 487",
  },
  { kind: "line", mirror: true, d: "M 105 470 C 103 484 104 494 108 504" },
  { kind: "line", mirror: true, d: "M 132 476 C 135 486 135 496 134 506" },
  // Shin
  {
    kind: "muscle",
    mirror: true,
    d: "M 108 504 C 103 542 105 580 111 610 C 117 616 126 616 130 610 C 134 580 136 542 134 506 C 126 502 116 502 108 504 Z",
  },
  // Foot
  {
    kind: "skin",
    mirror: true,
    d: "M 111 614 C 107 630 103 644 107 652 C 115 660 133 658 139 650 C 137 640 134 627 131 614 C 124 616 117 616 111 614 Z",
  },
];

const BACK_PARTS: Part[] = [
  ...HEAD,
  // Trapezius (upper back)
  {
    kind: "muscle",
    mirror: true,
    d: "M 150 124 C 138 126 120 132 106 140 C 118 150 134 168 150 214 Z",
  },
  { kind: "selectable", mirror: true, d: SHOULDER_BACK },
  // Latissimus (side of the back)
  {
    kind: "muscle",
    mirror: true,
    d: "M 104 150 C 118 160 136 182 146 222 C 144 258 139 292 133 326 C 121 326 109 322 102 316 C 98 262 98 204 104 150 Z",
  },
  // Lower back
  {
    kind: "muscle",
    mirror: true,
    d: "M 148 226 L 150 228 L 150 330 L 133 330 C 132 314 134 304 136 296 C 142 276 146 252 148 226 Z",
  },
  ...ARMS,
  // Gluteal region
  {
    kind: "muscle",
    mirror: true,
    d: "M 150 334 C 132 330 112 332 104 350 C 99 372 105 392 121 397 C 135 400 147 394 150 386 Z",
  },
  // Back of the thigh
  {
    kind: "muscle",
    mirror: true,
    d: "M 104 400 C 100 432 103 470 111 490 C 123 496 136 492 142 482 C 146 452 148 422 148 402 C 134 404 118 404 104 400 Z",
  },
  // Back of the knee
  {
    kind: "line",
    mirror: true,
    d: "M 111 494 C 112 500 116 504 122 505",
  },
  { kind: "line", mirror: true, d: "M 111 490 C 108 496 107 502 108 508" },
  { kind: "line", mirror: true, d: "M 142 482 C 136 490 134 498 134 507" },
  // Calf
  {
    kind: "muscle",
    mirror: true,
    d: "M 108 508 C 101 532 103 562 113 582 C 123 587 134 583 138 568 C 140 542 139 522 134 507 C 126 504 116 505 108 508 Z",
  },
  // Lower leg and heel
  {
    kind: "line",
    mirror: true,
    d: "M 115 586 C 113 604 113 622 115 636",
  },
  {
    kind: "line",
    mirror: true,
    d: "M 133 584 C 132 604 131 622 132 638",
  },
  {
    kind: "skin",
    mirror: true,
    d: "M 112 638 C 105 646 106 656 118 659 C 130 660 139 654 136 640 C 128 641 120 641 112 638 Z",
  },
];

const KIND_CLASS: Record<PartKind, string> = {
  muscle: "fill-[var(--figure-fill)]",
  selectable: "fill-[var(--figure-fill-selectable)]",
  skin: "fill-[var(--ground)]",
  line: "fill-none",
};

interface FigureProps {
  view: FigureView;
  /** Horizontal offset of this figure inside the shared SVG. */
  x: number;
  /** Outline width in figure units. Thinner when the figure is shown zoomed in. */
  strokeWidth?: number;
}

export function FigureArtwork({ view, x, strokeWidth = 2.25 }: FigureProps) {
  const parts = view === "front" ? FRONT_PARTS : BACK_PARTS;

  return (
    <g
      aria-hidden="true"
      transform={`translate(${x} 0)`}
      className="stroke-[var(--figure-line)]"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {parts.map((part, i) => (
        <g key={i} className={KIND_CLASS[part.kind]}>
          <path d={part.d} />
          {part.mirror && <path d={part.d} transform={MIRROR} />}
        </g>
      ))}
    </g>
  );
}

export const FIGURE_WIDTH = 300;
export const FIGURE_HEIGHT = 680;
export const MIRROR_TRANSFORM = MIRROR;
