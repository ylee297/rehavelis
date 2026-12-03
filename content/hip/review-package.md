# Rehavelis Hip Assessment: Review Package

For: the physiotherapist reviewing the draft clinical content (T-06). Draft of 2026-12-03 (assessment version 0.1.0). Not reviewed. See the [shoulder review package](../shoulder/review-package.md) for how the app works. All hip choices were made by Claude Code's recommendation, accepted in advance by the owner.

## Safety screening (stop on "Yes")

| # | Draft question | Based on |
|---|---|---|
| S1 | Did your hip pain start with an injury, such as a fall or a blow? | Wilson 2014 (fractures first in older adults; radiography for suspected fracture or dislocation) |
| S2 | Did the pain come on suddenly without an injury and make it hard to put weight on the leg, or do you have a fever? | Wilson 2014 (acute atraumatic anterior pain with impaired weight bearing: septic arthritis; fever) |
| S3 | Does your pain spread from your back, or spread down the leg below the knee with tingling or numbness? | Wilson 2014 (radicular lumbar pain hard to separate); Mellor 2016 (lumbar signs excluded) |
| S4 | Are you under 18? | Wilson 2014 (childhood hip conditions); Mellor 2016 (ages 35 to 70) |

Wilson 2014 has no general red flag list. A first draft with more items came from a search excerpt of another article and was corrected (see the safety README).

Questions: 1. Is any red flag missing (for example weight loss, cancer, joint replacement)? 2. Can users answer these reliably?

## Condition: pain on the outside of the hip (greater trochanteric pain syndrome, gluteal tendinopathy)

Facts (Mellor 2016; Wilson 2014): pain and tenderness at the greater trochanter, usually from the gluteal tendons; 10% to 25% of people; more in women aged 40 to 60; insidious onset; disturbed sleep on the affected side; walking and stairs painful; tendon compression in hip adduction thought to contribute.

Text for users: "Your answers fit pain on the outside of the hip, which usually comes from the tendons of the buttock muscles where they attach to the bony point of the hip. It is common, especially in women over 40. Strengthening the hip muscles and avoiding positions that press on the tendons, such as crossing your legs or lying on that side, usually help. This is not a diagnosis."

Questions: 3. Right single condition? 4. Is the position advice right?

## Tests (done alone; instructions not sourced)

| # | Test | Evidence |
|---|---|---|
| T1 | Pressing on the bony point on the outside of the hip | No pain on palpation helps rule it out (sensitivity 80%, Grimaldi 2017 abstract); inclusion test (Mellor 2016) |
| T2 | Standing on the painful leg for up to 30 seconds | Pain within 30 s: specificity 100%, positive likelihood ratio about 12 (Grimaldi 2017 abstract) |
| T3 | Pushing the knee outward into a wall without moving | Static muscle tests among inclusion tests (Mellor 2016); self version is ours |

Questions: 5. Are these safe and fair alone? 6. Is light finger support acceptable in T2?

## Rules

T1, T2, T3 pain support; T1 no pain weakens (sourced). Two different supporting tests needed. Locations: outside of the hip (linked) and groin (not linked; hip joint pain not assessed, so tests are skipped and the result is "no clear pattern").

Questions: 7. Approve the weakening rule? 8. Is the location handling right?

## Exercises (LEAP trial, Mellor 2016, CC BY 4.0, Table 3; descriptions not sourced in detail)

| # | Exercise | Dose (trial) |
|---|---|---|
| E1 | Pushing the legs outward against a belt without moving (static abduction) | 10 reps, 5 to 10 s hold, 1 to 2 sets, twice a day (week 1); the app shows 2 sets, 10 s |
| E2 | Bridge | 10 reps, 1 set, daily (week 2) |
| E3 | Double-leg squat | 10 reps, 1 set, daily (week 2) |

Pain advice (trial rules): exercises should not increase the lateral hip pain; strengthening may reach about 5 out of 10 if it settles and is not worse that night or the next morning.

Questions: 9. Is the set right? 10. The week 1 static abduction position is not given in the table; is lying on the back with a belt right?

## General

11. Anything that could put a user at risk? 12. Are the public pages ([pages.md](pages.md)) accurate?

## Sources

- Mellor R, Grimaldi A, Wajswelner H, et al. The LEAP trial protocol. BMC Musculoskelet Disord 2016;17:196. doi:10.1186/s12891-016-1043-6. CC BY 4.0.
- Grimaldi A, Mellor R, Nicolson P, et al. Utility of clinical tests to diagnose MRI-confirmed gluteal tendinopathy. Br J Sports Med 2017;51(6):519-524 (abstract only).
- Wilson JJ, Furukawa M. Evaluation of the Patient with Hip Pain. Am Fam Physician 2014;89(1):27-34.
