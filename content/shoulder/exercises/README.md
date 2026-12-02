# Shoulder Rehabilitation Exercises: Extraction Notes

What the accepted guidelines say about exercise for the two MVP conditions (D-39). **Status: draft.** Nothing here is reviewed or in the database.

**Specific exercises** come from trial protocols that describe their home programs (CC BY), listed below. The guidelines only recommend kinds of exercise.

## Rotator cuff related shoulder pain

| Point (in our words) | Source | Where |
|---|---|---|
| An active exercise program is the first treatment to reduce pain and disability. It may include motor control exercises and resistance (strengthening) exercises with various loads. Strong evidence. | desmeules-2025-jospt-rotator-cuff | p. 237, summary of recommendations, no. 25 (grade A) |
| Education on the condition, pain management, activity changes, and self-management should come with it. | desmeules-2025-jospt-rotator-cuff | p. 237, summary of recommendations, no. 24 (grade C) |
| Exercise programs in trials include neck and upper back exercises, shoulder blade exercises, motor control, strengthening (lifting and lowering phases), light or heavy resistance, whole-body and aerobic exercise. | desmeules-2025-jospt-rotator-cuff | p. 258, exercise overview |
| Supervised exercise is not more effective than home exercise for pain. This supports a home program in the app. | desmeules-2025-jospt-rotator-cuff | p. 259, supervised versus unsupervised exercise |
| Heavy loads are not shown to be better than light loads. | desmeules-2025-jospt-rotator-cuff | p. 261, dosage |
| If there is no improvement within about 12 weeks, see a specialist. | desmeules-2025-jospt-rotator-cuff | p. 236, nos. 9 and 10; pandey-2025-bess-subacromial, p. 716S |

## Stiff, painful shoulder

The guidance below is written for frozen shoulder. For shoulder osteoarthritis (same result group), the BESS pathway lists physical therapy among treatments suitable for primary care, but says most people with established osteoarthritis respond poorly to non-surgical treatment and that evidence for non-surgical treatments is poor; failure should lead to referral (thomas-2016-bess-glenohumeral-oa, p. 204 and p. 211). It gives no specific exercises. The gentle exercises below are therefore offered for the whole group, with the advice to see a professional.

| Point (in our words) | Source | Where |
|---|---|---|
| Stretching exercises should be taught; how hard to stretch depends on how irritable the shoulder is. Moderate evidence. | kelley-2013-jospt-adhesive-capsulitis | p. A3, summary of recommendations |
| Education on the natural course, activity changes that keep movement pain-free, and matching stretching to irritability. Moderate evidence. | kelley-2013-jospt-adhesive-capsulitis | p. A2, summary of recommendations |
| **Irritability levels.** High: pain 7/10 or more, constant night or rest pain, pain before the end of the movement; only pain-free movement exercises (assisted or passive). Moderate: pain 4-6/10, night pain on and off; gentle to moderate stretching. Low: pain 3/10 or less, no night pain; stretching held longer. | kelley-2013-jospt-adhesive-capsulitis | p. A11, figure (irritability and intervention strategies) |
| A home exercise program is one of the treatments suitable for primary care. | rangan-2015-bess-frozen-shoulder | p. 302, primary care |

## What this means for the app

1. **Rotator cuff related pain:** a home program of motor control and strengthening exercises with light to moderate load, plus short education. This matches the evidence well.
2. **Stiff, painful shoulder:** the right exercise depends on irritability. The assessment does not ask about it yet. Options:
   - add two short questions after this result (pain level, night or rest pain) to pick gentle or stronger stretching, or
   - show only the gentlest, pain-free movement exercises and recommend a professional for more.
   CLAUDE.md allows extra questions only when clinically necessary; the reviewer decides.
   **Owner's draft choice (2026-12-01): gentle, pain-free movement exercises only, with a recommendation to see a professional for more.** No extra questions. The reviewer confirms.
3. **Both:** stop or reduce an exercise that clearly increases pain afterwards (kelley-2013-jospt-adhesive-capsulitis: stretching "without producing posttreatment ... pain", p. A11). The exact advice for users needs review.

## Draft exercises

| Key | For | Source |
|---|---|---|
| [rc-isometric-side-press](rc-isometric-side-press.md) | Rotator cuff related pain (gentle start) | littlewood-2012-self-protocol |
| [rc-supported-outward-rotation](rc-supported-outward-rotation.md) | Rotator cuff related pain (weeks 1-5) | clausen-2018-sexsi-protocol |
| ~~[rc-standing-elevation](rc-standing-elevation.md)~~ | Excluded (D-92): SExSI phase 2 | clausen-2018-sexsi-protocol |
| ~~[rc-unsupported-outward-rotation](rc-unsupported-outward-rotation.md)~~ | Excluded (D-92): SExSI phase 3 | clausen-2018-sexsi-protocol |

**Short set only (owner, 2026-12-02, D-92):** each result shows one to three exercises a user can do alone, with a video and a written dose. No multi-week programs. The SExSI program is cumulative over 16 weeks (phase 1: one exercise; phases 2 and 3 each add one, with lower repetitions), so only its phase 1 exercise is used, with the phase 1 dose.
| [sps-pendulum](sps-pendulum.md) | Stiff, painful shoulder | brealey-2017-uk-frost-protocol (named only; description not sourced) |
| [sps-finger-walk](sps-finger-walk.md) | Stiff, painful shoulder | sheu-2026-frozen-shoulder-app (figure; description not sourced) |

**What the trials found (abstracts):**
- **SExSI:** adding this home program to usual exercise-based care gave no clinically relevant extra benefit at 4 months or 1 year; both groups improved (clausen-2021-sexsi-results, clausen-2025-sexsi-1-year). A secondary analysis found extra benefit for people with less pain catastrophising (clausen-2023-sexsi-catastrophising).
- **SELF:** a self-managed single exercise did about as well as usual physiotherapy, with no significant difference; the trial was small (littlewood-2016-self-results).
- **Meaning for the app:** there is no evidence that these specific programs beat other exercise care, but exercise itself is the recommended first treatment (desmeules-2025-jospt-rotator-cuff, no. 25, grade A), and home exercise does as well as supervised exercise (p. 259). The programs are used as clear, well-described examples of that kind of exercise, not as superior programs. The reviewer confirms.

## Sources for specific exercises

Options, in order of preference:

1. **Open-access trial protocols (CC BY)** that describe their home exercise programs in detail. These could be reused with attribution, including the descriptions. Chosen by the owner (2026-12-01); used above.
2. **StatPearls** chapters on rotator cuff tendinopathy and adhesive capsulitis (free to read, facts only).
3. **The reviewer** proposes exercises, recorded with the reviewer as the source.

Images and videos are produced by us in every case (T-34).

## Open questions for the reviewer

1. Is a home program of motor control and light strengthening right for rotator cuff related pain in the app?
2. For the stiff shoulder group: extra irritability questions, or gentle exercises only?
3. Should shoulder osteoarthritis get different exercise advice from frozen shoulder within the same result?
