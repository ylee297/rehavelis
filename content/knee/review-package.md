# Rehavelis Knee Assessment: Review Package

For: the physiotherapist reviewing the draft clinical content (T-06).
Version: draft of 2026-12-03 (assessment version 0.1.0). Nothing here has been reviewed by a professional yet. The review takes place before public release (D-89).

## 1. What Rehavelis is

Rehavelis is a web app for self-assessment of muscle and joint pain (see the [shoulder review package](../shoulder/review-package.md) for the full description). The knee is the fourth region (D-91). A user picks where it hurts, answers safety questions, does a few simple movements alone, and gets a result with suggested exercises. Every result says it is not a diagnosis. A condition needs supporting answers from at least two different tests and no weakening answer.

The knee content was compiled by Claude Code, and its choices (condition, tests, rules, exercises) were made by Claude Code's recommendation, accepted in advance by the owner. **The main guideline (JOSPT 2019, Willy et al.) could not be downloaded;** its content comes from a two-page summary in American Family Physician (Marra 2020), which gives no grades. Please check key points against the guideline.

## 2. What we ask from you

For each item: **approve**, **change** (with the change), or **remove**, and answer the numbered questions. Items marked *not sourced* need particular attention.

## 3. Safety screening

Yes / No / Not sure; "Yes" stops. The cancer notice is shown first (D-88). Stop screen: "One of your answers needs a professional's attention before any movement test. Please contact a doctor. If your symptoms are severe or getting worse quickly, get urgent care."

| # | Draft question | Based on |
|---|---|---|
| S1 | Did your knee pain start with an injury, such as a fall, a blow, or a twist? | Bunt 2018 (urgent referral after injury with severe pain, immediate swelling, instability, or inability to bear weight; Ottawa knee rule, grade A) |
| S2 | Is your knee hot, red, and swollen, or do you have a fever? | Bunt 2018 (possible joint infection; gout) |
| S3 | Does your knee get stuck so that you cannot straighten it? | Bunt 2018 (locked knee: meniscal tear) |
| S4 | Do you also have pain and swelling in several other joints? | Bunt 2018 (inflammatory causes) |
| S5 | Are you under 18? | Bunt 2018 (adolescent causes: hip problems, growth plate problems, tumour) |

No knee-specific review of red flags across guidelines was found, so these rest on one clinical review. Left out: weight loss and steroid use (spinal sources only), night pain (adolescents, already stopped), signs of a blood clot (not in the sources read), knee giving way without an injury.

Questions:
1. Is any red flag missing for a self-assessment of knee pain?
2. Can users answer each question reliably?
3. Is the single stop text enough for a possible joint infection?
4. Should "Not sure" stop the assessment?

## 4. Condition

### C1. Pain at the front of the knee (patellofemoral pain)

- **Facts used:** pain behind or around the kneecap with the bent knee under load (squatting, stairs, prolonged sitting); these activities are the most accurate tests; no pain with squatting makes it unlikely; common, especially in adolescents and active people; recurs in up to 90%; exercise for the back of the hip and front of the thigh helps for at least five years (Marra 2020; Bunt 2018).
- **Text for users:** "Your answers fit pain at the front of the knee around the kneecap, which often comes on with squatting, stairs, or sitting for a long time. This is common, especially in active people. Exercises for the hip and thigh muscles are the main treatment and usually help. It can come back, so keep exercising once it feels better. This is not a diagnosis."
- **Not assessed:** knee osteoarthritis, injuries, patellar tendinopathy, inflammatory disease, problems in children.

Questions:
5. Is patellofemoral pain the right single condition? Should knee osteoarthritis be added later?
6. Is the text for users correct? Should it mention osteoarthritis for older users?

## 5. Movement tests

Done alone, in this order. Each says: "Stop if the pain becomes strong, or if your knee gives way" and "Count only pain at the front of the knee, around the kneecap." Instructions *not sourced*.

| # | Test | Draft instructions (short) | Evidence |
|---|---|---|---|
| T1 | Squat | Squat as far as comfortable, holding on if needed | Most accurate test; no pain makes it unlikely (Marra 2020) |
| T2 | Step down | Step down from the bottom stair, bending the painful knee | Stair climbing is among the most accurate tests (Marra 2020) |
| T3 | Kneeling | Kneel on a soft surface, holding on | Inclusion activity in the exercise trial only (Hong 2023) |

Questions:
7. Are these safe to do alone?
8. Is kneeling a sound third test?

## 6. Interpretation rules

| # | Test, answer | Effect |
|---|---|---|
| K1 | Squat: Pain | supports C1 |
| K2 | Squat: No pain | weakens C1 (sourced: no pain with squatting makes it unlikely) |
| K3 | Step down: Pain | supports C1 |
| K4 | Kneeling: Pain | supports C1 |

**Pain locations.** Front of the knee (linked to C1), just below the kneecap, and back of the knee (not linked). Patellofemoral pain is defined by pain around the kneecap, so for the other two locations the app asks only the safety questions and ends with "no clear pattern", advising a professional.

Examples: squat pain and step down pain → C1; squat no pain → "no clear pattern" (other tests skipped); back of the knee → "no clear pattern" after the safety questions.

Questions:
9. Approve K2?
10. Is it right that the other two locations skip the tests?

## 7. Exercises

From the home program of Hong 2023 (CC BY 4.0; adults 18 to 40; three sessions a week for six weeks; reduced pain and improved function compared with education alone). The guideline summary recommends exercise for the back of the hip and the front of the thigh, with higher volumes working best.

| # | Exercise | Dose (trial) |
|---|---|---|
| E1 | Bridge with deep abdominal tightening | 3 sets of 60 seconds, three times a week |
| E2 | Side-lying leg lift (the trial used weights; the app starts without) | 3 sets of 15, three times a week |
| E3 | Single-leg squat against a wall, to a shallow squat (the trial: 0 to 60 degrees) | 3 sets of 60 seconds, three times a week |

Pain advice: "Some pain during the exercise is fine. If it goes above about 2 out of 10, do fewer repetitions or a shorter time." (From the trial's rule: reduce when pain is above 20 on a 100 mm scale.) Instructions are *not sourced* in detail.

Questions:
11. Is the set right without equipment?
12. Is "60 seconds" a hold or repetitions for 60 seconds?
13. Should the dose follow the guideline's higher volumes?

## 8. All questions

Safety 1 to 4; condition 5 to 6; tests 7 to 8; rules 9 to 10; exercises 11 to 13.

14. Anything that could put a user at risk that we have not asked about?
15. Are the public pages ([pages.md](pages.md)) accurate and easy to read?

## 9. Sources

- Bunt CW, Jonas CE, Chang JG. Knee Pain in Adults and Adolescents: The Initial Evaluation. Am Fam Physician 2018;98(9):576-585.
- Marra J. Patellofemoral Pain: Guidelines from the American Physical Therapy Association. Am Fam Physician 2020;102(7):442-443 (summary of Willy RW et al., JOSPT 2019;49(9):CPG1-CPG95).
- Hong QM, Wang HN, Liu XH, Zhou WQ, Zhang X, Luo XB. Home-based exercise program and health education in patients with patellofemoral pain: a randomized controlled trial. BMC Musculoskelet Disord 2023;24:896. doi:10.1186/s12891-023-07027-z. CC BY 4.0.
- Storari L, et al. Standardized Definition of Red Flags in Musculoskeletal Care. Medicina 2025;61(6):1002. CC BY 4.0 (corroborating only).

Details are in `content/knee/` and `docs/clinical-sources.md`.
