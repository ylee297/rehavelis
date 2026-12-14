# Decision Log

This document records the architectural and technical decisions made for this project.

**Status values**

- **Confirmed**: Decided. Changing it requires explicit approval from the project owner.
- **Proposed**: Recommended, but not finalized.
- **Working Assumption**: Assumed for ongoing design discussions. It is not a final decision.
- **TBD**: Not yet decided.
- **Deferred**: Will be discussed separately later. Do not start work on it.

When a decision changes, update its entry here and update any affected documentation.

This document also holds the **single consolidated backlog** of unresolved decisions ([Unresolved Decision Backlog](#unresolved-decision-backlog)). Other documents link to it instead of keeping their own lists.

Where no reason or trade-off was given in the original discussion, the entry says so. It does not guess.

---

## Confirmed Decisions

### D-01: Next.js instead of a client-only React application

- **Status:** Confirmed
- **Decision:** Use Next.js with TypeScript for the frontend.
- **Reason:** SEO is an important requirement. Next.js can generate pages that search engines can index. A client-only React application cannot do this as well.
- **Trade-offs:** None discussed beyond the rendering choice in D-02.

### D-02: Static Export instead of runtime server-side rendering

- **Status:** Confirmed
- **Decision:** Deploy the frontend as a Next.js Static Export. Use SSG for public educational content and CSR for interactive features. There is no Next.js runtime server in production.
- **Reason:** Most physiotherapy educational content does not need to change in real time. Static generation gives the SEO benefits of Next.js without operating a Next.js production server. It also lets the frontend deploy independently of the backend.
- **Trade-offs:**
  - Educational content must be regenerated and redeployed when it changes.
  - Next.js features that need a running server cannot be used.

### D-03: FastAPI as a separate backend

- **Status:** Superseded by D-72 on 2026-11-26 (framework changed to Django + Django Ninja; a separate backend that owns all business logic is unchanged). Kept for history.
- **Decision:** Use FastAPI (Python) as a separate backend application. It owns business logic, REST APIs, assessment logic, conditional flows, safety screening, result generation, and database access.
- **Reason:** It keeps business logic in one place and separate from the static frontend. It also matches the plan for the project owner to implement the backend and build Python and FastAPI expertise.
- **Trade-offs:** None discussed. Next.js must not duplicate backend logic or provide runtime business API endpoints.

### D-04: PostgreSQL as the database

- **Status:** Confirmed
- **Decision:** Use PostgreSQL as the primary database.
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** None discussed.

### D-05: AWS as the cloud provider

- **Status:** Confirmed
- **Decision:** Host the platform on AWS.
- **Reason:** The project owner already has experience with AWS.
- **Trade-offs:** None discussed.

### D-06: Amazon RDS for PostgreSQL

- **Status:** Confirmed
- **Decision:** Use Amazon RDS for PostgreSQL in production. Use AWS-managed PostgreSQL. Do not deploy or manage a PostgreSQL Docker container in production.
- **Reason:** No specific reason was recorded. It follows from D-04 and D-05.
- **Trade-offs:** None discussed.

### D-07: Single Git monorepo with separate applications

- **Status:** Confirmed
- **Decision:** Keep the frontend and backend in one Git repository as separate applications with independent dependencies and deployment processes.
- **Scope:** This decision is about how source code is stored. It is separate from how the backend is structured (see D-15).
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** None discussed.

### D-08: npm for frontend dependencies

- **Status:** Confirmed
- **Decision:** Use npm as the frontend package manager.
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** None discussed.

### D-09: uv for backend dependencies

- **Status:** Confirmed
- **Decision:** Use uv as the backend package manager.
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** None discussed.

### D-10: No dedicated monorepo management tooling

- **Status:** Confirmed
- **Decision:** Do not use Nx, Turborepo, pnpm workspaces, or similar tools.
- **Reason:** The frontend and backend are independent applications with their own package managers, so a monorepo framework is not needed. This is consistent with keeping the architecture simple.
- **Trade-offs:** None discussed.

### D-11: Shoulder-first MVP

- **Status:** Superseded by D-91 (2026-12-02): the shoulder came first; the complete MVP covers the whole body.
- **Decision:** The MVP supports shoulder assessment only. Knee and hip/pelvis are planned for later.
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** The architecture and assessment engine must still allow new body regions to be added without redesigning the entire system.

### D-12: No user authentication in the MVP

- **Status:** Superseded by D-50 on 2026-11-25. Kept for history.
- **Decision:** No registration, login, or persistent user profile in the MVP.
- **Reason:** It supports the goal of collecting and storing as little personal health information as possible.
- **Trade-offs:** Assessment history and personalization are not available until optional accounts are added later.

### D-13: General injury-category results

- **Status:** Confirmed
- **Decision:** MVP results are given at a general injury-category level, for example "Possible rotator cuff-related shoulder pain". They do not include definitive diagnoses or unsupported numerical probabilities.
- **Reason:** The platform must not claim to give definitive medical diagnoses or replace professional care.
- **Trade-offs:** Detailed anatomical assessment is deferred to the future.

### D-14: No payments in the MVP

- **Status:** Confirmed
- **Decision:** The platform is free at launch and has no payment or subscription functionality.
- **Reason:** No specific reason was recorded. A freemium or subscription model may be considered in the future.
- **Trade-offs:** None discussed.

### D-15: Modular monolith backend

- **Status:** Confirmed (previously proposed as P-18)
- **Decision:** Organize the backend (Django since D-72) into independent functional modules inside a single deployable backend application. Do not use microservices.
- **Scope:** This decision is about how the backend application is structured and deployed. It is separate from the monorepo decision (D-07), which is about how source code is stored.
- **Reason:**
  - Lower development and operational complexity.
  - Easier maintenance for a single developer.
  - Clear separation of domain responsibilities.
  - No unnecessary communication between distributed services.
  - Room to add functionality in the future.
- **Trade-offs:** None discussed. The detailed module structure will be decided in a later development phase.

### D-16: Local development environment

- **Status:** Superseded by D-58 on 2026-11-25. Kept for history. (Previously proposed as P-05, for local PostgreSQL.)
- **Decision:**

  | Component | Local setup | Docker |
  |---|---|---|
  | Frontend | Next.js, run natively with npm | No |
  | Backend | FastAPI, run natively with uv | No |
  | Database | PostgreSQL via Docker Compose | Yes |

  The frontend and backend are not containerized in the standard local workflow.
- **Reason:** It makes development and debugging simpler, while keeping the local database isolated and reproducible.
- **Trade-offs:** None discussed.

### D-17: Docker for the production backend

- **Status:** Confirmed (previously proposed as P-06)
- **Decision:** In production, package the backend (Django since D-72) as a Docker image containing the Python runtime, dependencies, and application code. Docker is not used for frontend hosting or for the production database.
- **Reason:** It makes deployments more consistent and reproducible and makes rollback easier.
- **Trade-offs:** None discussed.

### D-18: Amazon EC2 for backend hosting

- **Status:** Confirmed (previously proposed as P-07)
- **Decision:** Run the Dockerized backend (Django since D-72) on Amazon EC2 as a single deployable application.
- **Reason:** No specific reason was recorded beyond D-05 and D-17.
- **Trade-offs:** None discussed.

### D-19: Amazon S3 + CloudFront for frontend hosting

- **Status:** Confirmed (previously proposed as P-08 and P-09)
- **Decision:** Deploy the static assets from Next.js Static Export to Amazon S3 and deliver them through Amazon CloudFront. There is no Next.js production server and no Docker for the frontend.
- **Reason:** It hosts the static export without running a Next.js production server, as described in D-02.
- **Trade-offs:** None discussed.

### D-20: DB-driven assessment engine

- **Status:** Confirmed
- **Decision:** Use a DB-driven assessment engine instead of a hardcoded or hybrid design. The backend (Django since D-72) provides one generic, reusable engine. It loads assessment definitions and rules from PostgreSQL, validates answers, interprets rules, chooses the next question or movement test, evaluates safety screening rules (which take priority), evaluates results, and resolves the assessment version. PostgreSQL is the source of truth for assessment content. Body-region-specific clinical decision rules must not be hardcoded in Python.
- **Reason:** To support new body regions and assessment flows by changing database content, without changing the core engine.
- **Trade-offs:** This only works while the existing engine capabilities are sufficient. No other trade-offs were discussed. Rule representation (relational vs. JSONB), the interpreter implementation, and the schema are still TBD.

### D-21: Assessment version management

- **Status:** Confirmed
- **Decision:** Version assessment content and clinical rules with a Draft → Published → Archived lifecycle.
  - Published content is never changed directly. Changes create a new version.
  - All content within a version stays consistent: questions, answer options, movement tests, branching rules, decision tree definitions, knowledge-based rules (see D-26), clinical rules, safety rules, and result definitions.
  - An assessment uses the same version from start to finish. Publishing a new version must not silently change an assessment that is in progress.
  - A version found to have a safety issue must be able to be stopped from further use.
  - Under D-40 (formerly W-01), the frontend keeps the version in its state and sends it with assessment API requests. The backend validates and resolves it.
- **Reason:** No separate reason was recorded beyond the principles above: keeping assessments consistent and being able to stop an unsafe version.
- **Trade-offs:** None discussed. The detailed versioning schema and implementation are still TBD.

### D-22: Monorepo directory layout

- **Status:** Confirmed (resolves former T-07)
- **Decision:** Put the frontend in `apps/web` (Next.js, npm) and the backend in `apps/api` (Django since D-72, uv). `docs/`, `README.md`, and `CLAUDE.md` stay at the repository root. The modular monolith (D-15) applies only inside `apps/api`. D-59 adds `.devcontainer/` at the root.
- **Reason:** No specific reason was recorded in the original discussion.
- **Trade-offs:** None discussed. The internal folder structure of each application is confirmed in D-61.

### D-23: Visual-first assessment with user-friendly pain location selection

- **Status:** Confirmed
- **Decision:** Build the assessment around visuals instead of a question-heavy questionnaire. The user selects a general body region on a whole-body muscular anatomy illustration, then selects the approximate pain area on a closer, still simplified illustration of that region (D-28). Users are never asked to identify individual muscles, tendons, or other structures, and the selectable areas are not divided more finely than needed.
- **Reason:** Users should not need anatomical or medical knowledge to complete an assessment. Simplicity and accessibility come first.
- **Trade-offs:** Mandatory safety screening must never be removed to simplify the experience. The detailed UI design, the individual screens, and how the illustrations and clickable areas are implemented are still TBD.

### D-24: Movement test-oriented assessment with minimal additional questions

- **Status:** Confirmed
- **Decision:** Movement tests are the main way users interact with the assessment. Additional questions are asked only when they are clinically necessary. Safety screening runs before any movement test.
- **Reason:** Keep unnecessary questions to a minimum and keep the experience simple and accessible.
- **Trade-offs:** None discussed.

### D-25: Separating pain location from underlying causes

- **Status:** Confirmed
- **Decision:** A selected pain location is the starting point of the assessment, not confirmation of an injured structure. The system distinguishes body regions, user-selected pain locations, anatomical structures, possible conditions or pain categories, and referred pain or other sources. Pain locations and conditions have a many-to-many relationship. Alternative sources of pain are considered when reviewed clinical knowledge supports them.
- **Reason:** One pain location can be linked to several possible conditions, and one condition can cause symptoms in several locations. Treating the pain location as the injured structure would therefore be unreliable.
- **Trade-offs:** None discussed.

### D-26: Combined DB-driven assessment engine (decision tree + knowledge-based rule engine)

- **Status:** Confirmed. This refines the internal approach of D-20, and D-20 itself is unchanged.
- **Decision:** The DB-driven engine combines two approaches, both stored as structured data in PostgreSQL and run by the backend's generic execution engine:
  - **Decision tree:** initial progression, mandatory safety screening, essential steps, controlled transitions between major stages, and ending the assessment early when safety concerns are found.
  - **Knowledge-based rule engine:**
    - Finding possible conditions from pain locations
    - Considering referred and alternative pain sources
    - Evaluating responses and movement test results
    - Weighing supporting and weakening findings
    - Choosing additional tests or questions
    - Deciding whether enough information has been collected
    - Returning an inconclusive result when it has not
- **Execution principles:**
  - Safety comes first.
  - The same inputs on the same rule version give the same result.
  - Judgment never rests only on pain location or on a single test.
  - Results state their uncertainty and limitations.
  - No definitive diagnoses and no unvalidated numerical probabilities.
  - Body-region-specific clinical rules are not hardcoded in Python.
- **Reason:** The decision tree gives the assessment a predictable, controlled base. The rule engine means not every possible assessment sequence has to be defined by hand.
- **Trade-offs:** Dynamic progression must stay within clinically reviewed and validated rules. The following are still TBD:
  - The rule interpreter
  - The data structures for the decision tree and the rules
  - The test selection algorithm
  - Condition evaluation and prioritization
  - The completion criteria
- **Versioning:** This is compatible with D-21. Decision tree definitions and knowledge-based rules are part of the assessment version.

### D-27: Four logical data domains in PostgreSQL

- **Status:** Confirmed
- **Decision:** Organize the data architecture into four logical domains inside the existing PostgreSQL database:
  1. **Anatomy:** body regions, user-selectable pain locations, anatomical structures, and anatomical illustrations.
  2. **Clinical Knowledge:** reusable clinical knowledge that supports the assessment. Its composition is confirmed in D-34.
  3. **Assessment:** assessment definitions, decision trees, knowledge-based rules, safety rules, questions, and result definitions. The combined engine (D-26) is unchanged. Clarified by D-35: clinical interpretation rules are stored in Clinical Knowledge, and Assessment references them. "Knowledge-based rules" here now means progression rules only, which stay in Assessment. The owner confirmed this reading on 2026-11-24.
  4. **Content Management:** assessment content, versions, media assets, clinical reviews, and publication status.
- **Scope:** These are logical domains. They are not separate services, not separate databases, and not finalized schemas. No additional infrastructure.
- **Reason:** No specific reason was recorded beyond organizing the data architecture.
- **Trade-offs:** None discussed.

### D-28: Simplified anatomical illustrations for user interaction

- **Status:** Confirmed. This refines D-23.
- **Decision:** Illustrations that users interact with are greatly simplified:
  - They use recognizable muscular anatomy.
  - They avoid excessive anatomical detail.
  - Pain areas are simple and clearly distinguishable.
  - Users are never asked to identify individual muscles, tendons, or other structures.
  - User experience comes before anatomical granularity.
  - Pain locations stay separate from possible underlying causes (D-25).
- **Reason:** Users should be able to select their approximate pain location without medical or anatomical knowledge. Simpler illustrations are easier to use.
- **Trade-offs:** None discussed. The illustration style, the interactive implementation, and how clickable areas are represented are TBD. SVG-based illustrations are proposed (P-24).

### D-29: Reusable clinical entities with many-to-many relationships

- **Status:** Confirmed
- **Decision:** Movement tests and conditions are independent, reusable clinical concepts.
  - Movement tests and conditions have a many-to-many relationship.
  - Pain locations and possible conditions have a many-to-many relationship.
  - Movement test definitions, instructions, and media are not duplicated for each condition.
  - The clinical meaning of a movement test response depends on its context.
- **Reason:** A movement test can be relevant to several conditions, and a condition can need several movement tests.
- **Trade-offs:** None discussed. The relational schema, association entities, and foreign key constraints are TBD.

### D-30: Clinical findings separated from movement tests

- **Status:** Confirmed
- **Decision:** A **movement test** is an assessment procedure. A **clinical finding** is an observation or response collected during an assessment. Possible examples:
  - Pain during movement, or no pain
  - Limited movement
  - Pain in another location
  - Unable to perform the movement
  - An uncertain response

  The engine must be able to interpret findings on their own. Clinical rules can use findings to support a possible condition, weaken it, or leave it inconclusive.
- **Reason:** No separate reason was recorded beyond this distinction between procedures and observations.
- **Trade-offs:** No unvalidated diagnostic probabilities and no arbitrary clinical scoring systems. The finding structure and how responses are represented are TBD.

### D-31: Clinical knowledge kept separate from the assessment flow

- **Status:** Confirmed
- **Decision:** These two stay logically separate:
  - **Clinical knowledge** is reusable information about possible conditions, relevant symptoms and findings, movement tests, pain patterns, clinical evidence, and clinical limitations and contraindications.
  - **Assessment flow** is how that knowledge is applied during an assessment: progression, mandatory safety screening, question and movement test selection, conditional transitions, completion, and stopping for safety.

  The combined engine uses stored clinical knowledge without tying it to a single assessment flow.
- **Reason:** No separate reason was recorded beyond keeping knowledge reusable.
- **Trade-offs:** None discussed.

### D-32: Conceptual entity relationship model (direction only)

- **Status:** Confirmed as an architectural direction
- **Decision:** Keep the conceptual relationships between these entities: Body Regions, Pain Locations, Anatomical Structures, Conditions, Movement Tests, Clinical Findings, Clinical Rules, Evidence Sources, and Assessment Definitions. See [architecture.md § 8.2](architecture.md#82-shared-clinical-knowledge-base-confirmed).
- **Scope:** This is **not** a finalized ERD or physical schema. Entity names are conceptual. Table names, columns, keys, constraints, indexes, and association tables are TBD.
- **Reason:** No specific reason was recorded.
- **Trade-offs:** None discussed.

### D-33: Shared Clinical Knowledge Base

- **Status:** Confirmed. This promotes the core of P-20. The knowledge composition is confirmed in D-34.
- **Decision:** Use one Shared Clinical Knowledge Base instead of a separate clinical knowledge database for each body region. Individual assessments reference the shared knowledge they need. The architecture must support:
  - Reusing clinical knowledge, movement tests, findings, and evidence across body regions
  - Relationships across body regions, including referred pain and alternative pain sources
  - Clinical interpretation that depends on context
  - Assessment flows specific to each body region
  - Growth beyond the shoulder MVP
- **Version requirement:** Changes to shared clinical knowledge must not silently change how already-published assessments behave. All D-21 principles still apply. Version-specific references are proposed (P-25).
- **Reason:** It allows reuse across regions, handles cross-region relationships such as referred pain, and avoids duplicating clinical data.
- **Design concerns:** The detailed design must avoid:
  - Unnecessary coupling between body-region assessments
  - Unintended effects when shared knowledge changes
  - Reusing context-dependent rules where they do not apply
  - Inconsistent knowledge versions
  - Excessive relationship complexity
  - Over-engineering for future regions
  - Unnecessary data duplication

  The detailed implementation needs further design review (T-29).

### D-34: Clinical Knowledge domain composition

- **Status:** Confirmed (resolves former T-28).
- **Boundary principle:** Content that is true no matter which assessment uses it belongs to **Clinical Knowledge**. Content about order, timing, stopping, or presentation belongs to **Assessment**.
- **Decision:** The Clinical Knowledge domain contains these kinds of knowledge:

  | Kind of knowledge | Domain | Notes |
  |---|---|---|
  | Conditions and pain categories | Clinical Knowledge | Granularity follows the result level (FR-AR-1). Detailed classification is T-24. |
  | Movement tests (procedures) | Clinical Knowledge | Demonstration media belong to Content Management. Classification is T-25. |
  | Clinical findings (observations) | Clinical Knowledge | Kept separate from movement tests (D-30). Structure is T-27. |
  | Pain location ↔ condition relationships, pain patterns, referred pain patterns | Clinical Knowledge | Pain locations themselves belong to Anatomy. Representation is T-26. |
  | Contraindications | Clinical Knowledge | The safety rules that apply them belong to Assessment (D-27). |
  | Interpretation rules (finding ↔ condition) | Clinical Knowledge | Assessments only reference them (D-35). |
  | Evidence sources | Clinical Knowledge (provisional) | The representation is decided by D-84. Review status belongs to Content Management. |
  | Anatomical structures | Anatomy | Already assigned by D-27. |
  | Rehabilitation exercises | Clinical Knowledge | Added by D-39. Exercise videos belong to Content Management. |

- **Classification:** Start with a minimal, flat classification for the MVP. Deeper hierarchies are decided after real clinical data is understood (DF-01, T-24, T-25).
- **Not decided here:** Specific conditions and movement tests, detailed representations, and schemas remain TBD.
- **Reason:** A middle scope keeps clinical knowledge reusable (D-33) without over-engineering for future regions.
- **Trade-offs:** A broader Clinical Knowledge domain gives more reuse but more dependencies and version management complexity. A narrower one is simpler but leads to duplication across assessments.

### D-35: Interpretation rules live in the Clinical Knowledge domain

- **Status:** Confirmed (resolves former T-43).
- **Decision:**
  - Clinical interpretation rules (a finding supports, weakens, or leaves a condition inconclusive) are stored in the **Clinical Knowledge** domain. Each rule records the context in which it applies.
  - The **Assessment** domain only **references** these rules. An assessment cannot modify a shared rule inside its own definition. If an assessment needs a different interpretation, a new rule with its own context is added to Clinical Knowledge and reviewed.
  - Rules about progression stay in Assessment: decision trees, test and question selection, safety rules, completion, and result presentation (D-27, D-31).
- **Versioning:** Published assessments must keep using the rule versions they were published with (FR-AE-16, D-21). How the references are pinned is TBD (T-11). The options discussed are:
  - Pinning a whole knowledge base release
  - Pinning each rule version individually
  - A hybrid: the system collects the applicable rules automatically for a draft, reviewers confirm the list, and the list with rule versions is frozen at publication
- **Reasons:**
  - Each rule is defined, linked to evidence, and reviewed once, then reused (D-33).
  - Recording the applicable context reduces the risk of reusing context-dependent rules where they do not apply (D-33).
  - Updates to shared knowledge never silently change published assessments.
  - As more body regions are added, a single rule change could affect many assessments. Pinning keeps that change reviewed instead of automatic.
- **Trade-offs:**
  - Knowledge updates reach published assessments only after a new assessment version is created, reviewed, and published. This adds manual work that grows with the number of regions. Safety problems can still be stopped immediately (FR-AE-9).
  - Mitigations to consider in T-11: impact lookup ("which assessments use this rule version"), update notices, bulk draft creation, and possibly exempting changes with no clinical meaning (for example typo fixes) from re-pinning.
  - In the shoulder-only MVP there is one assessment, so this cost is expected to be small.
- **Alternatives considered:** Storing rules in each assessment (duplication, inconsistent interpretations, conflicts with D-33). Applying the latest shared rules automatically without pinning (unreviewed changes reach users, conflicts with FR-AE-16).

### D-36: One pain location per assessment

- **Status:** Confirmed (resolves former T-38). Date: 2026-11-24.
- **Decision:** The user selects exactly one pain location per assessment. The assessment and its result, including any rehabilitation guidance, relate to that one location.
- **Consequences:** The engine receives a single pain location. A user with pain in another location starts a separate assessment. Body side is not distinguished (D-38).
- **Reason:** The platform shows one rehabilitation guidance at a time.
- **History:** An earlier draft of this entry on the same day recorded multiple selection because of a misunderstanding. The owner corrected it before it was synced.

### D-37: English by default, designed for multiple languages

- **Status:** Confirmed (resolves former T-40). Date: 2026-11-24.
- **Decision:**
  - The default supported language is English.
  - The architecture must allow more languages to be added later without a redesign. This applies to the frontend UI text and to the assessment and educational content stored in the database.
- **Not decided here:** Which other languages are added and when, the frontend internationalization approach and library (a new dependency needs approval), and how translated content is represented and versioned (T-44). *Update 2026-12-13: D-97 adds Korean, with dictionaries for the UI and per-language fields for content. D-98 (2026-12-14) sets how the API serves translated content.*
- **Reason:** The audience is global (see requirements § 2).

### D-38: No left/right distinction; both sides highlight together

- **Status:** Confirmed (resolves former T-37). Date: 2026-11-24.
- **Decision:** The user does not choose between the left and right side. On the body map, hovering over a shoulder makes both shoulders active, and selecting it selects both together.
- **Consequences:** The engine does not receive a body side. Assessment content and rehabilitation guidance are not side-specific.
- **Reason:** No reason recorded.

### D-39: Rehabilitation exercise recommendations based on the assessment result

- **Status:** Confirmed (resolves former T-01). Date: 2026-11-24.
- **Decision:**
  - The MVP recommends rehabilitation exercises, shown as videos.
  - Recommendations come from the **assessment result**, which combines the selected pain location with the findings from safety screening and movement tests. They are never based on the pain location alone (FR-PL-1, FR-AE-13).
  - Recommendations stay at the general category level of the result (FR-AR-1, FR-AR-2). They are not personalized. Personalized rehabilitation guidance remains a Future item.
  - No exercises are recommended when safety concerns are found or when the result is inconclusive. In those cases the result points the user to professional care.
  - Rehabilitation exercises are reusable knowledge in the Clinical Knowledge domain (this extends D-34). Exercise videos are media in Content Management.
- **Not decided here:** The actual exercises, their videos, and how videos are produced and hosted. These are clinical content and wait for DF-01 and professional review (T-34).
- **Reason:** One assessment leads to one rehabilitation guidance (D-36). Basing it on the full result instead of the location alone follows the confirmed clinical safety requirements.

### D-40: Stateless server with browser storage for in-progress assessments

- **Status:** Confirmed (resolves former T-13; promotes W-01). Date: 2026-11-24.
- **Definition of stateless:** The server does not remember a user's assessment between requests. The browser sends everything the server needs with each request. The server evaluates it, returns the next step or the result, and keeps nothing.
- **Decision:**
  - **Server:** User answers, assessment sessions, results, and history are not stored in PostgreSQL. The database holds only shared content, rules, and media information.
  - **Browser:** The in-progress assessment (answers, progress, and the content version) is stored in the user's browser, so the user can continue after a refresh or after closing the tab.
  - ~~User registration and authentication remain out of MVP scope (D-12).~~ Amended by D-50: optional login exists, and logged-in users can save completed results on the server. The engine itself stays stateless, and anonymous use is unchanged.
  - Sensitive assessment data must not be persisted by accident through server logs or caching.
- **Consequences:**
  - Assessment data stays on the user's device. This keeps server-side privacy risk low, but anyone using the same browser could see it.
  - The stored progress includes the content version (FR-AE-8). If that version was disabled for safety (FR-AE-9), resuming must not continue with it.
  - There is no cross-device history and no server-side analytics of results.
- **Browser storage details:** decided in D-71.
- **Reason:** The owner chose browser storage over pure in-memory state so users can resume an assessment, while keeping the server stateless.

### D-41: Public educational content scope, storage, and disclaimers

- **Status:** Confirmed (resolves former T-35). Date: 2026-11-24.
- **Page types (MVP):**
  - Homepage
  - Body region information
  - Condition information
  - General education (for example posture, injury prevention, when to see a professional)
  - Information pages (for example about, disclaimer, privacy)
- **Not public:** There is no public exercise library. Rehabilitation exercise videos are shown only after an assessment is completed, as part of its result and rehabilitation guidance (D-39). They are not published as public, indexable pages. Without user accounts this is a navigation and indexing restriction, not access control.
- **Scope:** Content for every assessed region (D-91). Regions are added one at a time after the shoulder.
- **Linking:** The assessment result links to the rehabilitation information for that result. The rehabilitation information page is **not public**: it is part of the post-assessment flow and is not indexed. Information pages do not link into the assessment in the MVP. The entry point is the body map UI (click a region, then assess).
- **Storage:** Educational content is stored in PostgreSQL (Content Management domain) and can reuse Clinical Knowledge such as condition names. The Next.js Static Export reads it at build time. Changes need a rebuild and redeploy. The build-time pipeline is defined by D-90.
- **Disclaimers and positioning:**
  - Pages and results clearly state that the platform is not a medical diagnosis and that a professional opinion may be needed.
  - Product positioning (owner): the platform makes the kind of self-assessment guidance people find on YouTube or blogs more accessible and faster, in a structured form. It is not a doctor's diagnosis.
  - The existing rule still applies: clinical content is reviewed by qualified professionals before public release. Disclaimers do not replace that review.
- **Reason:** Start small with the shoulder, check the flow, then expand. DB storage was chosen so educational content can share clinical knowledge and the content workflow.

### D-42: Clinical finding structure

- **Status:** Confirmed (resolves former T-27). Date: 2026-11-24.
- **Decision:**
  - **Response format:** Users answer by choosing from fixed options, for example no pain, pain, cannot move fully, cannot perform, or not sure. No numerical scales.
  - **"Not sure" and "cannot perform"** are always offered. How the engine treats them is part of T-20.
  - **Observation plus test context:** Observation types (for example "pain") are a shared vocabulary. A finding is the combination of the test it came from and the observation. Interpretation rules refer to that combination (D-35).
  - **Additional attributes:** A finding can carry additional attributes, for example where it hurts or in which part of the movement. Which attributes are asked for each test is decided with the clinical content and still follows FR-UX-2 (ask only what is clinically necessary).
  - **Safety screening** responses are recorded with the same finding structure. Safety rules in Assessment evaluate them.
- **Reason:** Fixed options keep rules simple and avoid scoring. Additional attributes were chosen because they will be needed later and help a more accurate assessment.

### D-43: Movement test classification and required information

- **Status:** Confirmed (resolves the structure part of T-25). Date: 2026-11-24.
- **Decision:**
  - Tests are classified with flat tags, not a tree. In the MVP the only tag dimension is **body region**.
  - Every test must have: user instructions, a demonstration video (Content Management), its possible findings (D-42), and contraindications.
  - **Tests that are hard to do alone:** instead of recording a suitability value for every test, only tests that are hard to perform without help are marked. For a marked test, the user is not asked to perform it. The platform shows a message recommending that a professional perform this test. Which tests are marked is a professional review judgment (FR-AE-5).
  - Optional: required equipment or starting position.
  - Instructions are side-neutral, for example "use the arm that hurts" (D-38).
- **Still open:** Which tests are in the MVP (T-25, after DF-01).
- **Reason:** Clinician-administered tests may not work the same way in unsupervised self-assessment. The owner preferred marking only the hard tests and pointing users to a professional, over a suitability value on every test.

### D-44: Pain pattern and referred pain representation

- **Status:** Confirmed (resolves former T-26). Date: 2026-11-24.
- **Decision:**
  - **Pain location to condition:** a plain link only, with no strength or likelihood labels. Judgment comes from findings and rules, not from the link (FR-AE-13).
  - **Pain patterns** cover location only. Pain characteristics are not part of the pain pattern. (Attributes of test findings are covered by D-42.)
  - **Alternative sources:** a separate relationship records that pain at a location may come from another region or cause (FR-PL-4).
  - When an alternative source is possible, the assessment can recommend further tests that check whether that source is likely.
- **MVP flow for alternative sources:** The assessment of the selected region runs to the end, including its result and rehabilitation exercises (which still follow D-39). After that, the platform recommends looking into the related region or cause. It does not start a full assessment of another region in the MVP (D-11, FR-BM-4).
- **Post-launch review (T-47):** The owner wants to revisit this flow after launch.
- **Reason:** Plain links avoid unvalidated likelihoods. Checking alternative sources follows FR-PL-4.

### D-45: Condition classification

- **Status:** Confirmed (resolves the structure part of T-24). Date: 2026-11-24.
- **Decision:**
  - **Granularity:** general injury categories, matching FR-AR-1.
  - **Hierarchy:** flat in the MVP. A parent group can be added later if needed.
  - **Special outcomes** (inconclusive, referral for safety reasons, possible pain from elsewhere) are result types in the Assessment domain, not conditions.
  - Every condition has: a plain-language display name (translatable, D-37), an internal clinical name, a description linked to the public condition page (D-41), related pain locations (D-44), related rehabilitation exercises (D-39), contraindications, and evidence sources (representation D-84).
- **Future direction (owner):** After the platform is validated and physicians are involved, results may become more specific than general categories. This would require revisiting FR-AR-2 and is not part of the MVP.
- **Still open:** Which conditions are in the MVP (T-24, after DF-01).
- **Reason:** Category-level results follow the confirmed result requirements.

### D-46: Shared Clinical Knowledge Base architecture (conceptual)

- **Status:** Confirmed (resolves former T-29). Date: 2026-11-24. Conceptual only; no tables or schema.
- **Decision:**
  1. **One shared space with region tags:** All clinical knowledge lives in one shared space. Body regions are tags (an item can have several), not partitions.
  2. **Applicable context uses fixed fields:** The context of an interpretation rule (D-35) is expressed with a fixed set of fields, not free-form condition expressions. In the MVP the fields are body region and, when needed, pain location. More fields can be added later.
  3. **Each knowledge item is versioned and reviewed on its own:** Every knowledge item has its own version and its own Draft → Published → Archived status. This makes rule version pinning possible (D-35). The detailed mechanism is T-11.
  4. **Clinically meaningful relationships are knowledge items:** Pain location to condition links, alternative source links, and interpretation rules each have their own evidence, review, and version. Simple links (for example a test to its video) are plain links.
  5. **Shared, not copied:** Tests and conditions are shared as they are. Differences in meaning between regions are expressed through the context of interpretation rules. If a test procedure is different, it is a different test.
- **MVP principle:** The shared structure is in place, but only shoulder content is filled in. The only cross-region feature is the alternative source link (D-44).
- **Reason:** It addresses the design concerns in D-33: no per-region duplication, explicit context to prevent wrong reuse, per-item versions to prevent silent changes, and limited cross-region features to avoid over-engineering.

### D-47: Conceptual relationships between knowledge items

- **Status:** Confirmed (resolves former T-30). Date: 2026-11-25. Conceptual only; keys and association tables are part of T-03.
- **Decision:**
  - **Body region to pain location:** one-to-many. Each pain location belongs to exactly one region. Boundary cases are handled by alternative source links (D-44).
  - **Anatomical structures:** not used for engine judgment in the MVP. A condition may reference structures for its description only.
  - **Interpretation rule:** one rule uses exactly one finding (test plus observation, D-42) and affects exactly one condition. Combining several rules is the job of candidate evaluation (T-19).
  - **Many-to-many:** rehabilitation exercise to condition; contraindication to test and to exercise; evidence source to knowledge item.
  - Already confirmed and unchanged: pain location to condition and test to condition are many-to-many (D-29).
- **Possible extension:** Clinically, a combination of findings can matter more than one finding. If needed later, rules may be extended to combine findings. This would affect T-10 and review effort.
- **Reason:** Simple, reviewable relationships for the MVP. Proposed by Claude Code and accepted by the owner as recommended.

### D-48: How assessments reference clinical knowledge

- **Status:** Confirmed (resolves former T-31). Date: 2026-11-25.
- **Decision:**
  - **One assessment per body region** in the MVP (one shoulder assessment).
  - An assessment **directly references** interpretation rules and the movement tests it may present. Conditions and rehabilitation exercises are reached through the existing links.
  - Every knowledge item an assessment uses, directly or through links, is pinned to a version (FR-AE-16). How pinning works is T-11.
  - **Result text:** condition results reuse the condition's own display name and description (D-45). Only special outcome texts (inconclusive, safety referral, possible pain from elsewhere) are defined in Assessment.
- **Reason:** Short assessment definitions without duplicated content. Proposed by Claude Code and accepted by the owner as recommended.

### D-49: Knowledge version pinning, safety disabling, and publication rules

- **Status:** Confirmed (resolves former T-11). Date: 2026-11-25.
- **Decision:**
  - **Pinning (hybrid):** When an assessment draft is prepared, the system collects the applicable knowledge items automatically. Reviewers confirm the list. At publication, the list of items and their exact versions is frozen in the assessment version (D-35, D-46).
  - **Version numbers:** Knowledge items use semantic versioning: MAJOR.MINOR.PATCH.
    - **MAJOR:** the clinical meaning changes (for example a rule's direction or context, a test procedure, or a contraindication). Adopting it needs a new assessment version and review.
    - **MINOR:** content is added without changing meaning (for example a new evidence source or a fuller description). Adopted through a new assessment version.
    - **PATCH:** no change in meaning (for example a typo or wording polish). Published assessments follow PATCH updates automatically, under two conditions: a PATCH may change only user-facing text that the engine does not use for judgment, and a reviewer must confirm that the meaning is unchanged. Anything used by engine logic (rules, findings, context) can never change in a PATCH.
  - **Impact lookup:** A lookup shows which assessment versions use a given knowledge item version. It is available only in an admin interface. No automatic notifications or bulk tools in the MVP.
  - **Safety disabling:** "Disabled for safety" is a separate state from Archived. Archived means replaced; published assessments keep using their pinned version. Disabled means unsafe; every assessment version that uses the disabled item version is blocked immediately, including in-progress assessments resumed from browser storage (FR-AE-9, D-40).
  - **Publication rule:** An assessment version can be published only when every knowledge item version it uses is Published.
  - **Educational content (D-41)** uses the same Draft → Published → Archived flow. Builds use Published content only.
  - *Implemented by D-77 (2026-11-29), except automatic PATCH updates (T-56).*
- **Reason:** The hybrid keeps authoring simple while published assessments stay explicit and stable. A separate disabled state keeps safety stops immediate without blocking normal replacement. Semantic versioning was the owner's idea; automatic PATCH updates reduce re-publishing for typo fixes without changing engine behavior (FR-AE-16).

### D-50: Optional user login with saved assessment history

- **Status:** Confirmed. Date: 2026-11-25. Supersedes D-12 and amends D-40.
- **Decision:**
  - The MVP has **optional** user login. Every core feature (assessment, result, rehabilitation information) works without logging in.
  - **Logged-in users** can save completed assessment results on the server and view their past results later.
  - **Anonymous users** work exactly as in D-40: nothing is stored on the server, and the in-progress assessment lives in the browser.
  - The assessment engine stays stateless for every request. Saving a completed result is a separate step from running the assessment.
  - Screens and features may later be shown or hidden by login state with feature flags. Feature flags hide or show UI only; anything restricted must also be enforced by the backend.
- **Not decided here:**
  - T-49: Authentication method (own implementation or an external service; a new dependency or service needs approval) and what account data is collected.
  - T-50: Feature flag approach.
  - T-51: What exactly is saved (results only, or answers too), retention, deletion by the user, consent, and how the content version of a saved result is shown.
- **Consequences:**
  - The server stores health-related data for logged-in users. Health data is treated as sensitive in many jurisdictions, so the privacy, legal, and security work (T-02, T-14) becomes more important and must be finished before public release.
  - "Optional user accounts" and "previous assessment history" move from Future into the MVP. Personal profiles and personalized rehabilitation guidance stay Future.
- **Reason:** The owner chose this so that login has a clear benefit (seeing past results), over adding login with no features (option B) or deferring it (option A).

### D-51: Amazon Cognito for user authentication

- **Status:** Superseded by D-73 on 2026-11-26 (Django authentication with django-allauth replaces Cognito). Kept for history.
- **Decision:** User login (D-50) uses Amazon Cognito.
- **Notes:**
  - Cognito is an AWS service, consistent with D-05.
  - The frontend signs in on the client side, which works with the Static Export (no Next.js server).
  - FastAPI verifies the Cognito-issued token on every request that needs a logged-in user (for example saving or viewing history).
- **Account data:** email only (D-53).
- **Still open (T-49):** The frontend sign-in library and the backend token verification library (new dependencies need approval), and the Cognito region (relevant to T-02).
- **Reason:** The owner's choice.

### D-52: Saved assessment history for logged-in users

- **Status:** Confirmed (resolves most of T-51). Date: 2026-11-25.
- **Decision:**
  - **What is saved:** completed results only. Answers and in-progress data are never saved on the server.
  - A saved result stores structured references, not copied text: the result (condition or special outcome type), the assessment version, and the completion date. Because published content is immutable, the saved result can be shown again from that exact version.
  - **Retention:** saved results are deleted automatically one year after they were saved.
  - **User deletion:** users can delete any saved result at any time. Deleting the account deletes all of the user's saved results.
  - **Result ID:** each saved result gets a random, non-guessable ID (for example a UUID), not a user ID plus a counter. An ID built from the user ID and a counter would reveal the user ID and the number of assessments and would be easy to guess. Access is always checked against the logged-in user in the backend.
  - **Content version display:** assessment versions use MAJOR.MINOR.PATCH like knowledge items (D-49). A saved result shows the assessment name, version, and date, for example "Shoulder assessment v1.2.0, 2027-03-14". If that version was later disabled for safety, the saved result shows a notice.
- **Consent:** see D-53.
- **Reason:** Results only and a fixed retention keep the stored health data small. The owner proposed "userId_incrementnumber" for the version display and allowed Claude Code's recommendation instead; the recommendation separates the record ID from the content version for the reasons above.

### D-53: Login details: feature flags, account data, and consent

- **Status:** Confirmed (resolves former T-50 and T-51, and the account data part of T-49). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner as recommended.
- **Feature flags (T-50):** The backend keeps the list of flags (in the database or configuration) and serves it through an API. The frontend loads the flags at startup and shows or hides screens by login state. Any restricted feature is checked again by the backend with the same flag. No external flag service or new dependency in the MVP; a managed service can be considered later if the number of flags grows.
- **Account data (T-49):** Email only. *Amended by D-80: Google sign-in also stores the Google account ID that links the login.*
- **Consent (T-51):** Before a user saves a result for the first time, the platform asks for explicit consent, explaining that results are kept for one year and can be deleted at any time. A user who declines can still use every other feature; results are just not saved.
- **Consent wording (owner, 2026-12-02):** general wording until the privacy approach is decided (T-02): a saved result is health information; only the result is kept and used only to show it to the user; it is not shared or used for advertising; it is kept for one year; results or the whole account can be deleted at any time.
- **Reason:** Smallest amount of personal data, no new services, and flags that can change without a redeploy.

### D-54: Candidate condition evaluation

- **Status:** Confirmed (resolves former T-19). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner.
- **Decision:**
  - **Qualitative states, no scores:** Each candidate condition has a state from a fixed set: candidate (no decisive evidence yet), supported, weakened, or undetermined. No points, weights, or probabilities are calculated.
  - **Criteria as data:** The criteria for moving a condition between states are defined per condition in Clinical Knowledge, versioned and reviewed by professionals (D-20, D-35, D-46). The actual criteria are clinical content and wait for DF-01.
  - **Engine safeguard:** The engine never marks a condition as supported unless findings from at least two different movement tests support it, whatever the criteria data says (FR-AE-13).
  - **Conflicting evidence:** When a condition has both supporting and weakening findings, the condition's criteria decide. If the criteria do not cover the case, the condition is not moved to supported (conservative default).
  - **Several supported conditions:** The engine first tries further tests that can tell them apart (T-18). If more than one is still supported when the assessment ends, all are shown as possibilities, no rehabilitation exercises are shown, and the user is guided to professional care (D-36, D-39, FR-AR-6). When to stop trying is part of T-20.
  - **Display:** Users see only the qualitative state (for example "possible"). Counts of findings and internal evaluation details are never shown.
- **Reason:** Meets the confirmed rules against arbitrary scoring and unvalidated probabilities, keeps clinical criteria in reviewed data, and states uncertainty honestly.

### D-55: Next test selection

- **Status:** Confirmed (resolves former T-18). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Ordered list plus skipping:** Each assessment has a reviewed, data-defined order of tests (and questions). The engine follows that order and skips items that cannot change anything (D-26 combined approach).
  - **Skipping rule:** A test is skipped when no interpretation rule links it to any remaining candidate condition. The engine decides this from rule data only.
  - **Telling candidates apart:** When several conditions are supported (D-54), tests with rules for two or more of the supported conditions are presented first.
  - **Contraindications:** Before any test is presented, the engine checks its contraindications against the responses so far, including safety screening. A test whose contraindication applies is never presented (FR-AE-3). *Excluded from the MVP by the owner (2026-11-29, D-76) until reviewed criteria exist; the contraindication tables stay (D-74). See T-55.*
  - **Tests that are hard to do alone (D-43):** The user is not asked to perform the test. The platform recommends a professional, records the test as "not performed (professional recommended)", and repeats this note on the result screen. It produces no finding.
  - **Questions:** Questions produce findings (D-42) and are selected the same way. The order puts tests first; questions are included only when clinically necessary (FR-UX-2, FR-UX-3).
  - **Maximum number of tests:** Each assessment has a maximum number of tests as data. Reaching it hands over to the completion decision (T-20). This is a product setting for the user experience, not a clinical score. The value is set with the content.
- **Reason:** Reviewable, explainable progression that avoids unnecessary tests and keeps safety checks on every step.

### D-56: Assessment completion and result mapping

- **Status:** Confirmed (resolves former T-20). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner as recommended.
- **When to stop:** The assessment continues until nothing more can change. It stops when any of these is true: a safety concern is found; every remaining test would be skipped (D-55); the maximum number of tests is reached (D-55); or the user stops.
- **Result mapping at the end:**

  | Candidate states at the end | Result | Rehabilitation exercises |
  |---|---|---|
  | Exactly one supported | That condition category | Shown (D-39) |
  | Two or more supported | All shown as possibilities, with professional guidance | Not shown (D-54) |
  | None supported, and an alternative source link applies | Possible pain from elsewhere, with the related region recommended | Not shown |
  | None supported | Inconclusive | Not shown |
  | Stopped for a safety concern | Professional care guidance | Not shown |
  | Stopped by the user | No result | Not shown |

  If one condition is supported and an alternative source link also applies, the condition result and its rehabilitation come first, then the related region is recommended (D-44).
- **Uncertain responses:** "Not sure", "cannot perform", and "not performed (professional recommended)" neither support nor weaken a condition unless a rule says so. There is no numeric threshold for these responses. The result lists the tests that could not be confirmed as a limitation (FR-AR-6).
- **Inconclusive screen:** a plain-language reason (for example "your answers were not enough to narrow down the cause"), the list of tests that could not be confirmed, a recommendation to see a professional, and an option to start again. No rehabilitation exercises (D-39).
- **Interrupted or stopped assessments:**
  - Closing the tab or refreshing: the user can continue from browser storage (D-40). If the stored content version was disabled for safety, it does not continue (D-49).
  - Choosing to stop the assessment: it ends with no result. Because it is not a completed result, nothing is saved, even for logged-in users (D-52).
- **Reason:** Results are more reliable when remaining tests cannot change them, and the maximum test count keeps the assessment short.

### D-57: Engine data representation and rule interpreter

- **Status:** Confirmed (resolves former T-16, T-17, T-05, and T-10). Date: 2026-11-25. Conceptual; tables and columns are part of T-03. Proposed by Claude Code and accepted by the owner as recommended.
- **Decision tree (T-16):** The decision tree covers only the high-level stage flow (for example start, safety screening, test loop, result) and the conditions for moving between stages (for example "safety concern found → stop"). The order inside the test loop is handled by D-55. Stage types are a small fixed set known to the engine; how stages connect is defined by assessment data, so new regions need data, not code (FR-AE-6).
- **Rules (T-17):** All rules are structured records, not free-form expressions or code.
  - Interpretation rule: finding, condition, direction (supports, weakens, inconclusive), and context fields (D-35, D-46, D-47).
  - Condition criteria (D-54) and safety rules: each chooses one of a small set of rule types known to the engine and fills in its values (for example "at least N supporting findings from different tests and no weakening finding").
  - New rule types are added to the engine when needed. This is an engine capability, not clinical content.
- **Representation (T-05):** Relational by default for anything that needs integrity or querying: knowledge items, versions, links, and assessment references (D-47, D-48, D-49). JSONB only for small, variable payloads, such as finding attributes (D-42) and rule-type values. The backend validates JSONB content.
- **Interpreter (T-10):** A small interpreter written in Python. No rule engine library and no new dependency.
  - The engine core is a pure function: input = the pinned assessment version data plus the findings so far; output = candidate states, the next step, or the result.
  - The core does no database reads or writes. This keeps it deterministic (FR-AE-12), stateless (D-40), and easy to test.
  - Published content is immutable, so the server may cache it. User responses are never cached.
- **Reason:** Small, reviewable structures; no clinical logic in code (D-20); integrity where it matters; flexibility where it is cheap; no new dependencies.

### D-58: VS Code Dev Containers with Docker Compose for local development

- **Status:** Confirmed. Date: 2026-11-25. Supersedes D-16.
- **Decision:** The primary local development environment is **VS Code Dev Containers** backed by **Docker Compose**. Development of the frontend and the backend, and the local PostgreSQL database, run in containers.
  - npm (frontend) and uv (backend) remain the package managers, used inside the containers (D-08, D-09).
  - Production is unchanged: frontend on S3 + CloudFront without Docker (D-19), backend as a Docker container on EC2 (D-17), database on RDS without a container (D-06).
- **Not decided here (T-52):** The container layout (one workspace container with Node.js and Python, or separate containers per application), how Dev Container and Compose files are placed in the repository (related to T-08 and the root layout in D-22), whether running natively without containers stays allowed as a secondary option, and how the development backend image relates to the production backend image.
- **Reason:** No reason recorded.
- **Trade-offs (discussed before the decision):** Local and production environments become closer and setup is reproducible. Hot reload needs volume mounts, file syncing on macOS can be slower, and debugger setup takes extra configuration.

### D-59: Dev Container details

- **Status:** Confirmed (resolves former T-52). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Layout:** one workspace container with both Node.js and Python tooling, plus a PostgreSQL container, started by Docker Compose. The whole monorepo opens in one VS Code window.
  - **Location:** the Dev Container configuration and its Compose file live in `.devcontainer/` at the repository root. This adds one folder to the root layout in D-22.
  - **Supported workflow:** the Dev Container is the only officially supported local workflow. Running natively without containers is not documented or maintained.
  - **Images:** the development and production backend images are separate. The development image includes development tools and hot reload; the production image stays small. Both use the same Python version and the same uv dependency files to keep differences minimal.
- **Reason:** One window for the whole monorepo is the simplest VS Code setup, and one supported workflow means one set of docs and configuration to maintain.

### D-60: Remaining proposed technologies

- **Status:** Confirmed (resolves former T-41). Date: 2026-11-25. The owner accepted Claude Code's recommendation.
- **Confirmed for use from the start of coding:**
  - P-01 Tailwind CSS (frontend styling)
  - ~~P-02 SQLAlchemy (ORM), P-03 Alembic (migrations)~~: superseded by D-72 (Django ORM and migrations). P-04 Psycopg (PostgreSQL driver) stays.
  - P-16 OpenAPI (API contract; generated by Django Ninja since D-72)
  - P-17 TypeScript types generated from OpenAPI. The specific generator tool is a new dependency and is approved when it is introduced.
- **Confirmed as direction; installed and configured at deployment time:**
  - P-10 Amazon S3 (media storage), P-11 Nginx (reverse proxy), P-12 Amazon Route 53 (DNS), P-13 GitHub Actions (CI/CD), P-14 Amazon CloudWatch (monitoring), P-15 AWS Secrets Manager (secrets)
- **Still proposed:** P-19 Terraform (T-42) and P-24 SVG illustrations (T-22). (Update 2026-12-11: P-19 is superseded by D-96, the AWS CDK; P-24 was confirmed by D-63.)
- **Other tools:** Linters, formatters, and test tools are approved one by one when they are needed. (The Cognito libraries are no longer needed, D-73.)
- **Reason:** The first group is needed to start coding and to draft the schema. The second group is needed only for deployment, and all fit the AWS setup (D-05).

### D-61: Internal folder structure of `apps/web` and `apps/api`

- **Status:** Confirmed (resolves former T-08). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner as recommended.
- **Frontend (`apps/web`):**
  - Next.js **App Router**, compatible with Static Export (no server features).
  - Code under `src/`, organized **by feature** (`features/body-map`, `features/assessment`, `features/results`, `features/rehab`, `features/account`) with a `shared/` folder for common UI, generated API types, and utilities.
  - Routes under `src/app/[locale]/` from the start, with English only for now (D-37). Locale in the URL avoids changing URLs when languages are added. This does not decide the i18n library (T-44; decided by D-97: no library, Next.js dictionaries).
  - Two route groups: `(public)` for SSG pages that are indexed (home, shoulder information, condition information, general education, information pages) and `(app)` for CSR pages that are not indexed (assessment, result, non-public rehabilitation information, history, account).
  - Admin pages are not included; the owner will design them (T-48).
- **Backend (`apps/api`), modular monolith:** (Amended by D-72: the same modules are Django apps; see D-72 for the layout.)
  - Modules under `app/`: `core` (settings, database connection, shared security), `anatomy`, `clinical_knowledge`, `assessment` (including the pure engine core, D-57), `content` (versions, publication, safety disabling, media, educational content), and `accounts` (Cognito token checks, saved history, feature flags).
  - Each module uses the same parts: API routes, Pydantic schemas, SQLAlchemy models, and service logic.
  - **Module boundary:** a module never uses another module's database models directly. It calls that module's service functions.
  - Tests in `apps/api/tests/`. Migrations in `apps/api/alembic/` with one migration history.
  - Production Dockerfile at `apps/api/Dockerfile`. The development container definition lives in `.devcontainer/` (D-59).
- **Reason:** Feature folders keep related code together; the `[locale]` segment protects SEO when languages are added; backend modules follow the confirmed logical domains (D-27).

### D-62: Runtime versions

- **Status:** Confirmed. Date: 2026-11-25.
- **Decision:** Use the current stable versions: **Node.js 26** (Active LTS since 2026-10-28) and **Python 3.15** (stable since 2026-10-09). The exact patch versions are pinned when the Dev Container is set up (D-59).
- **Note:** Python 3.15 is recent. If a confirmed library (D-60) does not support it yet, report it to the owner before falling back to Python 3.14.
- **Reason:** The owner asked for the current stable versions.

### D-63: Interactive body map implementation (SVG)

- **Status:** Confirmed (resolves former T-22; confirms P-24). Date: 2026-11-25. Proposed by Claude Code and accepted by the owner.
- **Decision:**
  - **Inline SVG as React components.** Each selectable area is a DOM element, so click, hover, keyboard, and screen readers work natively, and the map scales cleanly. Not an image map, canvas, or 3D.
  - **Artwork separated from hit areas.** The SVG has a decorative artwork layer (not clickable) and a separate layer of simple, large, transparent hit areas. This keeps areas easy to tap (FR-BM-5) and no finer than needed (FR-BM-6), and lets the artwork change (T-36) without changing the hit areas.
  - **Both shoulders together (D-38):** left and right shapes share one key, so hovering or selecting one highlights both.
  - **Accessibility:** areas are reachable with Tab and selectable with Enter or Space, and each has a readable name. On touch screens, the first tap highlights an area and a second tap or a confirm button selects it. The conformance level is WCAG 2.2 AA (D-93).
  - **Keys match the backend:** each hit area's key equals the pain location key in the Anatomy domain. The frontend only sends the selected key; the backend decides what it means.
  - **Location of the SVG (MVP):** the SVG lives in `apps/web`. Moving it to Content Management media (served at build time) is considered when more regions are added.
  - **Placeholder first:** until illustrations are acquired (T-34, Deferred) and the style is chosen (T-36), the map uses simple placeholder shapes.
- **Reason:** Native interactivity and accessibility, clean scaling, and the simplest start for a shoulder-only MVP.

### D-64: Front and back views shown together; one body type

- **Status:** Confirmed. Date: 2026-11-25.
- **Decision:**
  - The whole-body map shows the **front and back views side by side from the start**. There is no front/back toggle.
  - There is **one body type**. No male/female toggle.
  - At the region step, a region's areas are highlighted together across both views (for example, hovering over a shoulder in the front view also highlights the shoulders in the back view), consistent with D-38.
- **Reference:** The owner shared a reference image (for reference only, see D-65) showing a simplified muscular figure in front and back views side by side, with flat gray muscle regions outlined in white on a dark background. MuscleWiki was named as a general interaction reference. Only interaction patterns are taken as reference; no third-party artwork is copied (T-34, T-36).
- **Reason:** Back-of-shoulder pain must be selectable without an extra step. One body type keeps illustration work small.

### D-65: Illustration style direction

- **Status:** Confirmed (resolves former T-36). Date: 2026-11-25.
- **Decision:** The body illustrations follow the style of the owner's reference image: a dark background, a simplified muscular figure, flat gray muscle regions, and white outlines, with front and back views side by side (D-64).
- **Reference only:** The reference image is not used as artwork and must not be reproduced exactly. Our own illustrations are made in this style. The final artwork is still acquired later (T-34, Deferred); until then, placeholder shapes in this style are used.
- **Interaction note:** The figure is drawn with muscle regions, but users select regions and pain areas, never individual muscles (FR-BM-6, D-28). Hit areas stay separate from the artwork (D-63).
- **Current artwork:** Open-Muscle-Map geometry styled in this direction (D-69). It replaced an earlier placeholder drawn in code.
- **Reason:** The owner chose this reference as the direction.

### D-66: PostgreSQL 18 and pinned development images

- **Status:** Confirmed. Date: 2026-11-26.
- **Decision:**
  - PostgreSQL **18**, the newest major version supported by Amazon RDS, for local development and production.
  - Development workspace image (`.devcontainer/Dockerfile`): `python:3.15.2-slim-trixie`, Node.js from `node:26.13.1-trixie-slim`, uv from `ghcr.io/astral-sh/uv:0.13.10`, and a non-root `vscode` user.
  - The local database image is pinned to the major version (`postgres:18`).
  - Local database credentials live in `.devcontainer/.env` (ignored by git). Only `.devcontainer/.env.example` is committed.
- **Reason:** Local development should match the production major version (D-06). The owner asked for current stable versions (D-62).

### D-67: `apps/web` initialization settings

- **Status:** Confirmed. Date: 2026-11-26. The owner approved creating the app with create-next-app defaults.
- **Decision:**
  - Created with create-next-app: **Next.js 16.4.6**, React 19.3.0, TypeScript, App Router, Tailwind CSS 4.3.3, ESLint 9 with `eslint-config-next`, `src/` directory, import alias `@/*`, Turbopack.
  - `output: "export"` (D-02) and `trailingSlash: true`, so every page is written as `<path>/index.html`, which works on S3 + CloudFront without rewrite rules.
  - `cacheComponents` and `partialPrefetching`, enabled by default in this Next.js version, are **turned off**. They rely on Partial Prerendering, which needs a server; the build fails with them in export mode.
  - The root layout is `src/app/[locale]/layout.tsx` with `generateStaticParams` returning the supported locales (`src/shared/i18n/locales.ts`, English only).
  - `/` is a tiny page in `src/app/(root)/` that sends the browser to `/en/` with a meta refresh, because Static Export cannot use server redirects. A hosting-level redirect may replace it (T-09, T-15).
  - Pages in the `(app)` group set `robots: noindex, nofollow` (D-41).
- **Reason:** Follows D-02, D-37, D-41, D-60, D-61, and the Next.js 16 internationalization guide bundled with the package.

### D-68: Commission the body illustrations from an illustrator

- **Status:** Superseded by D-69 on 2026-11-26 (the owner chose a free licensed source instead of commissioning). Kept for history.
- **Decision:** The body illustrations (whole-body front and back, and the closer shoulder views) are commissioned from an illustrator. They must be **anatomically correct** for the superficial muscles they show, especially around the shoulder, while staying simplified (D-28) and following the style direction (D-65).
- **Why:** The current placeholder artwork is not anatomically accurate (for example, the back of the shoulder lacks the muscles over the shoulder blade). The owner chose an illustrator over redrawing it in code or using a licensed stock illustration.
- **Not decided here:** Who the illustrator is, the budget and schedule, the license and ownership terms, and who checks anatomical accuracy (T-06). The illustration brief is prepared separately.
- **Unchanged:** Users still select regions and pain areas, never individual muscles (FR-BM-6). Hit areas stay separate from the artwork (D-63), so the new artwork replaces only the artwork layer.

### D-69: Body artwork from Open-Muscle-Map (MIT)

- **Status:** Confirmed. Date: 2026-11-26. Supersedes D-68. Resolves the body illustration part of T-34.
- **Decision:**
  - The body artwork uses the male front and back map of **Open-Muscle-Map** (MIT License), commit `df85e6c6cfecb14f66fd0b39a8d409a417cc6407`. Only the shape geometry and muscle ids are used (`apps/web/src/features/body-map/anatomy/male-shapes.ts`); the app applies its own style (D-65). The MIT notice is in `apps/web/THIRD_PARTY_NOTICES.md`. It is a copied asset, not an npm dependency.
  - **MVP focus is the shoulder.** On the whole-body map, the "shoulder" region is the anterior, lateral, and posterior deltoid shapes on both sides of both views. Other muscles are shown as artwork only.
  - The closer shoulder view crops the same artwork. Its clickable areas follow the artwork's own shapes (owner's request, 2026-11-26), with plain location names, never muscle names (FR-BM-6, FR-PL-1): front of the shoulder (anterior deltoid shape), outer shoulder (lateral deltoid), back of the shoulder (posterior deltoid), shoulder blade (posterior rotator cuff shape), and top of the shoulder toward the neck (upper trapezius). This list is **pending clinical review** (DF-01); it is a starting point, not a clinical definition.
  - **Neck (D-91, owner 2026-12-03):** the artwork has no shapes for the back of the neck, so the app adds three simplified areas of its own in the same style (`anatomy/app-shapes.ts`, not Open-Muscle-Map): back of the neck middle, and one area on each side. "Where the neck meets the shoulder" uses the upper trapezius shape, which the shoulder region also offers as "top of the shoulder" in its own closer view. On the whole-body map, the neck region is the new neck shapes, the upper trapezius, and the sternocleidomastoid. Also pending clinical review.
  - **Lower back (D-91, 2026-12-03):** "Low back" uses the two erector spinae shapes and "Buttock" the gluteus maximus shapes. The draft had "Low back, middle" and "one side"; the gap between the two erector spinae shapes is too narrow to tap, so they were joined into one location (the location never changes the result). On the whole-body map only the erector spinae shapes open the region, so the buttock stays free for a later hip region. Also pending clinical review.
  - **Knee (D-91, 2026-12-03):** pain locations use the drawing's kneecap (front of the knee), kneecap tendon (just below the kneecap), and back-of-knee shapes; one knee per view, as for the shoulder.
  - **Elbow (D-91, 2026-12-03):** the drawing has no elbow joint shape, so the forearm extensor shape (back view) stands for the outside of the elbow and the forearm flexor shape (front view) for the inside; one arm per view. A later wrist and hand region may need its own shapes.
  - **Hip (D-91, 2026-12-03):** "Outside of the hip" uses the tensor fasciae latae (front) and gluteus medius (back) shapes, "Groin" the iliopsoas shape; the gluteus maximus stays with the lower back's "Buttock"; one hip per view.
  - **Ankle and foot (D-91, 2026-12-03):** the drawing has no foot shapes, so the app adds a heel shape of its own (back view, `anatomy/app-shapes.ts`); "Back of the ankle" uses the Achilles tendon shape; one foot per view.
  - **Wrist and hand (D-91, 2026-12-03):** the drawing has no hand shapes, so the app adds a thumb-side wrist shape and a palm shape for both hands (front view, `anatomy/app-shapes.ts`).
- **Accuracy:** The upstream author describes the artwork as a schematic fitness diagram, not a dissection-grade atlas, and publishes a per-muscle verification table. Around the shoulder: trapezius, latissimus dorsi, and triceps are marked source-backed; the posterior rotator cuff (infraspinatus and teres minor) partly verified; the deltoids, pectoralis major, and biceps "likely" (standard anatomy). This is accepted for the MVP. A professional check before public release is recommended (T-06).
- **Reference images:** The owner's reference image is MuscleWiki artwork. It is used only as a reference for layout and mood and is not copied.
- **Candidates considered:** Wikimedia "Muscles front and back" (CC BY-SA 4.0: share-alike obligations and a very different style), muscle-graph and MuscleMap (MIT, but path data embedded in code).
- **Reason:** The owner wanted a free, anatomically grounded source with the shoulder as the MVP focus, and preferred it over commissioning (D-68).

### D-70: Assessment progression API contract and error handling

- **Status:** Confirmed. Date: 2026-11-26. Resolves the assessment progression part of T-04. Login, saved history, rehabilitation, and educational content endpoints are still open.
- **Endpoints (REST, JSON):**
  - `GET /api/v1/assessments/{region}/current` returns the published version (`MAJOR.MINOR.PATCH`) and the selectable pain locations as `{ key, label }`. The frontend keeps only the mapping from keys to drawing shapes.
  - `POST /api/v1/assessments/{region}/versions/{version}/next` takes the selected pain location and **all responses so far** (`{ itemKey, answer, attributes? }`), and returns exactly one next step.
- **Next step types:**
  - `question`: key, text, options.
  - `test`: key, title, instructions, video URL, options (always including "not sure" and "cannot perform", D-42), and `hardToDoAlone` (D-43).
  - `result`: outcome `condition`, `multiple`, `elsewhere`, or `inconclusive` (D-56), with details.
  - `safety_stop`: message and guidance.
- **Principles:** Stateless; the server re-validates the whole response list on every call (D-40). The version chosen at the start is sent to the end (FR-AE-8). Same input, same output (FR-AE-12).
- **Errors:** One error format (RFC 9457 Problem Details) with a machine-readable `code`. Error bodies and logs never include user answers.

  | Situation | Response | Frontend |
  |---|---|---|
  | Version disabled for safety (D-49) | `410`, `version_disabled` | Clear stored progress, explain, offer a restart. Never continue or move answers to another version. |
  | Version archived (replaced, not unsafe) | Normal `200` | Continue with the pinned version. |
  | Assessment or version not found | `404`, `assessment_not_found` | Clear progress, back to the body map. |
  | Invalid request (unknown keys, disallowed answers, answers to items the engine would not ask) | `422`, `invalid_responses` | Clear progress, restart with a short note. |
  | Server error or network failure | `5xx` or no response | Keep progress, offer "Try again". |
  | Too many requests | `429` | Retry later. Details in T-14. |

- **Development mock:** Until the backend exists, the frontend uses a mock that follows this contract with clearly marked placeholder content and a fixed script. It is used only in development and contains no clinical logic.
- **Reason:** A shared contract lets the owner build the backend and Claude Code build the frontend independently.

### D-71: Browser storage of in-progress assessments

- **Status:** Confirmed (resolves former T-45). Date: 2026-11-26. Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Where:** `localStorage`, so progress survives closing the tab (D-40).
  - **What:** only the in-progress assessment: region, chosen pain location, assessment version, and the responses so far. Results are never stored in the browser; saving results is only for logged-in users on the server (D-52).
  - **Retention:** deleted automatically 24 hours after the last progress.
  - **Clearing:** cleared when the assessment ends (result or safety stop), when the user starts over, and when the API says to restart (D-70).
  - **Resume:** when stored progress exists, the user is asked whether to continue or start over (shared devices).
  - **Notice:** the assessment screens say that progress is kept only on this device and deleted after 24 hours.
  - **Back navigation:** each step adds a browser history entry (`?step=N`), so the browser back button and the Previous button behave the same.
- **Reason:** Resuming after a refresh without any server-side storage, while limiting exposure on shared devices.
- **Amended by D-83:** to save a result after logging in, the completed result's inputs are kept in `sessionStorage` of the same tab for at most 1 hour.

### D-72: Django with Django Ninja for the backend

- **Status:** Confirmed. Date: 2026-11-26. Supersedes D-03 (framework) and the SQLAlchemy/Alembic part of D-60. Amends the backend part of D-61.
- **Decision:**
  - The backend is **Django** with **Django Ninja** for the REST API. It stays one deployable modular monolith (D-15) that owns all business logic and database access.
  - **ORM and migrations:** Django ORM and Django migrations. **Psycopg** stays the PostgreSQL driver. **uv** stays the package manager (D-09).
  - **Admin:** Django Admin is the starting point for content management (T-48): authoring, review, publication, safety disabling, and impact lookup. Admin users use Django's built-in authentication and permissions.
  - **API:** Django Ninja uses Pydantic schemas and generates OpenAPI, so the progression contract (D-70) and the generated frontend types (D-60) are unchanged.
  - **Layout (replaces the backend part of D-61):**

    ```text
    apps/api/
    ├── pyproject.toml, uv.lock
    ├── manage.py
    ├── config/              # Django project: settings, root URLs, WSGI/ASGI
    ├── core/                # shared helpers, no models
    ├── anatomy/             # Django apps, one per module
    ├── clinical_knowledge/
    ├── assessment/          # includes engine/ (pure function core, D-57)
    ├── content/
    ├── accounts/
    └── Dockerfile           # production image (later)
    ```

    Each app has `models.py`, `admin.py`, `api.py` (Ninja router), `schemas.py`, `services.py`, `migrations/`, and `tests/`.
  - **Module boundary (updated):** models may reference models in other apps with foreign keys, because relational integrity needs them (D-57). Business logic in one app never queries another app's models directly; it calls that app's `services.py`.
  - **Settings** are read from environment variables with Python's standard library (no extra settings package).
- **Unchanged:** stateless engine (D-40), engine design (D-54 to D-57), versioning (D-49), API contract (D-70), PostgreSQL, Docker on EC2, Dev Container.
- **Reason:** The backend is mostly a versioned, reviewed content system plus a small API. Django Admin, the ORM, and automatic migrations cover the largest part of the work with little custom code. Learning FastAPI is no longer a goal (owner, 2026-11-26). Django Ninja keeps the FastAPI-like API style.
- **Trade-offs:** Django is heavier and more opinionated. The Django ORM is synchronous by default, which is fine for this workload.

### D-73: Django authentication with django-allauth for optional login

- **Status:** Confirmed. Date: 2026-11-26. Supersedes D-51 (Amazon Cognito). Resolves T-49.
- **Decision:**
  - Optional end-user login (D-50) uses **Django's authentication** with **django-allauth** for email sign-up, email verification, and password reset. Accounts still collect **email only** (D-53).
  - Admin users and end users live in the same Django user system, separated by permissions.
  - Saved history (D-52), consent (D-53), and feature flags (D-53) are unchanged.
- **Our responsibilities (instead of AWS):**
  - Passwords are stored in our database, hashed by Django. Login protection such as rate limiting is part of T-14.
  - Sending verification and password reset emails needs an email service (T-53).
  - Django's login uses cookies. Serving the frontend and the API under the same domain (for example `/api` routed through CloudFront) keeps this simple (T-09, T-54).
- **Reason:** One system for users, admins, and permissions removes the Cognito integration and token verification work (T-49). Email-only optional login is well covered by django-allauth.

### D-74: First database schema draft

- **Status:** Confirmed as a draft. Date: 2026-11-26. Implements the first part of T-03; the final schema waits for real clinical data (DF-01). Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Typed tables per kind of knowledge**, not one generic table. Django Admin gets a suitable form for each kind, and the database keeps strong integrity (D-57).
  - **Identity plus version tables** for every clinical knowledge item (D-46, D-49), for example `Condition` and `ConditionVersion`. The identity holds only a stable key. The version holds the content, `major`/`minor`/`patch` as three integer columns, and a status (draft, published, archived, disabled). Non-draft versions cannot be edited; only their status can change.
  - **Rules and links point to identities**, not versions. The assessment version pins the exact knowledge versions it uses with many-to-many relations (D-48, D-49), which also gives the impact lookup.
  - **Anatomy** (`BodyRegion`, `PainLocation`) has no versions; keys are stable.
  - **Stage flow (D-57), MVP form:** an ordered step list with a stage (safety or test) plus safety stop rules, instead of generic decision tree tables. Tree tables are added if branching becomes more complex.
  - **Later:** evidence sources (added by D-84), educational content (D-41), translations (D-97, D-98), and account tables (D-52, D-53).
- **Tables:**
  - `anatomy`: BodyRegion, PainLocation.
  - `clinical_knowledge`: Condition, MovementTest, ObservationType (no versions), InterpretationRule, PainLocationLink, AlternativeSourceLink, Contraindication, Exercise, each with a version table except ObservationType.
  - `assessment`: AssessmentDefinition (one per region), AssessmentVersion (max tests, offered pain locations, pinned knowledge versions), AssessmentQuestion, AssessmentStep, SafetyRule, ResultText.
  - `content`: MediaAsset.

### D-75: CORS with django-cors-headers

- **Status:** Confirmed. Date: 2026-11-26. Chosen by the owner over a small custom middleware.
- **Decision:** The API allows cross-origin calls from the static frontend with **django-cors-headers**, only for `/api/` paths. Allowed origins come from the `DJANGO_CORS_ALLOWED_ORIGINS` environment variable; in development (`DJANGO_DEBUG=1`) the default is `http://localhost:3000`. Production origins are set with the domain setup (T-09, T-54). *Since D-78, production uses one domain and needs no CORS origin; CORS is for development only.*
- **Reason:** The standard, maintained package covers every CORS case, including the preflight requests the JSON `POST` needs.

### D-76: Contraindications excluded from the MVP

- **Status:** Confirmed. Date: 2026-11-29. Decided by the owner.
- **Context:** Contraindication checks (D-55) need clinical criteria: which responses make which test or exercise unsafe. These criteria are clinical content. They cannot be set by Claude Code or the owner, and no source or reviewer exists yet (DF-01, T-06).
- **Decision:**
  - Contraindication checks are **not part of the MVP**. They are added when reviewed criteria are available.
  - The `Contraindication` tables and the `AssessmentVersion.contraindications` relation stay in the schema (D-74) but are hidden from Django Admin. The engine and the frontend do not use them.
  - How a contraindication is triggered stays open (T-55).
- **Consequences:**
  - Mandatory safety screening and safety stops (D-56) are unchanged and still run before any test.
  - Tests that are hard to do alone (D-43) remain the way to keep risky tests from being performed by the user.
  - Before public release, the owner must confirm with the clinical reviewers (T-06) whether the MVP can launch without contraindication checks.

### D-77: Publication flow implementation

- **Status:** Confirmed. Date: 2026-11-29. Implements D-49 except automatic PATCH updates (T-56). Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Safety disabling:** An assessment version is blocked (`410 version_disabled`, D-70) when it is disabled itself or when any knowledge version it pins is disabled, including assessments already in progress. The "current" lookup returns the highest published version that is not blocked.
  - **Collect knowledge (Django Admin action on a draft):** For each kind of knowledge item tagged with the assessment's region (D-46), the latest published version is pinned. It replaces the draft's pinned lists; reviewers then confirm or adjust them. Contraindications are not collected (D-76).
  - **Publish (Django Admin action on a draft):** The status of a draft cannot be changed by hand; only this action publishes it. Publication is refused, with a list of reasons, when:
    - a pinned knowledge version is not published, or one knowledge item is pinned more than once;
    - the version number is not higher than every released version of the same assessment;
    - there are no pain locations, no safety screening questions, or no test steps;
    - the content check used by the engine (`build_snapshot`) fails.
  - On success the version gets `published_at`, and the previously published version becomes archived. In-progress assessments on it continue (D-70).
  - **No return to draft:** A released version can never go back to draft. `published_at` and `disabled_at` are set automatically.
  - **Impact lookup:** Each knowledge version's admin page lists the assessment versions that pin it, read-only.
- **Reason:** D-49's rules were stated but not enforced: any status could be set by hand, and a disabled knowledge item did not block the assessments that used it. The checks cover structure and integrity only, not clinical content.

### D-78: Production API on the frontend's domain through CloudFront

- **Status:** Confirmed (resolves T-09). Date: 2026-11-29. Proposed by Claude Code and accepted by the owner as recommended. The real domain name, certificates (ACM), and Route 53 records are set up with deployment (T-15).
- **Decision:**
  - **One domain, split by path.** One CloudFront distribution serves the site. The default behavior goes to S3 (Static Export, D-19). `/api/*` and `/admin/*` go to the backend on EC2 through Nginx (D-60).
  - **CloudFront behaviors for `/api/*` and `/admin/*`:** caching disabled; all HTTP methods allowed; all viewer headers (including Host), cookies, and query strings forwarded to the origin; HTTP redirected to HTTPS. Responses are never cached, which also keeps assessment data out of caches.
  - **Response headers policy:** CloudFront adds HSTS for the whole site.
  - **Origin access:** CloudFront reaches EC2 through **CloudFront VPC origins**. EC2 has no public IP and accepts traffic only from CloudFront, so no origin certificate or load balancer is needed. The exact setup is checked against the AWS documentation at deployment. Fallback: a public EC2 that allows only CloudFront's IP ranges, with its own certificate on Nginx.
  - **Nginx** sets `X-Forwarded-Proto` from CloudFront's `CloudFront-Forwarded-Proto` header, overwriting any value from the client. It serves Django's collected static files.
  - **Django (production, `DJANGO_DEBUG` not `1`):** trusts `X-Forwarded-Proto` for HTTPS; session and CSRF cookies are `Secure`; `DJANGO_ALLOWED_HOSTS` is the public domain; no CORS origin is allowed by default; `DJANGO_CSRF_TRUSTED_ORIGINS` is available but not needed when Host is forwarded. HTTPS redirect and HSTS are left to CloudFront, so those two deploy checks are silenced in settings with that reason.
  - **Static files:** Django's static files (Django Admin) are served under `/api/static/`, so the `/api/*` behavior covers them.
  - **Frontend:** a production build calls the API with same-origin paths (`/api/v1/...`). `NEXT_PUBLIC_API_BASE_URL` is used in development only (D-70); CORS (D-75) is for development only.
- **Reason:** One origin for the browser means Django's default session cookies and CSRF work without cross-origin setup (D-73, T-54), JSON `POST` requests need no CORS preflight, and the backend is not exposed to the internet. Option B (`api.` subdomain to EC2) was simpler infrastructure but needed credentialed CORS, cross-origin CSRF settings, a preflight on every step, and a publicly exposed backend.

### D-79: Login screens in Next.js with allauth's headless API

- **Status:** Confirmed (resolves T-54). Date: 2026-11-30. Proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Screens:** The Next.js frontend draws every end-user account screen (login, sign-up, email verification, password reset). It calls **django-allauth's headless API**, which is part of the installed django-allauth package (no new dependency). allauth's own HTML pages are turned off (`HEADLESS_ONLY`). Django Admin keeps its own login.
  - **Browser mode only:** session cookie plus CSRF token, no JWT. The frontend reads the `csrftoken` cookie and sends it in the `X-CSRFToken` header on every state-changing request. The assessment API (D-70) does not use the session and needs no token.
  - **Path:** `/api/auth/browser/v1/...`, inside the `/api/*` route (D-78).
  - **Email links** open frontend pages, with the key as a query parameter because Static Export cannot prerender a page per key: `/en/account/verify-email/?key=…`, `/en/account/reset-password/`, `/en/account/reset-password/key/?key=…`, `/en/account/signup/`. In production the links use the request's domain; in development `DJANGO_FRONTEND_URL` (default `http://localhost:3000`). Links use the locale of the request (D-98).
  - **Development:** the frontend runs on another port, so CORS allows credentials and `http://localhost:3000` is a trusted CSRF origin by default (D-75).
  - **Email verification** is mandatory (D-73). Verifying logs the user in automatically, but only in the browser session that signed up (owner's choice); a link opened elsewhere verifies the email without logging in.
- **Frontend screens (2026-11-30, owner's choices):**
  - Pages under `/{locale}/account/`: log in, sign up (one password field with a Show button), verify email, reset password (request and new password), and a minimal account page (email and log out). All are not indexed.
  - One entry point: a small link at the top right of every app page ("Log in", or the user's email linking to the account page).
  - After logging in, the user returns to the page they came from (`?next=`, same-site paths only); otherwise to the account page. The return path survives the verification email in `localStorage`, as a convenience only.
  - The password reset request shows the same text whether or not an account exists.
  - allauth cannot resend a verification link on request; logging in again with an unverified address sends a new one (rate limited).
- **Not in this step:** saved results and account deletion (D-52), consent (D-53), and feature flags (D-53). The email service stays open (T-53); development prints emails to the console.

### D-80: Sign in with Google

- **Status:** Confirmed. Date: 2026-11-30. The owner approved the new dependency and accepted the recommendations below.
- **Decision:**
  - **Dependency:** `django-allauth[socialaccount]`, which adds `oauthlib`, `requests`, and `pyjwt[crypto]`.
  - **Flow:** "Continue with Google" on the log-in and sign-up screens starts allauth's headless provider flow (a form POST with the CSRF token to `/api/auth/browser/v1/auth/provider/redirect`). Google returns to `/api/accounts/google/login/callback/` (inside `/api/*`, D-78), and the backend sends the user to `/{locale}/account/google/`, which reads the session and returns to the earlier page. Errors come back as `?error=`.
  - **Credentials:** `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` come from the environment and are never committed. Without them, the backend does not offer Google and the button is hidden.
  - **Data (amends D-53):** only the `openid` and `email` scopes, so Google sends no name or picture. Stored: the user's email (as for email accounts) and the Google account ID that links the login. Of the provider data, only `sub`, `email`, and `email_verified` are kept. OAuth tokens are not stored.
  - **Same email:** a Google login whose verified email already has an account logs into that account and links Google to it. allauth removes a password set by someone who never verified that email, so an unverified sign-up cannot take the account over.
  - Google accounts need no verification email, because Google has verified the address.
- **Before public release:** the privacy policy names Google as a sign-in option (T-02), Google's OAuth consent screen is published, and the button follows Google's sign-in branding guidelines.
- **Reason:** A common, low-effort way to sign in, using the existing allauth setup and the same session cookies (D-79).

### D-81: Staff accounts never sign in through Google

- **Status:** Confirmed. Date: 2026-11-30. Fix for a problem found in development testing of D-80.
- **Problem:** Admins and end users share one user system (D-73). A Google login whose email matched the development superuser was linked to that account (D-80 "same email" rule). Because `createsuperuser` does not mark the email as verified for allauth, allauth's takeover protection removed the superuser's password and asked for email verification. Finishing that verification would have logged in as the superuser from the end-user screens.
- **Decision:** A Google login that resolves to a staff account (`is_staff`) is refused before anything is changed (`accounts.adapters.SocialAccountAdapter.pre_social_login`). This covers both a match by email and an existing Google link. Staff sign in only through Django Admin with a password. The frontend shows the general Google error.
- **Reason:** Staff accounts can change clinical content in Django Admin. An end-user sign-in path must never lead into them.

### D-82: Clinical content is built from published sources and reviewed by a professional

- **Status:** Confirmed. Date: 2026-11-30. The owner started the DF-01 discussion and chose the recommended approach. Puts P-21 and P-22 into practice for the shoulder MVP.
- **Context:** The owner prefers building the clinical content from published material instead of having professionals write it, because professionals learn from the same books and literature.
- **Decision:**
  - **Sources:** Clinical content is compiled from published sources in the priority order of P-21: clinical practice guidelines and care pathways, then systematic reviews, then individual studies, then textbooks (facts only). Physiopedia and similar wikis are background reading only.
  - **Commercial use assumed:** Rehavelis may become a paid service. Text, tables, and figures are reused only from sources whose license allows commercial use (for example CC BY), with attribution. From all other sources only facts are used, written in our own words and cited. Sources whose terms forbid commercial use without a licence are not used. Test and exercise media are produced by us (T-34).
  - **Traceability:** Every knowledge item and rule records the sources it is based on (P-22). How this is stored is D-84.
  - **Review, not authoring:** A qualified professional reviews the compiled content before public release instead of writing it. Who reviews and how is T-06. *Amended by D-89: not part of MVP development; still required before public release.*
  - **First step:** A source survey: [clinical-sources.md](clinical-sources.md). Clinical content is extracted only after the owner reviews the survey. Storage is decided by D-84.
- **Reason:** Published sources make the content traceable and cut the professional's work to a review. The review stays because the rules must be interpreted from the literature (sources do not state them in the engine's form, D-54), missed safety screening can cause harm, and CLAUDE.md requires review before public release.

### D-83: Saving completed results

- **Status:** Confirmed design. Date: 2026-11-30. Backend implemented 2026-12-01 (`accounts` app). Frontend implemented 2026-12-01: saving from the result screen and after login (`/{locale}/account/save-result/`), and on the account page the list, view (`/{locale}/account/result/?id=`), delete, and account deletion. Known limit: after email sign-up the verification link opens in a new tab, where the pending result (kept in the original tab) is not available. Details D-52 and D-53 (T-51). Proposed by Claude Code and accepted by the owner with recommendations 1 to 6.
- **Flow:**
  - Logged in: "Save this result" on the result screen. The first save asks for consent (kept for 1 year, can be deleted at any time); later saves need no new consent.
  - Logged out: "Log in to save". The result's inputs are kept in this tab's `sessionStorage` for at most 1 hour (amends D-71). After login or sign-up (Google included) the user is asked whether to save it. The copy is cleared when it is saved or a new assessment starts.
  - Account page: list of saved results, view again, delete, and delete the account (which deletes all saved results).
- **Checked by the server:** The browser sends the pain location and all responses. The server recomputes the result with the engine, stores only the result, and discards the responses (D-52: answers are not stored).
- **Stored per result:** a random UUID, the user, the assessment version, the pain location, the outcome kind (condition, multiple, elsewhere, inconclusive), the conditions shown, and the save time. Per user: the time consent to save results was given.
- **API (part of T-04):** `POST /api/v1/results` (rejected with `consent_required` without consent), `GET /api/v1/results`, `GET /api/v1/results/{id}` (shown with that version's texts, with a notice if the version was disabled for safety), `DELETE /api/v1/results/{id}`, `DELETE /api/v1/account`. All need the login session and the CSRF token. Another user's result ID returns 404. Errors: `not_authenticated` (401), `consent_required` (409), `not_saveable` (422, unfinished or safety stop), `result_not_found` (404), `staff_account` (403: staff accounts are deleted only by an administrator, D-81). Account deletion takes `{"confirmation": "delete"}`. Saved results and consent records are not shown in Django Admin.
- **Owner choices (recommendations accepted):**
  1. Safety-stop outcomes cannot be saved. They are advice to seek care, not an assessment result, and health data is kept to a minimum.
  2. Limitations are built from the responses, which are not stored. A saved result is shown without them, with a note that saved results do not include answer details.
  3. The pending result is kept in `sessionStorage` for at most 1 hour (closing the tab removes it).
  4. Results older than 1 year are always left out of queries. A `purge_expired_results` management command deletes them; scheduling it daily is part of deployment (T-15).
  5. Deleting the account is confirmed by typing "delete" (Google accounts have no password to re-enter).
  6. No feature flags yet (D-53); they are added when a feature needs one.

### D-84: Evidence storage and extraction notes

- **Status:** Confirmed. Date: 2026-11-30. Resolves T-21. Implements D-82 and P-22. Proposed by Claude Code and accepted by the owner as recommended.
- **Source files:** Not kept for now (owner, 2026-12-01). Sources are read where they are published and only recorded: the repository and the database store identifiers (DOI, PMID, PMCID, ISBN, URL), never the files.
- **Extraction notes (option A):** Notes that turn a source into our own wording live in the repository under `content/` (one Markdown file per knowledge item, see [content/README.md](../content/README.md)). They are working notes for drafting and review. The application never reads them: the engine uses only reviewed, published content in PostgreSQL.
- **Database:**
  - **`EvidenceSource`** (Clinical Knowledge): one row per source with citation, type (guideline, systematic review, study, reference), year, edition, identifiers (at least one required), reuse terms (with attribution, or facts only), license note, and access date. A new edition or guideline revision is a new row, so older versions keep their evidence.
  - **Evidence links:** one link table per evidence-bearing item, each linking a **version** (not the identity) to a source with a locator (page, section, or table) and a short note in our own words. Covered: condition, movement test, interpretation rule, pain location link, alternative source link, and exercise versions, plus assessment questions (for safety screening). Contraindications are left out (D-76).
  - **Frozen with the version:** links can be added, changed, or removed only while the version (for questions: the assessment version) is a draft. Adding evidence to released content means a new version (D-49 MINOR). A source that is linked cannot be deleted.
  - **Not stored:** copied text from sources and the source files.
- **Reason:** Keeps every published item traceable to the exact evidence it was reviewed with (P-22, D-49), separate tables keep foreign keys real (D-57: relational by default), and notes in the repository give drafts a reviewable history without making the repository a second content store for the engine.
- **Publication does not require evidence links** (owner, 2026-12-01). Links stay optional for internal traceability. Sources are credited publicly on one site-wide sources page instead (D-90).

### D-85: Exercises are sent with the result

- **Status:** Confirmed. Date: 2026-12-01. The owner asked for the exercise screen; Claude Code chose the smallest API change. Additive change to the D-70 result shape.
- **Decision:**
  - A result step (and a saved result, D-83) includes `exercises`: the pinned exercises of the supported condition, each with `key`, `title`, `instructions`, `imageUrl`, and `videoUrl`. The list is empty unless exactly one condition is supported (D-39). `rehabilitationAvailable` stays and equals "the list is not empty".
  - The engine snapshot holds the exercises per condition instead of only the set of conditions that have exercises.
  - The media of an exercise is its `MediaAsset`: an image (placeholder drawing, T-34) or a video. The frontend shows the video if there is one, otherwise the image.
  - Movement tests work the same way: a test step has `imageUrl` next to `videoUrl` (added 2026-12-01).
  - Exercises appear only on the result screen and on a saved result, never as a public library (D-39).
- **Reason:** The engine already decides the result, so sending the exercises with it needs no new endpoint and keeps the frontend free of selection logic.
- **Order and dose:** see D-86.

### D-86: Exercise order and structured dose

- **Status:** Confirmed. Date: 2026-12-01. Resolves T-58. Requested by the owner; design proposed by Claude Code and shown before commit.
- **Decision:** `ExerciseVersion` gets:
  - `sequence`: the order in a result's exercise list, lowest first; ties by key.
  - `sets` (number), `repetitions` (short text, for example "10-15" or "Until tired (about 15-20)"), `frequency` (short text, for example "Every day"), `hold_seconds` (number). All optional.
- **API (additive to D-85):** each exercise also has `sets`, `repetitions`, `frequency`, and `holdSeconds`.
- **Frontend:** the dose is shown as a short labeled list next to the instructions. The hold time is shown in writing; the countdown timer was removed (owner, 2026-12-02, D-92).
- **Reason:** A timer needs the hold time as data, not inside the instruction text, and an explicit order keeps a progression (for example weeks 1-5, 6-10, 11-16) in the right order.
- **Later:** `repetitions` and `frequency` are free text, so they are translated as text (D-98).

### D-87: Body regions come from the API

- **Status:** Confirmed. Date: 2026-12-01. Requested by the owner.
- **Decision:** `GET /api/v1/regions` returns the regions that can be assessed now: those with a published assessment version that uses no knowledge disabled for safety, as `{key, name}`. The body map shows a region only when the backend offers it **and** the frontend artwork has shapes for it (`apps/web/src/features/body-map/regions.ts`). Texts on the map screen use the region names from the API.
- **Reason:** A new region becomes available by publishing its content, without changing the region list in frontend code. The drawing of each region's clickable area stays frontend work, because it belongs to the artwork.
- **Still shoulder-specific (on purpose, until a second region is added):** the pain location view and its areas (`features/pain-location/`), and the page title of the assessment.

### D-88: Focus on muscle and tendon problems

- **Status:** Confirmed. Date: 2026-12-01. Owner's decision.
- **Decision:**
  - The assessment targets musculoskeletal problems that come from exercise, posture, and work: inflammation, overload, or weakness of muscles and tendons, and the stiff, painful shoulder. It does not try to give deep medical information.
  - Safety screening keeps simple, sourced red flags that a user can answer (injury, dislocation, signs of infection, lump or swelling, several painful joints, age). Mandatory safety screening is never removed (CLAUDE.md).
  - Questions about signs of heart or internal organ problems are **not** asked. The draft item `chest-or-body-symptoms` is excluded.
  - The sudden-weakness-after-injury question is not asked (owner, 2026-12-02): the injury question already stops the assessment for any injury, so it only reached users without an injury.
  - The cancer-history question is not asked (owner, 2026-12-02); it stopped anyone with any past cancer. The safety questions show a notice instead, without a stop: "If you have or have had cancer, check with your doctor before using this assessment." The reviewer (T-06) must confirm this, since all three guidelines list a cancer history as a red flag.
  - Results stay worded as possibilities, not diagnoses.
- **Reason:** Keep the app simple and within its purpose; deeper medical screening belongs to doctors.
- **Risk and check:** A clinical guideline lists heart and organ signs as red flags for shoulder pain (desmeules-2025-jospt-rotator-cuff, no. 3). The professional reviewer (T-06) must confirm that leaving this out is acceptable, for example with a general notice instead.

### D-89: The MVP is built without professional review

- **Status:** Confirmed. Date: 2026-12-01. Owner's decision, choosing between "MVP development only" and "also at public release"; the owner chose MVP development only.
- **Decision:**
  - The MVP is completed, tested, and may run non-publicly using only the content compiled from published sources (D-82). No professional review and no review workflow are part of MVP development.
  - The rule in CLAUDE.md stays: qualified professionals review clinical content **before public release**. The review package (`content/shoulder/review-package.md`) is kept for that moment.
  - Results stay worded as possibilities, never as diagnoses.
  - How reviewed or sourced content is loaded into a deployed database is decided with deployment (T-15). Until then, content is loaded in development with `load_content` (D-91).
- **Reason:** The owner wants to finish the product with published material first; review is a release gate, not a development step.

### D-90: Public educational pages and sources page

- **Status:** Confirmed. Date: 2026-12-02. Resolves T-46 and T-57. Design proposed by Claude Code and accepted by the owner as recommended.
- **Decision:**
  - **Pages (MVP):** home; one overview page per region; one page per condition; a sources page; and "About" and "Not a diagnosis" pages. Addresses: `/<locale>/learn/<key>/`, `/<locale>/sources/`, `/<locale>/licenses/`, `/<locale>/about/`, `/<locale>/disclaimer/`. All are SSG and indexed. General education pages (posture, injury prevention) are postponed: they need new source research. A privacy page follows T-02.
  - **Storage:** `EducationPage` (identity: key, region, optional condition; no condition means the region overview) and `EducationPageVersion` (versioned like other content, D-49: title, summary, and sections) in the Content Management app. Sections are a small validated JSON list of `{heading, paragraphs}` in plain text, so the web app needs no Markdown or HTML renderer and no new dependency. Only the newest published version is public.
  - **About and disclaimer:** product information, not clinical content, so their text lives in the web app.
  - **Public API (read-only, no login):** `GET /api/v1/public/pages`, `GET /api/v1/public/pages/{key}`, and `GET /api/v1/public/sources`. Only published pages are returned.
  - **Build-time pipeline (T-46):** `next build` reads the public API (`CONTENT_API_URL`, falling back to `NEXT_PUBLIC_API_BASE_URL` in development) and writes one HTML file per page with `generateStaticParams` and `dynamicParams = false`. A build without a reachable API fails, so the site is never published with missing pages. A content change needs a rebuild and redeploy (D-41); in the MVP this is manual, and automation is decided with deployment (T-15).
  - **Sources page (T-57):** built from all `EvidenceSource` rows, grouped by source type, with a link (DOI, PMC, or URL). A separate licenses page (owner, 2026-12-02) lists the sources adapted under an open license (with the license and its deed) apart from the sources used for facts only, and states that drawings and videos are our own. In development `load_content` loads the accepted sources and the draft pages (D-91).
  - **Linking:** information pages do not link into the assessment (D-41); only the home page does. The footer on every page links to About, Not a diagnosis, Sources, and Licenses. Every educational page shows a "not a diagnosis" notice. Exercises stay non-public (D-41).
- **Reason:** One small table and three read-only endpoints reuse the existing versioning, keep content in PostgreSQL as D-41 requires, and keep the frontend fully static.

### D-91: The MVP covers the whole body

- **Status:** Confirmed. Date: 2026-12-02. Owner's decision; region list, order, and content files proposed by Claude Code and accepted as recommended. Supersedes D-11.
- **Decision:**
  - **Scope:** the complete MVP covers eight regions: neck, shoulder, lower back, elbow, wrist and hand, hip, knee, and ankle and foot. The upper back is left out for now (few sources). The shoulder, already built, is the template.
  - **Order:** neck → lower back → knee → elbow → hip → ankle and foot → wrist and hand. One region at a time, each finished and checked before the next, with the same steps as the shoulder (sources, safety, conditions, tests, rules, exercises, public pages, pain areas).
  - **Focus:** D-88 applies to every region (muscle and tendon problems from exercise, posture, and work). Region-specific red flags that are musculoskeletal or spinal, such as cauda equina signs for the lower back, are part of safety screening.
  - **Step 0 (before the next region):** the closer view and pain areas become a per-region setting in the web app; draft content moves from Python seed code to one data file per region, loaded by one command. The same files later load content into a deployed database (T-15). Built 2026-12-02 (format accepted as recommended): files in `apps/api/content_files/` (inside the backend so the deployed image has them): `sources.json`, `observations.json`, `regions/<key>.json`. `load_content <region>` validates the file, reuses item versions with the same content, refuses a version whose content differs (raise the version), publishes new versions through the publication checks, and changes nothing if anything fails. Development only until T-15. It replaces `seed_shoulder_draft` and `seed_public_content`; `seed_placeholder` stays for tests. In the web app, each region has one config in `src/features/regions/` (whole-body map shapes, closer-view crops and side, and the shapes of each pain location key); the body map and the pain location picker read it.
  - Links from "pain from elsewhere" (D-44) to another region's assessment are decided after the regions exist.
  - Unchanged: no professional review during MVP development, review before public release (D-89); one region per assessment; region list from the API (D-87).
  - **Progress (2026-12-03):** draft content exists for all eight regions, one condition each, built by Claude Code's recommendations with the owner's advance approval: shoulder (two conditions), neck (neck pain with limited movement), lower back (low back pain with limited movement), knee (patellofemoral pain), elbow (lateral elbow tendinopathy), hip (greater trochanteric pain syndrome), ankle and foot (plantar heel pain), wrist and hand (de Quervain tenosynovitis). Each region has extraction notes and a review package in `content/<region>/`, a region file, body map shapes, and public pages. All of it awaits professional review (T-06) and media (T-34).
- **Reason:** The owner wants the complete MVP to serve common pain anywhere in the body; the engine and API were built region-neutral (D-11 trade-off, D-87).

### D-92: Results show a short exercise set

- **Status:** Confirmed. Date: 2026-12-02. Owner's decision. Replaces the guided-session idea discussed the same day (not built).
- **Decision:**
  - A single-condition result shows **one to three** exercises a user can do alone, each with a video (a placeholder drawing until the videos exist, T-34) and the dose in writing (sets, repetitions, hold, how often; D-86). No timer (owner, 2026-12-02).
  - No multi-week programs and no guided session. Where a source program has phases, only exercises and doses of its first phase are used.
  - Shoulder: rotator cuff related pain shows E1 (SELF) and E2 (SExSI phase 1); E3 and E4 (SExSI phases 2 and 3) are excluded. The stiff, painful shoulder keeps E5 and E6.
- **Reason:** The app gives short, self-guided advice, not a long rehabilitation program; long programs need follow-up the app does not provide.

### D-93: Design system and UX guidelines

- **Status:** Confirmed. Date: 2026-12-02. Resolves T-39. Proposed by Claude Code and accepted by the owner (recommendations 1 to 4).
- **Decision:**
  - The web app follows [design-system.md](design-system.md) and [ux-guidelines.md](ux-guidelines.md).
  - Brand colors (owner): deep teal `#0F4C4A` as the primary color and coral `#F2785C` as the accent. Coral marks only the user's selection and current step; white text on coral is not used.
  - Pages are light; the body map keeps the dark style of D-65 on a dark teal stage.
  - Font: Atkinson Hyperlegible Next (replaces Geist), loaded with `next/font/google`. *Amended the same day:* the owner's brand guide is followed instead: Fraunces 600 for the wordmark and large titles, Manrope for text; Mist `#F6F8F7` page background, Ink `#10201F` text, Soft Blush `#FBEDE7` light highlight (owner, recommendations accepted).
  - Logo: the owner's "Spine Sprout" files in `apps/web/public/brand/` (symbol, horizontal logo, favicon, app icon), used unchanged.
  - Accessibility target: **WCAG 2.2 level AA** (resolves T-39).
  - Design skills have fixed roles (CLAUDE.md): ui-ux-pro-max for strategy, frontend-design for implementation, web-design-guidelines for review.
- **Unchanged:** D-23, D-63 to D-65, D-69. T-23 (detailed screens) stays open; screens are redesigned one at a time with the owner.
- **Reason:** A consistent, accessible look built on the owner's brand colors.

### D-94: Neck safety questions; no separate emergency stop text

- **Status:** Confirmed. Date: 2026-12-02. Owner's decision.
- **Decision:**
  - Neck (draft, [content/neck/safety/](../content/neck/safety/README.md)): weight loss without trying is asked as a safety question; the cancer notice of D-88 stays as well.
  - **No separate emergency stop text in the MVP.** Every safety stop uses the one safety stop text (D-56), which already says to get urgent care when symptoms are severe or getting worse quickly. A separate emergency text was built the same day and removed again (owner: the app is for light use and does not go that deep).
- **Reason:** Keep the app simple (D-88).

### D-95: Non-public staging deployment

- **Status:** Confirmed (resolves the staging part of T-15). Date: 2026-12-03; region, secrets, and setup amended 2026-12-11 (see below). Proposed by Claude Code and accepted by the owner as recommended, with the region and the origin setup chosen by the owner.
- **Decision:**
  - **One environment for now: non-public staging.** The draft content is not reviewed (D-89) and the legal review (T-02, T-14) is not done, so the site is not public. A production environment is set up after professional review and the legal review.
  - **AWS region:** **us-east-2** (amended 2026-12-11). The owner first chose us-west-1, but the AWS account belongs to an AWS Organization whose service control policy allows only us-east-2; the owner accepted the change. Main users are in western Canada (owner, 2026-12-03); a Canadian region was offered and declined. The legal review (T-02) checks what this means for storing data in the United States, and the production region is decided with it. ACM certificates for CloudFront are issued in us-east-1 when a domain exists.
  - **No domain yet:** staging uses CloudFront's default `*.cloudfront.net` address with CloudFront's certificate. The one-domain layout of D-78 is unchanged. A domain, Route 53, and ACM are set up before the public launch.
  - **Access control:** a CloudFront Function asks for a user name and password on every path (`deploy/cloudfront/basic-auth.js`; the credential is entered in the console, never committed). Search engines are kept out with `X-Robots-Tag: noindex`.
  - **Backend origin (staging only):** EC2 is in a public subnet; its security group allows port 80 only from CloudFront's origin-facing managed prefix list. CloudFront adds a secret `X-Origin-Verify` header and Nginx refuses requests without it. CloudFront reaches EC2 over HTTP inside AWS. This replaces D-78's VPC origin for staging only, to avoid the cost of a NAT gateway or VPC endpoints; production uses the VPC origin of D-78.
  - **Sizes:** smallest practical sizes (EC2 t4g.small, Graviton/arm64, Amazon Linux 2023; RDS PostgreSQL 18 on db.t4g.micro, single-AZ, encrypted, not public, automated backups 1 day: the AWS account is on the free plan, which refuses a longer retention; amended 2026-12-12).
  - **Backend image:** `apps/api/Dockerfile`, served by **gunicorn** (new dependency, approved by the owner 2026-12-03) behind Nginx; migrations and `collectstatic` run at container start. `deploy/ec2/` holds the Compose file and the deploy script; `deploy/nginx/` the Nginx template.
  - **Secrets** (amended 2026-12-11, D-96): AWS Secrets Manager generates every secret, so no person or tool sees or types them: `rehavelis/staging/db` (RDS master credentials), `rehavelis/staging/django-key`, `rehavelis/staging/origin-verify`, and `rehavelis/staging/site-password` (the staging password; user name `rehavelis`). Non-secret Django settings are one Parameter Store value (`/rehavelis/staging/api-config`). The deploy script writes them to environment files on EC2. The EC2 instance role may read only these values and pull only from the ECR repository.
  - **Deployment:** three manual GitHub Actions workflows (`.github/workflows/`): deploy backend (build arm64 image, push to Amazon ECR, deploy through AWS Systems Manager), load content, deploy frontend (Static Export to S3, CloudFront invalidation). AWS access uses GitHub OIDC; no AWS keys are stored in GitHub. Infrastructure is one CloudFormation stack defined with the AWS CDK (D-96), set up following `docs/deployment.md`.
  - **Two per-environment switches:** `DJANGO_CONTENT_LOADING_ALLOWED=1` lets `load_content` run outside development (staging only, D-89). `DJANGO_ACCOUNTS_ENABLED=0` with `NEXT_PUBLIC_ACCOUNTS_ENABLED=0` turns off optional login (D-50): the backend removes the login API and saved results, and the frontend hides the account link and result saving. Staging runs with login off until an email service exists (T-53).
  - **Build-time content:** the frontend build reads the public pages through the password-protected site; `CONTENT_API_AUTHORIZATION` carries the password from a GitHub secret and never reaches the browser.
- **Reason:** A low-cost environment to check the whole app on AWS without publishing unreviewed health content or collecting personal data.
- **Still open:** production environment and domain (T-15), email (T-53), legal review (T-02, T-14), monitoring and alarms (CloudWatch, D-60).

### D-96: Infrastructure as code with the AWS CDK

- **Status:** Confirmed (resolves former T-42; supersedes P-19 Terraform). Date: 2026-12-11. The owner chose CloudFormation managed with the AWS CDK; Claude Code proposed TypeScript as the CDK language.
- **Decision:**
  - AWS infrastructure is defined in code with the **AWS CDK in TypeScript**, which generates **AWS CloudFormation** templates. CloudFormation creates, updates, and deletes the resources as one stack.
  - The CDK project is `deploy/cdk/`, a separate npm package (not a workspace; no monorepo tooling). New dependencies, approved by the owner with this decision: `aws-cdk-lib`, `constructs`, `aws-cdk` (CLI), `typescript`, `tsx`, `@types/node`.
  - Staging (D-95) is the stack `RehavelisStaging` in us-east-2. `cdk.context.json` is committed so lookups (default VPC, AMI) stay fixed and a new Amazon Linux release does not replace the EC2 instance.
  - No secret value is written in code or in the template: Secrets Manager generates them, and CloudFormation passes them by dynamic reference (database password, CloudFront origin header, CloudFront Function credential).
  - Changes go through `npx cdk diff` and `npx cdk deploy`. Changes made by hand in the console are not used, so the code stays the source of truth.
  - The stack is deployed from the owner's machine with the owner's AWS login. GitHub Actions only deploys the application (D-95 workflows), not the infrastructure.
- **Reason:** The setup is repeatable and reviewable, and the whole environment can be removed again in one step. CloudFormation needs no extra state storage (unlike Terraform). The CDK keeps the template short and checks it before deployment. TypeScript was chosen because the CDK CLI needs Node.js anyway and the project already uses npm.

### D-97: Korean as the second language; dictionaries and per-language fields

- **Status:** Confirmed (resolves most of former T-44; builds on D-37). Date: 2026-12-13. The owner chose Korean and per-language fields; Claude Code proposed the dictionary approach and the owner accepted it.
- **Decision:**
  - **Languages:** English (`en`, default) and **Korean (`ko`)**. Korean is added to `src/shared/i18n/locales.ts`, so pages are built under `/en/` and `/ko/`.
  - **Frontend UI text:** the **dictionary approach from the Next.js guide** (`node_modules/next/dist/docs/01-app/02-guides/internationalization.md`), with **no i18n library**. Each language has one JSON dictionary (`en.json`, `ko.json`) loaded by a `getDictionary(locale)` function at build time. Client components get their text through a small React context. No new dependency.
  - **Content in the database:** **per-language fields** on the models that hold translatable text (for example `title_en`, `title_ko`). The content files (`content_files/regions/*.json`) carry both languages. Field names and migrations are part of the schema work (T-03) and are approved by the owner.
  - **Versioning:** translations are part of a content version. Published content is never changed (D-49), so adding Korean to a published assessment or page creates a new version.
  - **Review:** Korean clinical text needs professional review before public release, like the English text (D-89, T-06).
- **Reason:**
  - Two languages need no library. The Next.js approach is official, works with Static Export, and keeps the dependency list short.
  - next-intl was checked on 2026-12-13: version 4.17.2, MIT, about 10 million weekly downloads, supports Next.js 16 and React 19, and works with Static Export. It was not chosen because it adds many packages, including native binaries (`@swc/core`, `@parcel/watcher`), and its new `@eloqnt/*` packages (first published 2026-11-15, version 0.1.x) are still settling. The dictionaries can move to next-intl later if more languages or translation tools are needed.
  - Per-language fields are simple to query and to edit in Django Admin, and they suit a small, fixed number of languages.
- **Trade-offs:** Adding a third language needs a migration on every translatable model. Plurals and ICU formatting are handled by hand (Korean has no plural forms).
- **Still open (T-44):** how the API receives the language (for example a `lang` query parameter or the `Accept-Language` header), whether a missing Korean text falls back to English, and the Korean versions of email links (D-73). *Resolved by D-98.*

### D-98: Translated content in the backend

- **Status:** Confirmed (resolves T-44; details D-97). Date: 2026-12-14. Claude Code proposed it and the owner accepted the recommendation. The code is a draft for the owner to review.
- **Decision:**
  - **Fields:** the existing text fields stay and hold the English source. Each translatable field gets a Korean field with the suffix `_ko` (for example `title_ko`), which may be blank. Existing fields are not renamed to `_en`.
  - **Which fields:** text shown to users. Body region names, pain location labels, observation labels, media alt text, safety questions and their option labels, result texts, condition display names and descriptions, movement test titles and instructions, exercise titles, instructions, repetitions, and frequency, contraindication descriptions, alternative source notes, and education page titles, summaries, and sections. Not translated: clinical names, citations, and internal notes.
  - **JSON fields:** a question option holds `label_ko` beside `label`. An education page has a separate `sections_ko` with the same shape as `sections`. Keys stay language-neutral, so the engine logic does not change.
  - **Content files:** each region file carries the Korean text beside the English, with the same `Ko` suffix (`title` and `titleKo`). `load_content` loads both.
  - **How the API receives the language:** the `Accept-Language` header. The frontend sets it from the page's locale (`/ko/` sends `ko`), never from the browser default. Django's `LocaleMiddleware` reads it, with `LANGUAGES` limited to `en` and `ko`. The same header gives Korean allauth messages and emails.
  - **Fallback:** a whole unit, never a single field. An assessment is shown in Korean only when every text it uses has Korean; otherwise the whole assessment is in English and the response says so (`language: "en"`), so the frontend can show a notice. The same holds for one education page. Lists of names outside an assessment (the body map's regions) fall back per name.
  - **Engine sentences:** the few fixed sentences the engine writes into a result ("Possible conditions: …", "… was not performed") come from a small table per language in the engine module. They are presentation text, not clinical rules.
  - **Versions:** adding or changing Korean text in a versioned item (knowledge, assessment, page) creates a new version (D-49). Unversioned labels (regions, pain locations, observations, media alt text) may get their Korean text added or corrected in place, because they change no behavior; the loader reports it as an update.
  - **Email links:** the links in allauth emails use the locale of the request that sent them (`/ko/account/...` for a Korean request).
  - **Who writes the Korean text:** Claude Code writes the first draft in the content files, as for the English text (P-21, D-82). It is marked as unreviewed and needs professional review before public release (D-82, D-89, T-06).
- **Reason:**
  - Keeping the English fields avoids renaming every field and rewriting the loader, tests, and admin.
  - One header covers both the content API and allauth, with no extra code in allauth. The API is not cached by CloudFront, so the header cannot mix languages in a cache.
  - A safety question in English in the middle of a Korean assessment is confusing for a health check. A whole assessment in one language is clearer.
- **Trade-offs:** an assessment stays in English until all of its text is translated. Django Admin also follows the browser's language.

---

## Working Assumptions

These are assumed for ongoing design discussions. They are **not** confirmed decisions. Do not treat them as final.

### W-01: Stateless assessment (no persisted user assessment data)

- **Status:** Superseded by D-40 on 2026-11-24. Kept for history.
- **Assumption:**
  - User answers and assessment progress are kept temporarily in React state.
  - FastAPI processes the submitted answers, evaluates the assessment, and returns the results to the frontend.
  - User answers, assessment sessions, results, and history are not persisted in PostgreSQL.
  - User registration and authentication remain out of MVP scope (see D-12).
  - Sensitive assessment data must not be persisted by accident through application logs or caching.
- **Open:** The final storage policy for assessment sessions and results is TBD (T-13). The detailed privacy and security architecture is TBD.

---

## Proposed Decisions

These were discussed and recommended, but each one still needs approval from the project owner. No reasons or trade-offs were recorded for individual items unless noted.

| ID | Area | Proposed Technology | Notes |
|---|---|---|---|
| P-01 | Frontend styling | Tailwind CSS | Confirmed by D-60 |
| P-02 | Database ORM | SQLAlchemy | Confirmed by D-60; superseded by D-72 (Django ORM) |
| P-03 | Database migrations | Alembic | Confirmed by D-60; superseded by D-72 (Django migrations) |
| P-04 | PostgreSQL driver | Psycopg | Confirmed by D-60 |
| P-10 | Media storage | Amazon S3 | Confirmed as direction by D-60; set up at deployment |
| P-11 | Reverse proxy | Nginx | Confirmed as direction by D-60; set up at deployment |
| P-12 | DNS | Amazon Route 53 | Confirmed as direction by D-60; set up at deployment |
| P-13 | CI/CD | GitHub Actions | Confirmed as direction by D-60; set up at deployment |
| P-14 | Monitoring | Amazon CloudWatch | Confirmed as direction by D-60; set up at deployment |
| P-15 | Secret management | AWS Secrets Manager | Confirmed as direction by D-60; set up at deployment |
| P-16 | API contract | OpenAPI | Confirmed by D-60 (generated by Django Ninja, D-72) |
| P-17 | Frontend API types | TypeScript types generated from OpenAPI | Confirmed by D-60 (generator tool approved when introduced) |
| P-19 | Infrastructure as code | Terraform | Superseded by D-96 (AWS CDK with CloudFormation) |

**Moved to Confirmed:** P-05 → D-16, P-06 → D-17, P-07 → D-18, P-08 and P-09 → D-19, P-18 → D-15.

### Proposed architectural directions

#### P-20: Clinical Knowledge Base in PostgreSQL

- **Status:** Superseded by D-27 and D-33.
- **Original direction:** A conceptual Clinical Knowledge Base inside the existing PostgreSQL database, with no separate server.
- **What changed:** The shared knowledge base is now confirmed (D-33). The categories this entry originally listed are now spread across the logical domains (D-27):
  - Body regions, pain locations, and anatomical structures belong to **Anatomy**.
  - Completion rules belong to the **Assessment** flow (D-31).
  - The current candidate categories for the Clinical Knowledge domain are:
    - Conditions and pain categories
    - Pain patterns and referred pain patterns
    - Movement tests
    - Clinical findings
    - Contraindications
    - Clinical evidence
  - These categories were finalized in D-34.

#### P-21: AI-assisted clinical content development workflow

- **Status:** Confirmed as the approach by D-82 on 2026-11-30. The detailed review workflow is still open (T-06).
- **Direction:**
  1. Collect research and guidelines from sources such as PubMed, clinical practice guidelines, JOSPT, APTA, PEDro, Cochrane Library, and NICE, with Physiopedia as a supplementary resource only. Clinical practice guidelines, systematic reviews, and peer-reviewed research come first.
  2. Use AI-assisted research and information extraction.
  3. Convert the results into structured knowledge and rule drafts.
  4. Get review from qualified clinical professionals.
  5. Validate the rules, the safety restrictions, and whether the movement tests suit self-assessment.
  6. Publish the result as a new assessment version.
- **Constraints:**
  - AI-generated clinical information is never treated as automatically validated.
  - The limits of applying tests that clinicians normally administer to unsupervised self-assessment must be considered.
- **Open:** The detailed clinical review workflow is TBD.

#### P-22: Clinical evidence traceability

- **Status:** Confirmed by D-82 on 2026-11-30. The storage structure is decided by D-84.
- **Direction:** Clinical knowledge and assessment rules should be traceable to their supporting evidence.
- **Open:** The evidence storage structure is TBD.

#### P-23: Runtime assessment without LLM integration (MVP)

- **Status:** Proposed
- **Direction:** In the MVP, AI is used during content development, not as the runtime assessment engine. At runtime, the engine runs reviewed, versioned, DB-driven rules. The current MVP architecture does not need a runtime LLM integration, a RAG pipeline, or a vector database.
- **Constraints:** No additional AI infrastructure without explicit approval. AI-assisted interactions with users may be considered separately in the future.

#### P-24: SVG-based interactive anatomical illustrations

- **Status:** Confirmed by D-63 on 2026-11-25
- **Direction:** Implement the interactive body map and pain area selection with SVG-based illustrations.
- **Open:** Not confirmed. The implementation technology and how clickable areas are represented are TBD (T-22).

#### P-25: Version-specific references to shared clinical knowledge

- **Status:** Superseded by D-49 on 2026-11-25 (adopted with the hybrid pinning approach). Kept for history.
- **Direction:** Assessment definitions reference specific versions of shared clinical knowledge. This way, changes to shared knowledge do not silently change how already-published assessments behave (D-33).
- **Open (historical):** Entity-level versioning, dependency management, and the publication mechanism were TBD (T-11). Resolved by D-49.

---

## Deferred Discussions

### DF-01: Clinical data acquisition and construction

- **Status:** Discussion started on 2026-11-30 (D-82). The source survey is allowed ([clinical-sources.md](clinical-sources.md)). **Do not extract or generate clinical content** until the owner has reviewed the survey. Evidence storage is decided by D-84.
- **Covers:**
  - Clinical literature acquisition
  - Clinical data extraction
  - AI-assisted clinical research
  - Structuring clinical knowledge
  - Evidence representation
  - Review by clinical professionals
  - Clinical content validation
  - Acquiring anatomical illustrations and movement test media
- **Note:** The AI-assisted content development workflow (P-21) is still a proposed approach. It is not an implementation decision.

---

## Unresolved Decision Backlog

This is the single consolidated list of open decisions. Existing IDs are kept so earlier references still work. Items marked **(Deferred)** belong to DF-01.

The stateless assessment approach is now confirmed by D-40 (W-01 is superseded).

**Resolved items:** D-72 replaces FastAPI with Django; T-49 is resolved by D-73. T-28 is resolved by D-34. T-43 is resolved by D-35. T-38 is resolved by D-36. T-40 is resolved by D-37. T-37 is resolved by D-38. T-01 is resolved by D-39. T-13 is resolved by D-40. T-35 is resolved by D-41. T-27 is resolved by D-42. T-26 is resolved by D-44. The structure parts of T-25 and T-24 are resolved by D-43 and D-45. T-29 is resolved by D-46. T-30 is resolved by D-47. T-31 is resolved by D-48. T-11 is resolved by D-49. D-50 supersedes D-12. The method part of T-49 is resolved by D-51. T-51 is resolved by D-52 and D-53. T-50 is resolved by D-53. T-19 is resolved by D-54. T-18 is resolved by D-55. T-20 is resolved by D-56. T-16, T-17, T-05, and T-10 are resolved by D-57. D-58 supersedes D-16. T-52 is resolved by D-59. T-41 is resolved by D-60. T-08 is resolved by D-61. T-22 is resolved by D-63. T-36 is resolved by D-65. T-21 is resolved by D-84. T-58 is resolved by D-86. T-46 and T-57 are resolved by D-90. T-42 is resolved by D-96. Most of T-44 is resolved by D-97, and the rest by D-98.

### Clinical Knowledge

| ID | Decision |
|---|---|
| T-24 | Which conditions are in the MVP (the classification structure is resolved by D-45). Owner's draft choice 2026-12-01: rotator cuff related pain, and stiff painful shoulder (frozen shoulder or osteoarthritis); see `content/shoulder/conditions/`. Final after professional review (T-06) |
| T-25 | Which movement tests are in the MVP (the classification structure is resolved by D-43). Draft proposal 2026-12-01 in `content/shoulder/tests/`; final after professional review (T-06) |

### Database Architecture

| ID | Decision |
|---|---|
| T-03 | Final database schema and ERD. A first draft is implemented (D-74); finalize after real clinical data is understood (DF-01). T-12 is merged into this item. |

### Assessment Engine

| ID | Decision |
|---|---|
| T-56 | Automatic PATCH updates for published assessments (D-49). Deferred until real content exists (after DF-01): needs a snapshot that swaps in the latest PATCH within the same MAJOR.MINOR and a check that a PATCH changes no field the engine uses |
| T-55 | How a contraindication is triggered by responses and checked before a test or exercise is presented (D-55). Excluded from the MVP (D-76): revisit when reviewed criteria are available from DF-01 and T-06. Recommended starting point when revisited: an assessment-version rule in the style of `SafetyRule` ("if question X has answer Y, apply contraindication C") |

### Clinical Data and Content

| ID | Decision |
|---|---|
| T-32 | Clinical data acquisition strategy. Approach decided by D-82 (published sources, commercial-safe reuse); open: the final source list after the owner's review of [clinical-sources.md](clinical-sources.md) |
| T-33 | Scope of AI-assisted clinical research **(Deferred)** |
| T-06 | Clinical professional review process, workflow, and reviewers. D-82: a professional reviews compiled content rather than writing it. D-89: not part of MVP development; required before public release. Review package: `content/shoulder/review-package.md`. Open: who, how, and when |
| T-34 | Acquiring movement test and exercise media, including video source, production, and hosting. Direction (owner, 2026-12-01): simple line drawings first; the owner films and uploads the videos later. Paid exercise libraries and AI-generated media were rejected, because they cannot match the evidence-based exercises exactly. Placeholder drawings: `apps/web/public/media/placeholders/` (see `content/shoulder/media/README.md`); the development seed shows them with the draft exercises. Still open: hosting and when to switch to videos. Body illustrations: Open-Muscle-Map, MIT (D-69); professional accuracy check before release still recommended |

### UI and UX

| ID | Decision |
|---|---|
| T-23 | Detailed UI design and individual assessment screens |

### Infrastructure and Other

| ID | Decision |
|---|---|
| T-04 | API design and endpoints beyond assessment progression (D-70): rehabilitation content, educational content, admin. Login is D-79; saved results are D-83 |
| T-48 | Admin interface for content management: authoring, review, publication, safety disabling, and impact lookup (D-49). Django Admin is the starting point and admins use Django authentication (D-72, D-73); the owner will design the dashboard and pages |
| T-53 | Email sending service for account verification and password reset (D-73), for example Amazon SES |
| T-14 | Security, privacy, and compliance architecture and requirements |
| T-02 | Privacy and compliance approach and applicable legal requirements for a global audience |
| T-15 | Environment configuration and deployment workflows. Staging is decided (D-95); open: the production environment, the domain, and moving the origin to a CloudFront VPC origin (D-78) |

### Post-launch Review

These items are intentionally left for after launch. Do not design them for the MVP.

| ID | Decision |
|---|---|
| T-47 | Revisit the alternative-source flow (D-44): whether, after the selected region's result and rehabilitation, the platform should continue into a full assessment of the related region or cause |

---

## Proposed Next Discussion Order

This is a **proposed** order for discussion, not a finalized implementation roadmap. Clinical data requirements should be understood before the physical database schema is finalized.

1. Clinical Knowledge composition: done (D-34, D-35, D-42 to D-45). The MVP lists of conditions and tests (T-24, T-25) wait for DF-01.
2. Clinical data acquisition and construction strategy (DF-01)
3. Detailed Shared Clinical Knowledge Base architecture: done (D-46)
4. Entity relationships: done (D-47, D-48)
5. Detailed version management: done (D-49)
6. Decision tree and knowledge-based rule engine design: done (D-54 to D-57)
7. Final database schema and ERD (T-03; T-05 resolved by D-57)
8. API design (T-04)
