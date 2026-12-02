# Rehavelis Shoulder Assessment: Review Package

For: the physiotherapist reviewing the draft clinical content (T-06).
Version: draft of 2026-12-01. Nothing here has been reviewed by a professional yet. The review takes place before public release (D-89).

## 1. What Rehavelis is

Rehavelis is a web app for self-assessment of shoulder pain. A user picks where it hurts, answers safety questions, does a few simple movement tests alone at home, and gets a result with suggested exercises.

- **Scope.** Muscle and tendon problems that come from exercise, posture, and work, plus the stiff, painful shoulder. It does not try to give deep medical information (D-88).
- **Not a diagnosis.** Results are worded as possibilities, and every result says it is not a diagnosis.
- **How results are made.** Every decision comes from reviewed data, not from code:
  1. Safety questions come first. Any "Yes" stops the assessment and advises seeing a professional.
  2. Movement tests follow in a fixed order. Each answer can **support** or **weaken** a condition through rules.
  3. A condition is shown only with supporting answers from **at least two different tests** and no weakening answer. If both conditions qualify, the result says "more than one possibility". If none does, the result says "no clear pattern" (or "the pain may come from the neck" for some pain locations).
  4. Exercises are shown only when exactly one condition is the result.
- **How the content was made.** Claude Code (an AI assistant) compiled it from published guidelines and trials, written in its own words with page references. AI-compiled content is never treated as validated; that is why this review is needed.

## 2. What we ask from you

For each section, please mark every item **approve**, **change** (with the change), or **remove**, and answer the numbered questions. Section 9 collects all questions in one list. Plain notes are fine.

Where a draft text is marked *not sourced*, it was written by Claude Code from common descriptions and needs your particular attention.

## 3. Safety screening

Asked first, one at a time. Answers: Yes / No / Not sure. In the draft, only "Yes" stops the assessment.

| # | Draft question for users | Based on |
|---|---|---|
| S1 | Did your shoulder pain start with an injury, such as a fall, a blow, or an accident? | BESS 2025 (injury likely to cause fracture or dislocation); NHS NEL 2025 |
| ~~S2~~ | Removed (2026-12-02): S1 already stops for any injury, so S2 only reached users without one. Was: "After an injury, did you suddenly become unable to lift or use your arm with your usual strength?" | NHS NEL 2025 (acute loss of power after trauma); BESS 2019 (acute cuff tear after trauma: urgent referral) |
| S3 | Has your shoulder come out of its joint, or does it feel like it is out of place now? | BESS 2025; NHS NEL 2025 (traumatic or non-traumatic dislocation); BESS 2015 (unreduced dislocation: same day) |
| S4 | Is the skin over your shoulder red, or do you have a fever or chills, or feel generally unwell? | BESS 2025 (infection: immediate referral); NHS NEL 2025; JOSPT 2025 (fever or chills); BESS 2015 (same day) |
| S5 | Have you noticed a new lump, swelling, or change in shape around your shoulder or upper arm? | BESS 2025; NHS NEL 2025; JOSPT 2025 (suspicious deformity) |
| ~~S6~~ | Removed (2026-12-02): replaced by a notice on the safety questions, without a stop: "If you have or have had cancer, check with your doctor before using this assessment." Was: "Have you ever been diagnosed with cancer?" | BESS 2025 (suspected malignancy); NHS NEL 2025 (past history, with a question mark); JOSPT 2025 (history of cancer) |
| S7 | Do you also have pain or swelling in several other joints? | BESS 2025 (inflammation or multiple joints: rheumatology) |
| S8 | Are you under 18? | BESS 2025 (child or adolescent: trauma and orthopaedics) |

Stop screen (draft): "One of your answers needs a professional's attention before any movement test. Please contact a doctor. If your symptoms are severe or getting worse quickly, get urgent care."

**Left out on purpose (D-88):** signs of heart or internal organ problems. JOSPT 2025 lists them as red flags; the owner chose not to ask deeper medical questions.

Questions:
1. Can users answer each question reliably? Is the wording right?
2. The sources name different urgencies (same day, urgent, routine specialist). Is one stop screen enough, or does it need different advice per question?
3. Should "Not sure" stop the assessment like "Yes"?
4. S6 was replaced by a notice that does not stop the assessment. Is that acceptable, or must a cancer history stop it?
5. S7 and S8 lead to routine specialist care in the sources. Should they stop the assessment, or show a notice?
6. Is it acceptable to leave out heart and organ signs, for example with a short general notice instead?

## 4. Conditions

Only two conditions are in the first version. Everything else ends in "no clear pattern" with advice to see a professional.

### C1. Rotator cuff related shoulder pain

- **Covers:** rotator cuff tendinopathy, subacromial pain, bursitis (as grouped by JOSPT 2025).
- **Facts used:** more than half of shoulder conditions; pain in the middle of the arc when lifting the arm, worse with activities at or above shoulder level; usually improves with exercise; specialist if no improvement within about 12 weeks (JOSPT 2025 pp. 235-236; BESS 2025 pp. 713-716S).
- **Text for users:** "Your answers fit a common kind of shoulder pain that comes from the tendons around the shoulder. It often gets better with the right exercises. If it does not improve within about 12 weeks, see a professional. This is not a diagnosis."

### C2. Stiff, painful shoulder

- **Covers:** frozen shoulder and glenohumeral osteoarthritis, grouped because they look the same without an X-ray (BESS 2015 pp. 300 and 302; BESS 2016 p. 204).
- **Facts used:** frozen shoulder mostly in the 40s to 60s, gradual onset, night pain, painful and limited active and passive movement in lifting and turning for at least one month, typical large loss of outward turning with the arm at the side (BESS 2015 p. 299; JOSPT 2013 pp. A2, A9).
- **Text for users:** "Your shoulder seems to be both painful and stiff. This can happen with a frozen shoulder or with wear of the joint. A professional can tell them apart, usually with an X-ray. This is not a diagnosis."

**Not included:** atraumatic instability (needs examiner tests), traumatic dislocation (safety question S3), full-thickness rotator cuff tear (needs imaging).

Questions:
7. Are these two conditions the right scope for a self-assessment app?
8. Is one combined result for frozen shoulder and osteoarthritis acceptable? Is "stiff, painful shoulder" a good name?
9. Are the texts for users correct and safe?

## 5. Movement tests

Done alone by the user, in this order. Answer options for every test: No pain / Pain / I can't move it fully / I can't do this movement / Not sure. Each test ends with "Stop if the pain becomes strong." Placeholder drawings show start and end positions.

**The step-by-step instructions are not sourced.** The guidelines name the tests and report their accuracy, but do not describe how to do them alone.

| # | Test | Draft instructions (short) | Evidence |
|---|---|---|---|
| T1 | Outward turn range | Elbows bent and held at the sides, turn both forearms outward; compare sides | Typical sign of frozen shoulder (BESS 2015; JOSPT 2013 p. A9: loss of more than half of the other side) |
| T2 | Painful arc | Lift the painful arm out to the side and lower it; pain in the middle part? | Best test to confirm rotator cuff tendinopathy, grade B (JOSPT 2025 pp. 236, 244) |
| T3 | Resisted outward turn | Elbow at the side, press the back of the hand outward into a wall without moving; pain? | Part of a 3-of-5 test combination (JOSPT 2025 p. 244); adapted for a wall instead of an examiner |
| T4 | Overhead lift range | Lift both arms forward and up; compare sides | Loss in at least two directions (JOSPT 2013 p. A9) |
| T5 | Hand behind back range | Slide each hand up the back; compare sides | Reaching behind the back becomes difficult (JOSPT 2013 p. A9) |

**Left out:** the Hawkins-Kennedy test (good evidence, but needs an examiner).

General evidence: single tests are weak and should be combined with the history (Gismervik 2017; JOSPT 2025 pp. 244-245). Most accuracy data come from tests done by a clinician; self-performed versions are not validated.

Questions:
10. Which tests are safe and meaningful when done alone?
11. Are the instructions correct? Please correct them where needed.
12. Is comparing with the other arm a reasonable way to judge a loss of movement? What if both shoulders are affected?
13. T2: where is "the middle part" for users (an angle, or a landmark such as shoulder height)?
14. T3: is a wall a fair substitute for an examiner's resistance? Keep this test?

## 6. Interpretation rules

| # | Test, answer | Effect |
|---|---|---|
| R1 | Painful arc: Pain | supports C1 |
| R2 | Resisted outward turn: Pain | supports C1 |
| R3 | Outward turn range: I can't move it fully | supports C2 |
| R4 | Overhead lift range: I can't move it fully | supports C2 |
| R5 | Hand behind back range: I can't move it fully | supports C2 |
| R6 | Outward turn range: No pain (full range) | weakens C2 (**inferred**) |
| R7 | Outward turn range: Pain (full range, painful) | weakens C2 (**inferred**) |

- R6 and R7 are not stated by a source. They follow from the definition of the stiff shoulder group (loss of outward turning). When C2 is weakened, T4 and T5 are skipped.
- No rule on purpose: a painless painful arc does not weaken C1 (the test confirms but does not rule out, JOSPT 2025 pp. 244-245). Limited movement does not weaken C1, because special tests also hurt in a frozen shoulder (JOSPT 2013 p. A9); both conditions can then be shown as possibilities.
- "Not sure" and "I can't do this movement" never count for or against.

Examples:

| Answers | Result |
|---|---|
| T1 normal and painless; T2 pain; T3 pain | C1 |
| T1 limited; T4 limited | C2 |
| T1 limited; T2 pain; T3 pain; T4 limited | More than one possibility |
| T1 normal; T2 pain; T3 no pain | No clear pattern |

**Pain locations.** Both conditions are linked to all five shoulder locations, so the location never rules a condition out. For "top of the shoulder, toward the neck" and "shoulder blade", a "may come from the neck" result is possible when no condition is supported. It is based on neck problems listed to rule out (NHS NEL 2025: pain set off by moving the neck, spreading below the elbow, with or without tingling; BESS 2025 p. 713S). Which locations carry this link is inferred.

Questions:
15. Approve or reject R6 and R7.
16. Is "more than one possibility" acceptable when both conditions are supported, or should limited movement weaken C1?
17. Is two supporting tests the right threshold for each condition?
18. Which pain locations should carry the neck link?

## 7. Exercises

Shown only with a single-condition result. The guidelines recommend kinds of exercise; the specific exercises come from trial protocols published under CC BY (text reused with attribution, in our words).

### For C1 (in this order)

| # | Exercise | Dose | Source |
|---|---|---|---|
| E1 | Press the arm out against a wall without moving it | 3 sets of 10-15, twice a day | SELF protocol (Littlewood 2012), Box 1 |
| E2 | Supported outward rotation with an elastic band, elbow on a table | 3 sets until tired (about 15-20), every day, 5-second hold | SExSI protocol (Clausen 2018), exercise 1, phase 1 |
| ~~E3~~ | Removed (D-92): standing arm lift with a band, SExSI phase 2 | | |
| ~~E4~~ | Removed (D-92): standing outward rotation with a band, SExSI phase 3 | | |

Results show a short set of one to three exercises a user can do alone, not a multi-week program (owner, D-92). The SExSI program adds an exercise in each phase over 16 weeks, so only its phase 1 exercise (E2) is used.

Pain advice with the band exercises (SExSI): some bearable pain during the exercise is fine; if the shoulder is worse for more than 24 hours afterwards, use less resistance next time. SELF and GRASP: pain during exercise is acceptable if it settles afterwards.

Evidence: an active exercise program is the first treatment (JOSPT 2025 no. 25, grade A), and home exercise is as good as supervised exercise for pain (p. 259). Trial results: adding the SExSI program to usual exercise care gave no extra benefit at 4 months or 1 year (Clausen 2021, 2025); the SELF single exercise did about as well as usual physiotherapy (Littlewood 2016, small trial). The programs are used as clear examples of recommended exercise, not as superior programs.

### For C2: gentle exercises only (owner's choice)

| # | Exercise | Dose | Source |
|---|---|---|---|
| E5 | Pendulum swing, leaning on a table | not given | UK FROST protocol names gentle pendular exercises; instructions *not sourced* |
| E6 | Finger walk up the wall, only as far as pain-free | three times a day | Sheu 2026 (figure); instructions *not sourced* |

Evidence: stretching intensity should match irritability; for a highly irritable shoulder only pain-free passive or assisted movement (JOSPT 2013 pp. A3, A11). The app does not ask about irritability, so only gentle exercises are offered, with advice to see a professional. For osteoarthritis, BESS 2016 lists physical therapy but notes a poor response to non-surgical care in established osteoarthritis (pp. 204, 211).

Questions:
19. Are E1 and E2 suitable as a short self-guided set? Without a physiotherapist testing the band resistance, how should users choose the band?
20. E1 (SELF) and E2 (SExSI phase 1) come from different programs. Is it right to show them together, and should the result say when to see a professional for progression?
21. Are E5 and E6 safe for both frozen shoulder and osteoarthritis? Please correct the instructions and add a dose.
22. Is the pain advice right for users without supervision?

**Public pages.** The site also has public information pages on shoulder pain and on both conditions, written from the same notes. Each part and its source are listed in [pages.md](pages.md).

## 8. Not in this version

- Contraindication checks before tests or exercises (D-76): left out until reviewed criteria exist. Please tell us if the first version should not launch without them.
- Heart and organ red flags (D-88).
- The Hawkins-Kennedy test.

## 9. All questions

Safety: 1 to 6. Conditions: 7 to 9. Tests: 10 to 14. Rules: 15 to 18. Exercises: 19 to 22.

23. Is there anything that could put a user at risk that we have not asked about?
24. Are the public pages ([pages.md](pages.md)) accurate and easy to read for the public?

## 10. Sources

Guidelines and pathways:
- Pandey RA, Singh HP, et al. BESS Patient Care Pathway: Subacromial Pain. Shoulder & Elbow 2025;17(6S):713-724. doi:10.1177/17585732251374282
- Rangan A, et al. BESS/BOA Patient Care Pathways: Frozen Shoulder. Shoulder & Elbow 2015;7(4):299-307. doi:10.1177/1758573215601779
- Thomas M, et al. BESS/BOA Patient Care Pathways: Glenohumeral osteoarthritis. Shoulder & Elbow 2016;8(3):203-214. doi:10.1177/1758573216644183
- Noorani A, et al. BESS/BOA patient care pathways: Atraumatic shoulder instability. Shoulder & Elbow 2019;11(1):60-70. doi:10.1177/1758573218815002
- NHS North East London ICB. Shoulder Pathway Guidelines. 2025.
- Desmeules F, et al. Rotator Cuff Tendinopathy Diagnosis, Nonsurgical Medical Care, and Rehabilitation: A Clinical Practice Guideline. JOSPT 2025;55(4):235-274. doi:10.2519/jospt.2025.13182
- Kelley MJ, et al. Shoulder Pain and Mobility Deficits: Adhesive Capsulitis. JOSPT 2013;43(5):A1-A31.

Test accuracy:
- Gismervik SØ, et al. Physical examination tests of the shoulder: a systematic review and meta-analysis. BMC Musculoskelet Disord 2017;18:41. doi:10.1186/s12891-017-1400-0

Exercise trials:
- Clausen MB, et al. SExSI trial protocol. Trials 2018;19:154. doi:10.1186/s13063-018-2509-7. Results: Am J Sports Med 2021, doi:10.1177/03635465211016008; Orthop J Sports Med 2025, doi:10.1177/23259671251374314; Br J Sports Med 2023, doi:10.1136/bjsports-2022-106383
- Littlewood C, et al. SELF study protocol. BMC Musculoskelet Disord 2012;13:62. doi:10.1186/1471-2474-13-62. Results: Clin Rehabil 2016, doi:10.1177/0269215515593784
- Hopewell S, et al. GRASP trial protocol. BMJ Open 2017;7:e018004. doi:10.1136/bmjopen-2017-018004
- Brealey S, et al. UK FROST trial protocol. Trials 2017;18:614. doi:10.1186/s13063-017-2352-2
- Sheu YJ, et al. Mobile App-Guided Home Exercise for Frozen Shoulder: A Pilot Randomized Trial. Healthcare 2026;14:2647. doi:10.3390/healthcare14162647

Full details of every item, with page references, are in the extraction notes (`content/shoulder/`) and the source register (`docs/clinical-sources.md`).
