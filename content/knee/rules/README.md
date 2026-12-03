# Knee Interpretation Rules: Extraction Notes

Draft rules that connect test answers to the knee MVP condition (D-35, D-54). **Status: draft.** Nothing here is reviewed or in the database. The engine works as described in the [shoulder rules note](../../shoulder/rules/README.md#how-the-engine-uses-them-d-54-to-d-56). Chosen 2026-12-03 by Claude Code's recommendation, accepted in advance by the owner.

## Condition criteria

| Condition | Criteria |
|---|---|
| patellofemoral-pain | Supporting answers from 2 different tests (engine minimum), and no weakening answer |

## Rules

| # | Test | Answer | Condition | Direction | Basis |
|---|---|---|---|---|---|
| K1 | knee-squat | Pain | patellofemoral-pain | supports | Squatting is among the most accurate tests (marra-2020-afp-pfp-guideline-summary, Diagnosis) |
| K2 | knee-squat | No pain | patellofemoral-pain | weakens | "Lack of pain with squatting makes PFP unlikely" (same, Key points and Diagnosis) |
| K3 | knee-step-down | Pain | patellofemoral-pain | supports | Stair climbing is among the most accurate tests (same) |
| K4 | knee-kneel | Pain | patellofemoral-pain | supports | Kneeling is one of the trial's inclusion activities (hong-2023-bmc-pfp-home-exercise); weaker basis |

- **K2 is sourced**, unlike the inferred weakening rules of the shoulder. A painless squat drops the condition, the other tests are skipped, and the result is "no clear pattern".
- **No rule for "I can't move it fully" on the squat.** Stopping early may be due to pain or to other knee problems; the sources do not say.
- "Not sure" and "I can't do this movement" never count for or against (D-42, D-55).

## Pain locations

Patellofemoral pain is defined as pain behind or around the kneecap, at the front of the knee (marra-2020-afp-pfp-guideline-summary). Unlike the neck and lower back, the location here does matter, because the source defines the condition by it. Proposal:

| Key | Label (draft) | Linked to patellofemoral pain | Drawing |
|---|---|---|---|
| knee-front | Front of the knee, around the kneecap | Yes | Kneecap shape |
| knee-below-kneecap | Just below the kneecap | No | Kneecap tendon shape |
| knee-back | Back of the knee | No | Back-of-knee shape |

Pain only just below the kneecap points to patellar tendinopathy, and pain at the back of the knee is not patellofemoral pain; both are other conditions the source names or implies. For these locations no condition is a candidate, so the engine asks only the safety questions and ends with "no clear pattern", which advises seeing a professional. This is not a diagnosis from the location; it only means the app's one knee condition does not fit.

## Test order (assessment version, D-55)

1. knee-squat (a painless squat ends the tests)
2. knee-step-down
3. knee-kneel

## Walk-through examples

| Answers | Result |
|---|---|
| Squat pain; step down pain; kneel no pain | Patellofemoral pain supported |
| Squat no pain | "No clear pattern" (other tests skipped) |
| Squat pain; step down no pain; kneel not sure | "No clear pattern" |
| Location "back of the knee" | Safety questions only, then "no clear pattern" |

## Open questions for the reviewer

1. Approve K2 (painless squat weakens)?
2. Is it right that pain below the kneecap or at the back of the knee skips the tests?
3. Is kneeling a sound third test, or should it be dropped?
