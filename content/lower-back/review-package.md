# Rehavelis Lower Back Assessment: Review Package

For: the physiotherapist reviewing the draft clinical content (T-06).
Version: draft of 2026-12-03 (assessment version 0.2.0). Nothing here has been reviewed by a professional yet. The review takes place before public release (D-89).

## 1. What Rehavelis is

Rehavelis is a web app for self-assessment of muscle and joint pain. The lower back is the third body region after the shoulder and the neck (D-91); they have their own review packages ([shoulder](../shoulder/review-package.md), [neck](../neck/review-package.md)). A user picks where it hurts, answers safety questions, does a few simple movements alone at home, and gets a result with suggested exercises.

- **Scope.** Low back pain from the muscles and joints of the back, such as pain linked to exercise, posture, or work. The app is meant to be light and does not ask deep medical questions (D-88, D-94).
- **Not a diagnosis.** Results are worded as possibilities, and every result says it is not a diagnosis.
- **How results are made.** Every decision comes from reviewed data, not from code:
  1. Safety questions come first. Any "Yes" stops the assessment and advises seeing a professional.
  2. Movement tests follow in a fixed order. Each answer can **support** or **weaken** a condition through rules.
  3. A condition is shown only with supporting answers from **at least two different tests** and no weakening answer. Otherwise the result says "no clear pattern".
  4. Exercises are shown only when the condition is the result.
- **How the content was made.** Claude Code (an AI assistant) compiled it from published guidelines, a review, and trial protocols, written in its own words with references. AI-compiled content is never treated as validated; that is why this review is needed. Several choices for this region were made by Claude Code's recommendation, accepted in advance by the owner; they are marked below.
- **About the sources.** The JOSPT 2012 guideline (Delitto) was read in its PMC author manuscript, which does not show journal page numbers, so sections and tables are cited. Of the JOSPT 2021 revision (George), only the summary of recommendations was read.

## 2. What we ask from you

For each section, please mark every item **approve**, **change** (with the change), or **remove**, and answer the numbered questions. Section 9 collects all questions in one list. Plain notes are fine.

Where a draft text is marked *not sourced*, it was written by Claude Code from common descriptions and needs your particular attention.

## 3. Safety screening

Asked first, one at a time, in this order. Answers: Yes / No / Not sure. Only "Yes" stops the assessment. Before the questions, every user sees: "If you have or have had cancer, check with your doctor before using this assessment." (D-88)

| # | Draft question for users | Based on |
|---|---|---|
| S1 | Did your back pain start with an injury, such as a fall, a blow, or a car accident? | Verhagen 2016 (major trauma, all guidelines but one); Delitto 2012 Table 4 (major trauma, +LR 12.8) |
| S2 | Do you have numbness around your bottom or genitals, new problems controlling your bladder or bowel, or weakness or numbness in both legs? | Verhagen 2016 (cauda equina: saddle numbness and bladder problems, nine guidelines each); Delitto 2012 Table 4 (urine retention, sensitivity 0.90, specificity 0.95) |
| S3 | Does pain, tingling, or numbness spread from your back down your leg, below the knee? | Delitto 2012 (radiating pain category; symptoms below the knee predict a longer course). Not assessed by the app |
| S4 | Do you have a fever, or have you had an infection recently, for example of the skin or urine? | Verhagen 2016 (fever, 12 guidelines; urinary tract infection); Delitto 2012 Table 4 |
| S5 | Have you taken steroid tablets for a long time, or do you take medicines that weaken your immune system? | Verhagen 2016 (steroid use: fracture flag in most guidelines; immunosuppression: infection flag, 10 guidelines); Delitto 2012 Table 4 |
| S6 | Do you have pain and swelling in several joints, or back stiffness that lasts more than an hour in the morning? | Verhagen 2016 (morning stiffness over 1 hour: Netherlands, Norway); Delitto 2012 (ankylosing spondylitis among conditions to screen for) |
| S7 | Have you lost weight recently without trying? | Verhagen 2016 (all guidelines but three); Delitto 2012 Table 4 |
| S8 | Are you under 18? | Verhagen 2016 (guidelines for adults; onset under 20 named by six guidelines) |

Stop screen (draft, the same for every item): "One of your answers needs a professional's attention before any movement test. Please contact a doctor. If your symptoms are severe or getting worse quickly, get urgent care."

**General note from the sources.** Verhagen 2016 found 46 different red flags in 16 guidelines, little agreement, and little accuracy evidence. It warns that up to 80% of people with back pain in primary care have at least one red flag, so acting on single red flags can cause harm through needless tests and worry. The draft keeps to the flags named by most guidelines.

**Left out on purpose:** age over 50 (or 55, 70) as a stop; pain at night or at rest; no improvement after 4 to 6 weeks (used in the result text instead); thoracic pain (another region); abdominal aortic aneurysm (D-88); intravenous drug use (too personal for a light app); osteoporosis, female sex, and structural deformity (fewer guidelines).

Questions:
1. Can users answer each question reliably? Is the wording right?
2. S2 describes a medical emergency in the sources. Is the general stop screen enough?
3. S1 stops on any injury, including a minor strain while lifting. Is that too strict?
4. S3: is "below the knee" the right threshold? Pain in the buttock or thigh is not stopped.
5. S4: intravenous drug use is left out. Acceptable?
6. S5: is "steroid tablets" clear (inhalers and creams are not meant)? Should the neck get this question too?
7. S6: two guidelines use one hour, France 30 minutes. Which threshold?
8. Should "Not sure" stop the assessment like "Yes"?

## 4. Condition

Only one condition is in the first version (Claude Code's recommendation, following the neck). Everything else ends in "no clear pattern" or is stopped by a safety question.

### C1. Low back pain with limited movement

- **Covers:** acute and subacute low back pain with mobility deficits (JOSPT 2012 classification).
- **Facts used:** one-sided low back, buttock, or thigh pain, often after an awkward movement; stiffness; limited low back range of motion; symptoms at the end of the movement; segmental stiffness found by a clinician (Delitto 2012, Table 5). The cause is rarely identified; scan findings are common without pain; no imaging without red flags. Recurrence is common (65% within a year in one cohort). No improvement within 30 days can be treated as a red flag.
- **Text for users:** "Your answers fit low back pain that limits how far you can move your back. This kind of back pain is common, and its exact source is usually not known. It often gets better with movement and exercise, and staying active helps. Back pain can come back, so keep exercising once it feels better. If it does not improve within about a month, see a health professional. This is not a diagnosis."

**Other JOSPT 2012 categories, not assessed:**
- Radiating pain: safety question S3.
- Referred leg pain (centralization judged with repeated movements) and movement coordination impairments (needs an examiner): "no clear pattern", or C1 when the movement findings fit.
- Cognitive or affective tendencies, and generalized pain: not assessed (D-88).

Questions:
9. Is this one condition the right scope?
10. The category is defined for pain up to 3 months, but the app does not ask how long the pain has lasted. Is the same result acceptable for long-lasting back pain?
11. Is the text for users correct and safe? Is "about a month" right?

## 5. Movement tests

Done alone by the user, standing, in this order. Answer options: No pain / Pain / I can't move it fully / I can't do this movement / Not sure. Each test says: "Stop if the pain becomes strong, or if pain, tingling, or numbness spreads down your leg" and "Count only your usual back pain, not a light stretch." There are no drawings yet.

**The step-by-step instructions are not sourced.**

| # | Test | Draft instructions (short) | Evidence |
|---|---|---|---|
| T1 | Back bend forward range | Bend forward, hands sliding down the front of the legs | Limited lumbar range and symptoms at the end of the movement (Delitto 2012, Table 5); inclinometer forward bending correlates well with X-rays (r = 0.95) |
| T2 | Back side bend range | Bend to each side, hand sliding down the leg; compare sides | Same findings; side bending not singled out by the source |
| T3 | Back bend backward range | Lean backward, hands on the hips, looking forward | Same findings; backward bending measures are less reliable (r = 0.85; between examiners r = 0.42) |

- The other findings (segmental mobility, pain on pressing a segment) need a clinician and are poorly reliable even then (kappa -0.2 to 0.26).
- Splitting the three directions into three tests is our proposal, so that the two-test rule (D-54) can be met. Judging range by eye, alone, is not validated.

Questions:
12. Is it safe for users to do these movements alone after the safety questions, including with acute pain?
13. Are the instructions and the stop wording correct?
14. Is counting each direction as a separate test acceptable?
15. T1 and T3 have no other side to compare with. How should users judge "stops short"?

## 6. Interpretation rules

| # | Test, answer | Effect |
|---|---|---|
| L1, L2 | Back bend forward range: I can't move it fully / Pain | supports C1 |
| L3, L4 | Back bend backward range: I can't move it fully / Pain | supports C1 |
| L5, L6 | Back side bend range: I can't move it fully / Pain | supports C1 |

- No weakening rule on purpose: no source says that one full, painless movement rules the condition out.
- "Not sure" and "I can't do this movement" never count for or against.
- **A broad result.** Most users with back pain who pass the safety questions will report pain or limited movement in two directions. Users from other categories (referred leg pain, movement coordination impairments) will sometimes get this result too.

Examples:

| Answers | Result |
|---|---|
| T1 limited; T2 pain; T3 no pain | C1 |
| T1 pain; T2 no pain; T3 not sure | No clear pattern |
| All no pain | No clear pattern |

**Pain locations.** Two locations, both linked to C1, so the location never changes the result: "Low back" (the two back muscle shapes beside the spine on the body drawing) and "Buttock". The draft had "middle" and "one side" for the low back; the drawing's gap between the two back muscle shapes is too narrow to tap, so they were joined. The thigh is not a location.

Questions:
16. Should "Pain" count as supporting? Is the "usual back pain" instruction enough?
17. Is two supporting tests the right threshold?
18. Are the two pain locations right? Should the thigh be one?

## 7. Exercises

Shown with the C1 result. The 2021 JOSPT revision recommends exercise for chronic low back pain (grade A: trunk strengthening and endurance, specific trunk muscle activation, aerobic and general exercise; grade B: trunk mobility and movement control) and for acute low back pain (grade C), and active treatments such as stretching and strength training over education alone (grade A). The 2012 version recommends exercise for spinal mobility and an active lifestyle for this category.

| # | Exercise | Dose (trial start) | Source |
|---|---|---|---|
| E1 | Knees-to-chest stretch lying on the back | 3 sets, 30-second hold, twice a week | Magalhães 2013, Table 1 (back extensor stretch lying on the back), CC BY 2.0 |
| E2 | Gently tightening the deep abdominal muscles lying on the back | 2 sets of 10, twice a week | Magalhães 2013, Table 1 (transversus abdominis lying on the back) |
| E3 | Bridge | 3 sets of 10, three times a week | Feng 2025, Table 2, weeks 1 to 4 (dynamic hip bridge), CC BY-NC 4.0, facts only |

- One exercise each for stretching or mobility, deep trunk muscle activation, and strengthening. Short set only (D-92), first-phase doses.
- Magalhães 2013: adults 18 to 65 with chronic non-specific low back pain, nerve root compromise excluded; supervised twice a week for six weeks. Feng 2025: adults 18 to 65 with pain for 12 weeks or more, leg pain allowed; home program three times a week. Both are protocols; their results were not read.
- The source tables give positions and doses only. The step-by-step instructions are *not sourced*, and the bridge description is ours because Feng 2025 may be used for facts only.
- Pain advice for users (draft, *not sourced*): "Move only within a comfortable range. Stop an exercise that makes your usual back pain clearly worse." Neither protocol gives a pain rule.
- **Left out:** repeated movements in the direction that eases symptoms (grade A in 2012), because choosing the direction needs a clinician's judgement of centralization.

Questions:
19. Both trials included chronic pain only. Are these exercises suitable for acute pain too?
20. Please correct the instructions. How long should the deep abdominal hold be?
21. Is the pain advice right for users without supervision?
22. Is twice a week (from a supervised trial) a sensible frequency for a home program?

**Public pages.** The site also has a public page on low back pain and one on the condition, written from the same notes. Each part and its source are listed in [pages.md](pages.md).

## 8. Not in this version

- Contraindication checks before tests or exercises (D-76).
- Heart and organ red flags (D-88) and a separate emergency screen (D-94).
- The other JOSPT 2012 categories.
- Drawings and videos for the tests and exercises (T-34).
- The body of the JOSPT 2021 revision and the IFOMPT spinal red flag framework (Finucane 2020) were not read.

## 9. All questions

Safety: 1 to 8. Condition: 9 to 11. Tests: 12 to 15. Rules: 16 to 18. Exercises: 19 to 22.

23. Is there anything that could put a user at risk that we have not asked about?
24. Are the public pages ([pages.md](pages.md)) accurate and easy to read? Is "about 8 in 10 people" a fair rounding of the 80% lifetime prevalence? Is "get medical help" enough on the public page for cauda equina signs?

## 10. Sources

- Verhagen AP, Downie A, Popal N, Maher C, Koes BW. Red flags presented in current low back pain guidelines: a review. Eur Spine J 2016;25:2788-2802. doi:10.1007/s00586-016-4684-0. CC BY 4.0.
- Delitto A, George SZ, Van Dillen L, et al. Low Back Pain: Clinical Practice Guidelines Linked to the ICF from the Orthopaedic Section of the APTA. JOSPT 2012;42(4):A1-A57. PMID 22466247, PMC4893951.
- George SZ, Fritz JM, Silfies SP, et al. Interventions for the Management of Acute and Chronic Low Back Pain: Revision 2021. JOSPT 2021;51(11):CPG1-CPG60. doi:10.2519/jospt.2021.0304.
- Magalhães MO, França FJR, Burke TN, et al. Efficacy of graded activity versus supervised exercises in patients with chronic non-specific low back pain: protocol of a randomised controlled trial. BMC Musculoskelet Disord 2013;14:36. doi:10.1186/1471-2474-14-36. CC BY 2.0.
- Feng Y, Jia C, Liu H, et al. Effect of Telemedicine-Supported Structured Exercise Program in Patients with Chronic Low Back Pain: Study Protocol for a Randomized Controlled Trial. J Pain Res 2025;18:2809-2822. doi:10.2147/JPR.S518072. CC BY-NC 4.0.

Full details of every item are in the extraction notes (`content/lower-back/`) and the source register (`docs/clinical-sources.md`).
