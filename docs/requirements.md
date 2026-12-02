# Requirements

This document defines the product requirements for the physiotherapy and injury assessment platform.

**Status legend**

- **MVP**: Required for the first release.
- **Future**: Discussed, but outside the MVP.
- **Working Assumption**: Assumed for ongoing design discussions. It is not a final decision.
- **TBD**: Not yet decided. The project owner must decide.
- **Deferred**: Will be discussed separately later. Do not start work on it.

---

## 1. Product Objectives

- Help users understand potential causes of their musculoskeletal pain.
- Give appropriate next-step guidance.
- Make injury assessment and rehabilitation information more accessible. The motivation is that physiotherapy can be expensive, especially for people without adequate insurance coverage.
- Never claim to provide definitive medical diagnoses or to replace professional medical care.

## 2. Target Users

- The general public
- People experiencing musculoskeletal pain
- People experiencing common sports-related injuries
- People with limited access to physiotherapy services

**Audience:** Global. The platform is not limited to Canada.

## 3. Business Model

| Item | Status |
|---|---|
| Free to use at launch | MVP |
| Freemium or subscription model | Future (potential) |
| Payment or subscription functionality | Not in MVP |

## 4. Functional Requirements

### 4.1 Core User Flow (MVP, Confirmed: Visual-first)

The assessment is **visual-first**. It is not a question-heavy diagnostic questionnaire. Users do not need anatomical or medical knowledge to complete it.

1. The website shows an interactive human body illustration of the muscular anatomy.
2. The user selects the general body region where they feel pain.
3. The website shows a closer illustration of that region. It is still simplified (FR-BM-7).
4. The user selects the approximate area where they feel pain.
5. The system runs the required safety screening before any movement tests.
6. The system shows relevant movement test demonstrations.
7. The system collects the user's responses to the movement tests.
8. The system adds more movement tests or questions only when they are needed.
9. The system shows the assessment result, possible causes, limitations, and appropriate next steps.

### 4.2 Visual-first Assessment UX (Confirmed)

- **FR-UX-1:** Put simplicity and accessibility first.
- **FR-UX-2:** Keep unnecessary questions to a minimum. Ask extra questions only when they are clinically necessary.
- **FR-UX-3:** Movement tests are the main way users interact with the assessment.
- **FR-UX-4:** Mandatory safety screening must never be removed to simplify the experience.
- The detailed UI design and individual assessment screens are **TBD**.

### 4.3 Interactive Body Map and Pain Location Selection

- **FR-BM-1:** Users select a general body region on a muscular anatomy illustration of the whole body.
- **FR-BM-2:** Users must not need detailed knowledge of human anatomy.
- **FR-BM-3:** The design must allow more body regions to be supported in the future.
- **FR-BM-4 (MVP):** Only the shoulder region is assessable in the MVP.
- **FR-BM-5:** After the user picks a region, a closer illustration of that region lets them select the approximate pain area. The illustration is still simplified (FR-BM-7). The selectable areas must be easy to click or tap.
- **FR-BM-6:** Users must not be asked to identify individual muscles, tendons, or other anatomical structures. Pain areas must not be divided more finely than needed.
- **FR-BM-7 (Confirmed):** Illustrations that users interact with are greatly simplified:
  - They use recognizable muscular anatomy.
  - They avoid excessive detail.
  - Pain areas are simple and clearly distinguishable.
  - User experience comes before anatomical granularity.
  - Pain locations stay separate from possible underlying causes.
- **Implementation (Confirmed, D-63):** inline SVG with a separate layer of simple hit areas, keyboard and screen reader support, and tap-to-highlight then confirm on touch screens. **Style (Confirmed, D-65):** dark background, simplified muscular figure, flat gray regions, white outlines. The owner's reference image is for reference only and is not used as artwork.
- **FR-BM-8 (Confirmed, D-36):** Users select exactly one pain location per assessment. Pain in another location is handled in a separate assessment.
- **FR-BM-10 (Confirmed, D-64):** The whole-body map shows the front and back views side by side from the start, with one body type. A region is highlighted across both views.
- **FR-BM-9 (Confirmed, D-38):** The user does not choose a body side. Hovering over a shoulder makes both shoulders active, and selecting it selects both.

### 4.4 Pain Location and Underlying Conditions (Confirmed)

- **FR-PL-1:** A selected pain location is the *starting point* of the assessment. It does not confirm that the structure at that location is injured, and it is not a diagnosis.
- **FR-PL-2:** The system distinguishes between body regions, user-selected pain locations, anatomical structures, possible underlying conditions or pain categories, and referred pain or other possible sources of symptoms.
- **FR-PL-3:** One pain location can be linked to several possible conditions, and one condition can cause symptoms in several pain locations.
- **FR-PL-4:** The engine considers relevant alternative sources of pain, including referred pain, when reviewed clinical knowledge supports it.

### 4.5 Assessment Engine

- **FR-AE-1:** The assessment flow adapts to user responses. Previous responses decide the next movement tests and any extra questions.
- **FR-AE-2:** The assessment engine must be reusable across multiple body regions.
- **FR-AE-3:** Safety screening takes priority over normal assessment progression. Movement tests are shown only when the applicable safety rules allow them.
- **FR-AE-4:** The assessment includes visual pain location selection, safety screening, movement test demonstrations, movement test responses, and additional questions only when needed.
- **FR-AE-5:** Qualified professionals must review clinical rules and assessment content before public release.
- **FR-AE-6:** Assessment content and rules come from the database, not hardcoded logic. New body regions and assessment flows should be added through content changes, as long as the existing engine capabilities are sufficient. See [architecture.md § 7.1](architecture.md#71-assessment-engine-confirmed-db-driven).
- **FR-AE-7:** Assessment content is versioned (Draft → Published → Archived). Published content is never changed directly.
- **FR-AE-8:** An assessment uses the same content version from start to finish. Publishing a new version must not silently change an assessment that is in progress.
- **FR-AE-9:** If a content version is found to have a safety issue, the system must be able to stop it from being used.
- **FR-AE-10:** The engine combines a decision tree, for controlled and predictable progression, with a knowledge-based rule engine, for dynamic progression. Both are driven by data. See [architecture.md § 7.1](architecture.md#71-assessment-engine-confirmed-db-driven).
- **FR-AE-11:** Dynamic progression must stay within clinically reviewed and validated rules. Not every possible assessment sequence needs to be defined by hand.
- **FR-AE-12:** The same inputs evaluated against the same rule version must give the same result.
- **FR-AE-13:** Clinical judgment must never rest only on pain location or on a single movement test.
- **FR-AE-14:** The assessment ends early when safety concerns are found.
- **FR-AE-15:** Movement test responses are recorded as clinical findings. The engine can interpret findings on their own. Rules use findings to support a possible condition, weaken it, or leave it inconclusive. No arbitrary clinical scoring systems.
- **FR-AE-16:** Clinical knowledge is shared and reused across body regions and assessments. Changes to shared knowledge must not silently change how already-published assessments behave.

### 4.6 Assessment Results

- **FR-AR-1:** Results are given at a general injury-category level. Example: *"Possible rotator cuff-related shoulder pain."*
- **FR-AR-2:** Results must not attempt to identify a specific injured anatomical structure with certainty.
- **FR-AR-3:** Results must not include definitive diagnoses or unsupported numerical diagnostic probabilities.
- **FR-AR-4:** Results include appropriate next-step guidance.
- **FR-AR-5 (Confirmed, D-39):** The MVP recommends rehabilitation exercises, shown as videos. Recommendations are based on the assessment result (pain location combined with findings), never on the pain location alone. They stay at the general category level and are not personalized. No exercises are recommended when safety concerns are found or the result is inconclusive. The actual exercises and videos wait for DF-01 and professional review.
- **FR-AR-6:** Results must state their uncertainty and limitations.
- **FR-AR-7:** When there is not enough information, the system returns an inconclusive result.
- **FR-AR-8:** Unvalidated numerical diagnostic probabilities must not be used.

### 4.7 Body Regions

| Region | Status |
|---|---|
| Shoulder | MVP |
| Knee | Future |
| Hip and pelvis | Future |

The system must allow new body regions to be added without redesigning the entire system.

### 4.8 User Accounts

| Item | Status |
|---|---|
| User registration | MVP, optional (D-50) |
| Login | MVP, optional. All core features work without it (D-50) |
| Persistent user profile | Not in MVP |
| Optional user accounts | MVP (D-50) |
| Personal profiles | Future |
| Previous assessment history | MVP, for logged-in users (D-50) |

### 4.9 Public Educational Content (Confirmed, D-41)

The platform includes public educational content that should be discoverable by search engines. In the MVP it covers each assessed region (D-91):

- Homepage
- Body region information
- Condition information
- General education, for example posture, injury prevention, and when to see a professional
- Information pages, for example about, disclaimer, and privacy

- **FR-EC-1:** There is no public exercise library. Rehabilitation exercise videos are shown only after a completed assessment, as part of its result (D-39).
- **FR-EC-2:** The assessment result links to the rehabilitation information for that result. The rehabilitation information page is not public and not indexed. Information pages do not link into the assessment in the MVP. The entry point is the body map UI.
- **FR-EC-3:** Educational content is stored in the database and built into static pages. Changes need a rebuild and redeploy.
- **FR-EC-4:** Pages and results clearly state that the platform is not a medical diagnosis and that a professional opinion may be needed.
- Other regions are added after the shoulder flow is validated.

## 5. Non-Functional Requirements

The following priorities have been identified. No specific numerical targets have been set.

| Area | Notes |
|---|---|
| SEO | A primary reason for choosing Next.js. |
| Performance | No specific targets defined. |
| Maintainability | Prefer simple solutions. |
| Extensibility | Must support new body regions without a full redesign. |
| Scalability | Keep the initial architecture simple while allowing future growth. |
| Accessibility | Required. The specific standard or conformance level is **TBD**. |
| Localization | English by default. The design must allow more languages to be added later without a redesign, for both UI text and stored content (D-37). The approach is **TBD**. |
| Mobile responsiveness | Required. |
| Security | Required. A detailed approach is **TBD**. |
| Privacy | See [Section 8](#8-privacy-considerations). |
| Clinical reliability | Clinical content requires professional review. |
| User safety | Safety screening takes priority. |
| Cost-efficient infrastructure | Avoid unnecessary infrastructure complexity. |

**General guidance:**

- The initial architecture should stay simple while allowing future expansion.
- Avoid premature optimization and unnecessary infrastructure complexity.
- No performance targets, traffic estimates, availability targets, or service-level agreements have been defined.

## 6. MVP Scope Summary

**In scope:**

- Assessment of eight regions: neck, shoulder, lower back, elbow, wrist and hand, hip, knee, and ankle and foot, one region at a time, shoulder first (D-91)
- Visual-first assessment: a whole-body illustration, then a regional illustration for selecting the approximate pain area
- Movement test-oriented assessment, with additional questions only when needed
- Safety screening that takes priority over normal progression
- Results at a general injury-category level, with uncertainty, limitations, and next-step guidance (or an inconclusive result)
- Public educational content (SSG): homepage, shoulder information, condition information, general education, and information pages (D-41)
- Free access. Optional login lets users save and view past results (D-50)

**Out of scope (MVP):**

- The upper back, and regions beyond the eight in D-91
- More detailed anatomical assessments
- Personalized rehabilitation guidance
- Premium features and subscriptions
- AI-powered symptom interviews
- Camera-based movement analysis
- More specific results than general categories, after the platform is validated and physicians are involved. This would require revisiting FR-AR-2 (D-45).
- Payment functionality
- Contraindication checks before tests and exercises, until reviewed criteria are available (D-76). Safety screening is still in scope.

## 7. Clinical Safety Considerations

- The platform must not claim to provide definitive diagnoses.
- The platform must not claim to replace professional medical care.
- Pages and results state that the platform is not a medical diagnosis and that a professional opinion may be needed (D-41). Disclaimers do not replace professional review of clinical content.
- Safety screening takes priority over normal assessment progression. It runs before any movement test, and it must not be removed to simplify the experience.
- Movement tests are shown only when the applicable safety rules allow them. The assessment ends early when safety concerns are found.
- Results stay at a general injury-category level, state their uncertainty and limitations, and use no unvalidated numerical probabilities.
- A selected pain location is never treated as confirmation of an injured structure. Clinical judgment never rests only on pain location or on a single movement test.
- Clinical knowledge and assessment rules should be traceable to their supporting evidence (**Proposed**; see [architecture.md § 8.3](architecture.md#83-clinical-evidence-and-content-development-proposed)).
- AI-generated clinical information is never treated as automatically validated medical knowledge.
- Tests that clinicians normally administer may not work the same way in unsupervised self-assessment. This limitation must be considered.
- No arbitrary clinical scoring systems.
- **Deferred:** The clinical data acquisition and construction strategy will be discussed separately. No clinical content is collected or generated at this stage.
- Qualified professionals must review all clinical rules and assessment content before public release. Only reviewed content is published to users.
- A content version with a safety issue must be able to be stopped from further use (FR-AE-9).
- Medical review requirements must be completed before public release. The detailed process is **TBD**.

## 8. Privacy Considerations

- **MVP:** Minimize the collection and storage of personal health information.
- **MVP (D-50 to D-52):** Login is optional (Django authentication with django-allauth, D-73). Logged-in users can save completed results only; answers are never saved. Saved results are deleted automatically after one year, and users can delete them at any time. Accounts collect email only. Explicit consent is asked before the first save; declining only disables saving (D-53).
- **Confirmed (D-40), stateless server with browser storage:** User answers, assessment progress, sessions, results, and history are not persisted on the server. The in-progress assessment is stored in the user's browser so the user can resume it. Storage details are in D-71: `localStorage`, at most 24 hours, cleared when the assessment ends. See [architecture.md § 8.1](architecture.md#81-user-assessment-data-confirmed-stateless-server-browser-storage).
- Sensitive assessment data must not be persisted by accident through application logs or caching.
- Privacy and legal requirements must be reviewed before public release.
- The detailed privacy and compliance approach is **TBD**. Because the audience is global, the applicable jurisdictions and regulations are also **TBD**.

## 9. Future Requirements

Document only. Do not design or implement these in the MVP.

- Body regions beyond the eight in D-91 (for example the upper back)
- More detailed anatomical assessments
- Personalized assessments
- Personalized rehabilitation guidance
- Personal profiles
- Premium features and subscriptions (freemium or subscription model)
- AI-powered symptom interviews
- Camera-based movement analysis

## 10. Unresolved Requirements (TBD)

All unresolved requirements are kept in one place: the [Unresolved Decision Backlog in decisions.md](decisions.md#unresolved-decision-backlog). The earlier R-TBD items have been merged into it.
