# Neck Interpretation Rules: Extraction Notes

Draft rules that connect test answers to the neck MVP condition (D-35, D-54). **Status: draft.** Nothing here is reviewed or in the database. The engine works as described in the [shoulder rules note](../../shoulder/rules/README.md#how-the-engine-uses-them-d-54-to-d-56).

Page numbers refer to the official Chinese translation of `blanpied-2017-jospt-neck-pain`.

## Condition criteria

| Condition | Criteria |
|---|---|
| neck-pain-mobility-deficits | Supporting answers from 2 different tests (engine minimum) |

## Rules

| # | Test | Answer | Condition | Direction | Basis |
|---|---|---|---|---|---|
| N1 | neck-turn-range | I can't move it fully | neck-pain-mobility-deficits | supports | Reduced neck range of motion (classification figure, p. 35–36) |
| N2 | neck-turn-range | Pain | neck-pain-mobility-deficits | supports | Neck pain at the end of active movement (p. 35–36) |
| N3 | neck-tilt-range | I can't move it fully | neck-pain-mobility-deficits | supports | As N1 |
| N4 | neck-tilt-range | Pain | neck-pain-mobility-deficits | supports | As N2 |
| N5 | neck-bend-range | I can't move it fully | neck-pain-mobility-deficits | supports | As N1 |
| N6 | neck-bend-range | Pain | neck-pain-mobility-deficits | supports | As N2 |

**Deliberately no weakening rule.** No source says that one painless, full movement rules the condition out; the limitation can be in one direction only. If every movement is full and painless, nothing is supported and the result is "inconclusive", which fits: the guideline describes limited movement that brings on the symptoms as a common symptom of this group (p. 35).

"Not sure" and "I can't do this movement" never count for or against (D-42, D-55).

**A broad result.** After the safety questions have removed injury, arm symptoms, and the other red flags, most users with neck pain will report pain or limited movement in two directions. So this result will be common. That matches the guideline, where this is the group for neck pain without injury, nerve pain, or headache; the result text says it is not a diagnosis and names headache as a reason to see a professional.

## Pain locations

There are no neck pain locations yet; they come with the region setup and the body map. **Proposal**, based on the common symptoms in the guideline (central or one-sided neck pain, sometimes spreading to the shoulder area, p. 35):

| Key | Label (draft) |
|---|---|
| neck-back-middle | Back of the neck, middle |
| neck-back-side | Back of the neck, one side |
| neck-base | Where the neck meets the shoulder |

The front of the neck is left out (owner, 2026-12-03). The JOSPT guideline describes central or one-sided neck pain without saying front or back. The exercise trial (`kashfi-2019-neck-exercise-protocol`, Methods, participants) defines neck pain as pain at the back of the neck, from the base of the skull to the first thoracic vertebra, so the exercise evidence fits that area. Leaving the front out is a cautious choice, not a statement from a source. On the whole-body map the front neck muscles still open the neck region, so users looking at the front view can find it. The selected location is a starting point, not a diagnosis (CLAUDE.md), so the condition is linked to **all three** locations.

**Pain from elsewhere:** no link is proposed. The shoulder already links its "top of the shoulder" and "shoulder blade" locations to the neck. Whether neck-base pain could come from the shoulder is not stated in the neck sources read.

## Test order (assessment version, D-55)

With one condition, the engine asks all three tests (maximum 3). Proposed order:

1. neck-turn-range (the movement measured most often in the sources)
2. neck-tilt-range
3. neck-bend-range (last, because looking up may bring on dizziness; the stop instruction covers this)

## Walk-through examples

| Answers | Result |
|---|---|
| Turn limited; tilt pain; bend no pain | Neck pain with limited movement supported |
| Turn pain; tilt no pain; bend not sure | Nothing supported: "inconclusive" (one supporting test only) |
| All no pain | "Inconclusive" |
| Turn limited; tilt "I can't do this movement"; bend pain | Supported (turn and bend) |

## Open questions for the reviewer

1. Should "Pain" count as supporting? Some stretch or discomfort at the end of a neck movement is common without neck problems. The guideline's finding is the user's usual neck pain at the end of the movement, so the test instructions now say "Count only your usual neck pain, not a light stretch" (owner, 2026-12-03). Is that enough?
2. Is counting each direction as a separate test acceptable for D-54 (see the [tests README](../tests/README.md))?
3. Are the three pain locations right, and is leaving out the front of the neck right?
