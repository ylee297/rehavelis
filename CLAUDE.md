# CLAUDE.md

Persistent instructions for Claude Code sessions in this repository.

## Project Context

This is a web-based physiotherapy and injury assessment platform. The MVP covers the **whole body** in eight regions, built one region at a time; the shoulder is done first (D-91). It does not provide definitive medical diagnoses and does not replace professional care.

**Current phase:** Implementation started. The Dev Container (D-58, D-59, D-66) and `apps/web` (D-67) are set up. `apps/api` has not been created yet; the project owner mainly implements the backend.

Next.js in `apps/web` is version 16 and differs from older versions. Before writing frontend code, read the relevant guide in `apps/web/node_modules/next/dist/docs/` (see `apps/web/AGENTS.md`).

## Required Reading

Read these before starting any development work:

1. [README.md](README.md): project overview
2. [docs/requirements.md](docs/requirements.md): product requirements and MVP scope
3. [docs/architecture.md](docs/architecture.md): architecture and boundaries
4. [docs/decisions.md](docs/decisions.md): decision log (Confirmed / Proposed / TBD)

For frontend design or implementation work, also read:

5. [docs/design-system.md](docs/design-system.md): colors, typography, spacing, components, body map styling
6. [docs/ux-guidelines.md](docs/ux-guidelines.md): interaction, states, healthcare safety rules, WCAG 2.2 AA checklist

## Roles

- **Claude Code:** Mainly helps with frontend development, including components and layouts, and with documentation. Helps with other implementation only when explicitly asked.
- **Project owner:** Reviews frontend design and implementation, mainly implements the backend (Django/Python), and approves all architectural and technical decisions.

## Rules

### Technology and architecture

- Follow the **confirmed** technology stack in [docs/decisions.md](docs/decisions.md).
- Do not change architectural decisions without explicit approval from the project owner. Do not make significant architectural changes on your own.
- Treat **proposed** technologies as not yet approved. Confirm with the project owner before using them.
- Do not add new dependencies without approval.
- Keep the monorepo structure: the frontend is in `apps/web` (Next.js, npm) and the backend is in `apps/api` (Django + Django Ninja, uv), both in one Git repository. `docs/`, `content/` (clinical content working notes, D-84), `.devcontainer/` (D-59), `README.md`, and `CLAUDE.md` stay at the root. Do not use monorepo tooling such as Nx, Turborepo, or pnpm workspaces.
- Follow the internal folder structure in D-61: `apps/web` uses the App Router with `src/app/[locale]/(public|app)`, `features/`, and `shared/`; `apps/api` (D-72) is a Django project (`config/`) with apps `core`, `anatomy`, `clinical_knowledge`, `assessment`, `content`, and `accounts`. Foreign keys across apps are allowed; business logic calls other apps only through their `services.py`.
- Keep the backend a **modular monolith**: one deployable Django application organized into functional modules (Django apps). Do not introduce microservices. The module structure is confirmed in D-61.

### Environments and Docker

- **Local development (D-58):** VS Code Dev Containers with Docker Compose is the primary environment for the frontend, the backend, and PostgreSQL. npm and uv are used inside the containers. One workspace container (Node.js + Python) plus PostgreSQL, configured in `.devcontainer/`; this is the only supported local workflow (D-59).
- **Production:** The frontend is static files on Amazon S3 + CloudFront, with no Docker. The backend is a Docker container on Amazon EC2. The database is Amazon RDS for PostgreSQL, with no PostgreSQL container.

### Frontend design workflow

- Every new or changed page and component follows [docs/design-system.md](docs/design-system.md) and [docs/ux-guidelines.md](docs/ux-guidelines.md). Use their tokens; no raw hex values in components.
- Use the design skills for these jobs only, so their advice does not overlap:
  - **ui-ux-pro-max** (project skill): design strategy, design-system changes, and focused UX questions. Its output is a suggestion: check it against the design docs and the product rules before using it. Do not use its `--persist` option; `docs/design-system.md` is the only design system file.
  - **frontend-design** (installed plugin): page layouts, reusable components, and implementation.
  - **web-design-guidelines** (project skill): accessibility, responsiveness, and usability review of changed files before a frontend change is done.
- Order of authority when they disagree: this file and `docs/decisions.md`, then `docs/design-system.md` and `docs/ux-guidelines.md`, then skill output.
- Design work never adds clinical claims, testimonials, ratings, or numbers we do not have.

### Frontend and backend boundaries

- Keep the frontend compatible with **Next.js Static Export**. Do not use features that need a running Next.js server in production.
- Do not add Next.js runtime business APIs, such as API routes, server actions, or request-time SSR.
- Keep all business logic in the Django backend. This includes assessment logic, conditional flows, safety screening, and result generation. Do not duplicate it in the frontend.
- Keep frontend and backend responsibilities separate. The frontend talks to the backend only through REST APIs.

### Scope and simplicity

- Do not build anything outside the current development scope. Future features are documented only.
- Choose simple, maintainable solutions.
- Do not add unnecessary abstraction or infrastructure. Avoid premature optimization.

### Assessment engine and data

- The assessment engine is **DB-driven**. Do not hardcode body-region-specific clinical decision rules in Python or in frontend code. Assessment content and rules live in PostgreSQL.
- The engine combines a **decision tree** (controlled stages, safety screening, early termination) with a **knowledge-based rule engine** (dynamic progression). Both are data-driven. Candidate evaluation, test selection, completion, data representation, and the interpreter are confirmed conceptually in D-54 to D-57. Do not change them without approval.
- The assessment UX is **visual-first**: anatomical illustrations, approximate pain area selection, and movement tests as the main interaction. Ask extra questions only when they are clinically necessary. Never remove mandatory safety screening to simplify the UX. Never make users identify individual muscles, tendons, or other structures.
- Rehabilitation exercises are recommended only from the assessment result, never from the pain location alone (D-39).
- A selected pain location is a starting point, not a diagnosis. Do not map a pain location directly to an injured structure in UI text or logic.
- The frontend displays what the backend decides. It must not choose tests or questions or evaluate conditions.
- AI is proposed for content development only. Do not add a runtime LLM, a RAG pipeline, a vector database, or any other AI infrastructure without explicit approval.
- Data is organized into four **logical** domains: Anatomy, Clinical Knowledge, Assessment, and Content Management. They are not separate services or databases. Do not add infrastructure for them.
- Clinical knowledge is a **Shared Clinical Knowledge Base** in the existing PostgreSQL database. Do not add a separate database server, and do not create separate knowledge stores for each body region.
- Keep clinical knowledge separate from assessment flow. Movement tests are procedures and clinical findings are observations. Keep them separate and reusable, and do not duplicate test definitions or media for each condition.
- Domain boundary (D-34): content that is true no matter which assessment uses it belongs to Clinical Knowledge. Order, timing, stopping, and presentation belong to Assessment.
- Interpretation rules (D-35) live in Clinical Knowledge. Assessments only reference them and must never modify them. Rule versions are pinned at publication (D-49).
- Changes to shared knowledge must not silently change how published assessments behave.
- Conceptual entity names in the docs are **not** database tables. Do not finalize schemas, ERDs, keys, or association tables without approval.
- Interactive anatomical illustrations must be simplified. Usability comes before anatomical granularity.
- No arbitrary clinical scoring systems. Candidate conditions use qualitative states, and no condition becomes supported without findings from at least two different tests (D-54).
- **Deferred:** Do not collect, extract, or generate clinical data or content, including literature, rules, illustrations, or media, until the project owner starts that discussion.
- Published assessment content is never changed directly. Changes create a new version (Draft → Published → Archived).
- An assessment must use the same content version from start to finish.
- **Confirmed (D-40, amended by D-50):** The assessment engine is stateless. For anonymous users, do not persist answers, sessions, results, or history on the server. The in-progress assessment is stored in the user's browser `localStorage` for at most 24 hours and cleared when it ends (D-71). Login is optional; logged-in users can save completed results (details T-51). Every core feature must work without login. Feature flags only hide UI; enforce restrictions in the backend.
- Do not log or cache sensitive assessment data.
- Engine design is confirmed at the conceptual level (D-54 to D-57): structured rule records of engine-known types, relational by default with small validated JSONB payloads, and a small Python interpreter whose core is a pure function with no database access. The physical database schema and API endpoints are TBD (T-03, T-04). Do not design them without approval.

### Clinical content

- Do not invent clinical rules, assessment logic, diagnostic criteria, or medical claims.
- Never treat AI-generated clinical information, including your own, as validated medical knowledge.
- Never present results as definitive diagnoses or with unsupported numerical probabilities.
- Qualified professionals must review clinical content before public release. Use clearly marked placeholders where clinical content has not been provided.

### Decisions and documentation

- If a needed decision has not been made (marked **TBD** or **Deferred**), ask the project owner. Do not assume. All open decisions are in the [Unresolved Decision Backlog](docs/decisions.md#unresolved-decision-backlog).
- Keep the backlog in `docs/decisions.md` as the single list of open decisions. Do not create separate TBD lists in other documents.
- When an approved architectural decision changes, update the documentation.
- Keep all documentation consistent. A decision change must be reflected in `docs/decisions.md` and in every other document it affects.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
