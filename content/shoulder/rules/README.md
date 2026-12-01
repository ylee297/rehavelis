# Shoulder Interpretation Rules: Extraction Notes

Draft rules that connect test answers to the two MVP conditions (D-35, D-54). **Status: draft.** Nothing here is reviewed or in the database. The rules are small, so they are kept in this one file instead of one file per rule.

## How the engine uses them (D-54 to D-56)

- A rule says: "this answer on this test **supports** or **weakens** this condition".
- A condition becomes **supported** only with supporting answers from at least two different tests, and no weakening answer.
- A **weakened** condition is dropped, and tests that only matter for it are skipped.
- Supporting and weakening answers together make the condition **undetermined** (conservative).
- Two supported conditions give the result "several possible conditions"; none gives "inconclusive", or "pain from elsewhere" when the pain location has such a link.

## Condition criteria

| Condition | Criteria |
|---|---|
| rotator-cuff-related-pain | Supporting answers from 2 different tests (engine minimum) |
| stiff-painful-shoulder | Supporting answers from 2 different tests (engine minimum) |

## Rules

| # | Test | Answer | Condition | Direction | Basis |
|---|---|---|---|---|---|
| R1 | painful-arc | Pain | rotator-cuff-related-pain | supports | Painful arc confirms rotator cuff tendinopathy (desmeules-2025-jospt-rotator-cuff, p. 236, no. 5, grade B) |
| R2 | resisted-outward-turn | Pain | rotator-cuff-related-pain | supports | Part of the 3-of-5 test combination (desmeules-2025-jospt-rotator-cuff, p. 244) |
| R3 | outward-turn-range | I can't move it fully | stiff-painful-shoulder | supports | Large loss of outward turning is the typical sign (rangan-2015-bess-frozen-shoulder, pp. 300 and 302; kelley-2013-jospt-adhesive-capsulitis, p. A9) |
| R4 | overhead-lift-range | I can't move it fully | stiff-painful-shoulder | supports | Loss in at least two directions (kelley-2013-jospt-adhesive-capsulitis, p. A9) |
| R5 | hand-behind-back-range | I can't move it fully | stiff-painful-shoulder | supports | Reaching behind the back becomes difficult (kelley-2013-jospt-adhesive-capsulitis, p. A9) |
| R6 | outward-turn-range | No pain | stiff-painful-shoulder | weakens | **Inferred**, see below |
| R7 | outward-turn-range | Pain | stiff-painful-shoulder | weakens | **Inferred**, see below |

**R6 and R7 are inferred, not stated by a source.** The sources define the stiff shoulder group by a loss of outward turning. If the user turns the arm as far as on the other side (with or without pain), the defining sign is missing. No source says this in so many words, so these two rules need the reviewer's explicit approval. The owner chose to keep them in the draft (2026-12-01); without them more tests are asked, which is not unsafe.

**Deliberately no rule:**
- *Painful arc without pain does not weaken rotator cuff related pain.* The guideline says the painful arc is good for confirming, not for ruling out (desmeules-2025-jospt-rotator-cuff, pp. 244-245).
- *Limited movement does not weaken rotator cuff related pain.* No source says so. If a user has both painful tests and limited movement, both conditions can be supported, and the result shows both possibilities. This is the cautious outcome, because special tests also hurt in a frozen shoulder (kelley-2013-jospt-adhesive-capsulitis, p. A9).
- "Not sure" and "I can't do this movement" never count for or against (D-42, D-55).

## Pain locations

The selected location is a starting point, not a diagnosis (CLAUDE.md). The sources do not tie either condition to one part of the shoulder; the BESS pathway describes rotator cuff related pain as pain around the upper arm (pandey-2025-bess-subacromial, p. 715S).

**Proposal:** link both conditions to all five shoulder locations, so the location never rules a condition out.

**Pain from elsewhere (neck):** the NHS pathway lists neck problems to rule out: pain set off by moving the neck, spreading below the elbow, with or without tingling (nel-icb-2025-shoulder-pathway, differential diagnoses). The BESS pathway also excludes neck problems from subacromial pain (pandey-2025-bess-subacromial, p. 713S). **Proposal:** add a "may come from the neck" link to the "top of the shoulder, toward the neck" and "shoulder blade" locations. Which locations is an inference and needs review; the owner accepted the proposal for the draft (2026-12-01). A neck question could later make this more precise.

## Test order (assessment version, D-55)

Proposed order, so the most telling test comes first:

1. outward-turn-range (if the range is normal, the stiff shoulder group is dropped and its other tests are skipped)
2. painful-arc
3. resisted-outward-turn
4. overhead-lift-range
5. hand-behind-back-range

## Walk-through examples

| Answers | Result |
|---|---|
| Outward turn normal and painless; painful arc pain; resisted turn pain | Rotator cuff related pain supported |
| Outward turn limited; overhead lift limited; painful arc no pain; resisted turn no pain | Stiff, painful shoulder supported (tests 4 and 5 are still asked; 2 supports needed) |
| Outward turn limited; painful arc pain; resisted turn pain; overhead lift limited | Both supported: "several possible conditions" |
| Outward turn normal; painful arc pain; resisted turn no pain | Nothing supported: "inconclusive" (or "pain from elsewhere" for the neck-linked locations) |

## Open questions for the reviewer

1. Approve or reject the inferred rules R6 and R7.
2. Is "both possible" acceptable when both conditions are supported, or should limited movement weaken rotator cuff related pain?
3. Which pain locations should carry the neck link?
