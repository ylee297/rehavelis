# Rehavelis Neck Assessment: Review Package

For: the physiotherapist reviewing the draft clinical content (T-06).
Version: draft of 2026-12-03. Nothing here has been reviewed by a professional yet. The review takes place before public release (D-89).

## 1. What Rehavelis is

Rehavelis is a web app for self-assessment of muscle and joint pain. The neck is the second body region after the shoulder (D-91); the shoulder has its own [review package](../shoulder/review-package.md). A user picks where it hurts, answers safety questions, does a few simple movements alone at home, and gets a result with suggested exercises.

- **Scope.** Neck pain from the muscles and joints of the neck, such as pain linked to exercise, posture, or work. The app is meant to be light and does not ask deep medical questions (D-88, D-94).
- **Not a diagnosis.** Results are worded as possibilities, and every result says it is not a diagnosis.
- **How results are made.** Every decision comes from reviewed data, not from code:
  1. Safety questions come first. Any "Yes" stops the assessment and advises seeing a professional.
  2. Movement tests follow in a fixed order. Each answer can **support** or **weaken** a condition through rules.
  3. A condition is shown only with supporting answers from **at least two different tests** and no weakening answer. Otherwise the result says "no clear pattern".
  4. Exercises are shown only when the condition is the result.
- **How the content was made.** Claude Code (an AI assistant) compiled it from published guidelines and a trial protocol, written in its own words with page references. AI-compiled content is never treated as validated; that is why this review is needed.
- **About the main source.** The JOSPT neck pain guideline (Blanpied 2017) was read in its official Chinese translation, hosted on orthopt.org. Page numbers below refer to that translation. Please check key points against the English original.

## 2. What we ask from you

For each section, please mark every item **approve**, **change** (with the change), or **remove**, and answer the numbered questions. Section 9 collects all questions in one list. Plain notes are fine.

Where a draft text is marked *not sourced*, it was written by Claude Code from common descriptions and needs your particular attention.

## 3. Safety screening

Asked first, one at a time, in this order. Answers: Yes / No / Not sure. Only "Yes" stops the assessment. Before the questions, every user sees: "If you have or have had cancer, check with your doctor before using this assessment." (D-88)

| # | Draft question for users | Based on |
|---|---|---|
| S1 | Did your neck pain start with an injury, such as a fall, a blow, or a car accident? | Feller 2024 (traumatic event; Canadian C-Spine rule after trauma); JOSPT 2017 (imaging rules after trauma, grade A) |
| S2 | Along with your neck pain, have you had a sudden, severe headache, trouble seeing or speaking, confusion, or weakness or numbness on one side of your body? | Feller 2024 (artery dissection, intracranial and general pathologies); JOSPT 2017 (arterial insufficiency, cranial nerve dysfunction, grade A) |
| S3 | Have your hands become clumsy, or has your walking become unsteady? Or do you have new problems controlling your bladder or bowel? | Feller 2024 (myelopathy); JOSPT 2017 p. 24 |
| S4 | Does pain, tingling, or numbness spread from your neck down your arm, below the elbow? | JOSPT 2017 p. 35–36 (neck pain with radiating pain); Feller 2024 (arm pain under myelopathy). Not assessed by the app (owner, 2026-12-02) |
| S5 | Do you have a fever, or have you had an infection recently, for example of the skin, chest, or urine? | Feller 2024 (spinal infection); JOSPT 2017 (grade A) |
| S6 | Do you have pain and swelling in several joints, or stiffness that lasts more than an hour in the morning? | Feller 2024 (inflammatory arthritis, systemic disease) |
| S7 | Have you lost weight recently without trying? | Feller 2024 (cancer; named by all five guidelines with cancer flags) |
| S8 | Are you under 18? | JOSPT 2017 (adult guideline); Feller 2024 (age under 20 or over 55, single guidelines) |

Stop screen (draft, the same for every item): "One of your answers needs a professional's attention before any movement test. Please contact a doctor. If your symptoms are severe or getting worse quickly, get urgent care."

**General note from the source.** Feller 2024 reviewed 29 guidelines and found little agreement on neck red flags; almost all rest on expert opinion.

**Left out on purpose:**
- A separate emergency screen for S2 (built and removed on 2026-12-02 to keep the app light, D-94).
- Heart and organ signs (D-88), lump in the neck (one guideline only), osteoporosis or long-term steroids (fracture risk after minor injury; any injury already stops), night pain (common and not specific).

Questions:
1. Can users answer each question reliably? Is the wording right?
2. S2 uses the general stop screen, which says to get urgent care when symptoms are severe or getting worse quickly. Is that enough for stroke-like symptoms?
3. S3: bladder and bowel problems can also mean other serious conditions. Is the general stop screen enough?
4. S4: is "below the elbow" the right threshold (taken from the shoulder pathway)? Should it stop the assessment, as drafted?
5. S5: keep the examples (skin, chest, urine), or ask only about fever?
6. S6: "more than an hour" is not in the sources read. Keep it, or drop the time?
7. Should "Not sure" stop the assessment like "Yes"?
8. Dizziness alone is left out of S2 (named only with headache by one guideline). Confirm?

## 4. Condition

Only one condition is in the first version (owner, 2026-12-02). Everything else ends in "no clear pattern" or is stopped by a safety question.

### C1. Neck pain with limited movement

- **Covers:** neck pain with mobility deficits (JOSPT 2017 classification).
- **Facts used:** central or one-sided neck pain; limited movement that brings on the usual symptoms; pain may spread to the shoulder area or upper arm; expected findings are reduced range of motion and pain at the end of the movement (p. 35–36). The painful tissue is usually unknown; no imaging without red flags (p. 24, 26). Most improvement in the first 6 to 12 weeks; long-lasting neck pain often comes and goes (p. 21–22).
- **Text for users:** "Your answers fit neck pain that limits how far you can move your neck. This kind of neck pain is common. Its exact source is usually not known, and it is rarely a sign of something serious when there are no warning signs. Gentle movement and regular exercise usually help. If you also have headaches that seem to start in your neck, see a health professional. This is not a diagnosis."

**Other JOSPT categories, not assessed:**
- Neck pain with radiating pain: safety question S4.
- Neck pain with headache: one sentence in the result text (owner, 2026-12-03); no extra question.
- Neck pain with movement coordination impairments (including whiplash): safety question S1.

**Owner decisions (2026-12-03):** no question about how long the pain has lasted, to keep the app light; the result and exercises are the same at every stage.

Questions:
9. Is this one condition the right scope for a self-assessment app?
10. Is the text for users correct and safe? Is the headache sentence enough to send these users to a professional?
11. Is one result for every stage (acute, subacute, chronic) acceptable?

## 5. Movement tests

Done alone by the user, sitting, in this order. Answer options: No pain / Pain / I can't move it fully / I can't do this movement / Not sure. Each test says: "Stop if the pain becomes strong, or if you feel dizzy or sick or your vision changes" and "Count only your usual neck pain, not a light stretch." There are no drawings yet.

**The step-by-step instructions are not sourced,** and the stop wording about dizziness is our own.

| # | Test | Draft instructions (short) | Evidence |
|---|---|---|---|
| T1 | Neck turn range | Turn the head to look over each shoulder; compare sides | Active range of motion recommended for this category (JOSPT 2017 p. 32, grade B); expected findings p. 35–36 |
| T2 | Neck tilt range | Tilt each ear toward its shoulder without lifting the shoulder; compare sides | Same |
| T3 | Neck bend range | Chin toward the chest, then look up at the ceiling | Same |

- Of the tests the guideline recommends for this category (active range of motion, cervical flexion-rotation test, segmental mobility tests), only active range of motion can be done alone.
- The guideline does not name movement directions. Splitting the three directions into three tests is our proposal, so that the two-test rule (D-54) can be met.
- Range-of-motion measures are reliable with instruments, mostly in people without neck pain (p. 30–31). Judging range by eye, alone, is not validated.

Questions:
12. Is it safe for users to do these movements alone after the safety questions?
13. Are the instructions and the stop wording correct? Please correct them where needed.
14. Is counting each direction as a separate test acceptable?
15. T3 has no other side to compare with. How should users judge "stops short"? Should looking up be left out, since it may bring on dizziness?
16. Is comparing sides a fair way to judge a loss of movement in T1 and T2?

## 6. Interpretation rules

| # | Test, answer | Effect |
|---|---|---|
| N1, N2 | Neck turn range: I can't move it fully / Pain | supports C1 |
| N3, N4 | Neck tilt range: I can't move it fully / Pain | supports C1 |
| N5, N6 | Neck bend range: I can't move it fully / Pain | supports C1 |

- Basis: reduced range of motion and pain at the end of the movement are the expected findings (p. 35–36).
- No weakening rule on purpose: no source says that one full, painless movement rules the condition out. If every movement is full and painless, the result is "no clear pattern".
- "Not sure" and "I can't do this movement" never count for or against.
- **A broad result.** After the safety questions, most users with neck pain will report pain or limited movement in two directions, so this result will be common. This matches the guideline, where it is the group for neck pain without injury, nerve pain, or headache.

Examples:

| Answers | Result |
|---|---|
| T1 limited; T2 pain; T3 no pain | C1 |
| T1 pain; T2 no pain; T3 not sure | No clear pattern |
| All no pain | No clear pattern |

**Pain locations.** Three locations, all linked to C1, so the location never changes the result: back of the neck, middle; back of the neck, one side; where the neck meets the shoulder (on the body map, the same area the shoulder offers as "top of the shoulder"). The front of the neck is left out as a cautious choice: the exercise trial defines neck pain as pain at the back of the neck (Kashfi 2019). No location has its own rule; the sources read do not tie the condition or the exercises to a location (owner, 2026-12-03).

Questions:
17. Should "Pain" count as supporting, given that some stretch at the end of a neck movement is common? Is the "usual neck pain" instruction enough?
18. Is two supporting tests the right threshold?
19. Are the three pain locations right, and is leaving out the front of the neck right?

## 7. Exercises

Shown with the C1 result. The guideline recommends kinds of exercise: neck range-of-motion exercises and shoulder-blade strengthening when acute (grade B), endurance exercises when subacute (grade B), combined neck and shoulder-blade exercise when chronic (grade B), with advice to stay active (p. 4, 46). The specific exercises come from a trial protocol published under CC BY 4.0 (Kashfi 2019), in our words.

| # | Exercise | Dose (trial start) | Source |
|---|---|---|---|
| E1 | Neck movements: look down and up, turn to each side, tilt to each side, slowly, no hold | 3 sets of 5, 3 days a week | Kashfi 2019, Table 2, I to III (general group) |
| E2 | Chin tuck lying on the back with a thin towel under the head, hold 5 seconds | 3 sets of 5, 3 days a week | Kashfi 2019, Table 1, III (specific group) |
| E3 | Shoulder shrugs, standing, no weight | 3 sets of 5, 3 days a week | Kashfi 2019, Table 2, VII (general group; the trial added 1 kg from week 4) |

- One exercise each for neck movement, the deep neck muscles, and the shoulder blade. Short set only, no multi-week program (D-92), so the starting dose is used.
- The trial: adults 18 to 55 with one-sided neck pain at the back of the neck for at least 3 months; excluded nerve pain, injury, and dizziness or balance disorders. Three sets a day, one supervised and two at home; plus 2 repetitions a week if tolerated, up to 20. It is a protocol; its results were not read.
- Evidence for the kinds: home range-of-motion exercise with advice did better than medication (acute to subacute); deep neck flexor isometric strengthening reduced pain and disability (chronic) (JOSPT 2017 Table 7, p. 42).
- Pain advice for users (draft): "Keep to a number of repetitions that does not bring on pain." It is drawn from the trial's progression rule; no source gives a direct rule for users.

Questions:
20. The trial included only chronic neck pain. Are these exercises suitable at every stage?
21. Should the app show the trial's progression (2 more repetitions a week, up to 20)?
22. Is the pain advice right for users without supervision?
23. The chin tuck is a small movement that the trial taught in person. Is a video enough? E1: is looking up safe for everyone who passed the safety questions? E3: without weight, is it still useful?

**Public pages.** The site also has a public page on neck pain and one on the condition, written from the same notes. Each part and its source are listed in [pages.md](pages.md).

## 8. Not in this version

- Contraindication checks before tests or exercises (D-76).
- Heart and organ red flags (D-88) and a separate emergency screen (D-94).
- The other three JOSPT neck pain categories.
- Drawings and videos for the tests and exercises (T-34).
- The IFOMPT cervical framework (Rushton 2023), the main reference for vascular signs, was not read.

## 9. All questions

Safety: 1 to 8. Condition: 9 to 11. Tests: 12 to 16. Rules: 17 to 19. Exercises: 20 to 23.

24. Is there anything that could put a user at risk that we have not asked about?
25. Are the public pages ([pages.md](pages.md)) accurate and easy to read? The overview says "get medical help" for every safety item, including stroke-like symptoms; is that enough? Is "between about a fifth and two thirds of people" a fair rounding of the guideline's 22% to 70%?

## 10. Sources

- Blanpied PR, et al. Neck Pain: Revision 2017. Clinical Practice Guidelines Linked to the ICF From the Orthopaedic Section of the APTA. JOSPT 2017;47(7):A1-A83. doi:10.2519/jospt.2017.0302. Read in the official Chinese translation (orthopt.org).
- Feller D, Chiarotto A, Koes B, Maselli F, Mourad F. Red flags for potential serious pathologies in people with neck pain: a systematic review of clinical practice guidelines. Arch Physiother 2024;14:105-115. doi:10.33393/aop.2024.3245. Including its supplementary red flag table.
- Kashfi P, Karimi N, Peolsson A, Rahnama L. Deep neck muscle-specific training versus general exercises in chronic non-specific neck pain: protocol for an RCT. BMC Musculoskelet Disord 2019;20:540. doi:10.1186/s12891-019-2880-x. CC BY 4.0.

Full details of every item, with page references, are in the extraction notes (`content/neck/`) and the source register (`docs/clinical-sources.md`).
