# Lower Back Interpretation Rules: Extraction Notes

Draft rules that connect test answers to the lower back MVP condition (D-35, D-54). **Status: draft.** Nothing here is reviewed or in the database. The engine works as described in the [shoulder rules note](../../shoulder/rules/README.md#how-the-engine-uses-them-d-54-to-d-56). The rules follow the neck ([neck rules](../../neck/rules/README.md)); choice by Claude Code's recommendation, accepted in advance by the owner (2026-12-03).

Source: `delitto-2012-jospt-low-back-pain` (sections and tables).

## Condition criteria

| Condition | Criteria |
|---|---|
| low-back-pain-mobility-deficits | Supporting answers from 2 different tests (engine minimum) |

## Rules

| # | Test | Answer | Condition | Direction | Basis |
|---|---|---|---|---|---|
| L1 | back-bend-forward-range | I can't move it fully | low-back-pain-mobility-deficits | supports | Limited low back range of motion (Table 5) |
| L2 | back-bend-forward-range | Pain | low-back-pain-mobility-deficits | supports | Symptoms at the end of the movement (Table 5, subacute) |
| L3 | back-bend-backward-range | I can't move it fully | low-back-pain-mobility-deficits | supports | As L1 |
| L4 | back-bend-backward-range | Pain | low-back-pain-mobility-deficits | supports | As L2 |
| L5 | back-side-bend-range | I can't move it fully | low-back-pain-mobility-deficits | supports | As L1 |
| L6 | back-side-bend-range | Pain | low-back-pain-mobility-deficits | supports | As L2 |

**Deliberately no weakening rule,** as for the neck: no source says that one full, painless movement rules the condition out. If every movement is full and painless, the result is "no clear pattern".

"Not sure" and "I can't do this movement" never count for or against (D-42, D-55).

**A broad result.** As for the neck, most users with back pain who pass the safety questions will report pain or limited movement in two directions, so this result will be common. Other JOSPT categories (referred leg pain, movement coordination impairments) also show limited or painful movement, so some of those users will get this result too. The result text says it is not a diagnosis and advises a professional if there is no improvement within about a month.

## Pain locations

**Proposal**, from the symptoms in the guideline (one-sided low back, buttock, or thigh pain), fitted to the body drawing:

| Key | Label (draft) | Drawing |
|---|---|---|
| lower-back | Low back | The two back muscle shapes beside the spine |
| lower-back-buttock | Buttock | The large buttock muscle shapes |

The first draft had "Low back, middle" and "Low back, one side". The drawing has only a very narrow gap between the two back muscle shapes, too small to tap, so the two were joined into one location (2026-12-03). The location never changes the result, so nothing else changes.

The condition is linked to **both** locations, so the location never changes the result (as for the neck). The thigh is left out as a location; leg pain below the knee is a safety question. Whether buttock pain could come from the hip is not stated in the sources read, so no "pain from elsewhere" link is proposed.

## Test order (assessment version, D-55)

With one condition, the engine asks all three tests. Proposed order: forward bend, side bend, backward bend (last, because its range measure is the least reliable).

## Walk-through examples

| Answers | Result |
|---|---|
| Forward limited; side pain; backward no pain | Low back pain with limited movement supported |
| Forward pain; side no pain; backward not sure | Nothing supported: "inconclusive" |
| All no pain | "Inconclusive" |

## Open questions for the reviewer

1. Should "Pain" count as supporting? The test instructions say to count only the usual back pain, not a light stretch.
2. Is counting each direction as a separate test acceptable?
3. Are the two pain locations right? Should the thigh be a location?
