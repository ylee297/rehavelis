# Physiotherapy and Injury Assessment Platform

> **Status:** Documentation phase. No application code has been written yet.

## Overview

This is a web-based physiotherapy and injury assessment platform. It was inspired by MuscleWiki. MuscleWiki focuses on muscle training and exercise. This platform focuses on **injury assessment and rehabilitation**.

The assessment is **visual-first**. Users select where it hurts on anatomical illustrations, without needing any medical knowledge. They then go through safety screening and guided movement tests. Extra questions appear only when they are needed. The platform gives an assessment result with possible causes, limitations, and next steps.

> **Important:** The platform does not provide definitive medical diagnoses. It does not replace professional medical care.

**Positioning:** The platform makes the kind of self-assessment guidance people find on YouTube or blogs more accessible and faster, in a structured form. It is not a doctor's diagnosis, and a professional opinion may still be needed.

## Motivation

Physiotherapy services can be expensive, especially for people without adequate insurance coverage. This project aims to make information about injury assessment and rehabilitation more accessible to the general public.

## Objectives

- Help users understand potential causes of their musculoskeletal pain.
- Give appropriate next-step guidance.
- Make injury assessment and rehabilitation information accessible to a global audience.
- Put user safety first by screening for safety concerns before normal assessment progression.

## MVP Scope

- **Body region:** Shoulder only.
- **Visual-first pain location selection:** Users pick a general region on a whole-body illustration, then the approximate pain area on a regional illustration. Interactive illustrations are simplified for usability. The selected location is a starting point, not a diagnosis.
- **Movement test-oriented assessment:** Movement tests are the main interaction. Extra questions are asked only when needed.
- **Safety screening:** Runs before any movement test and takes priority over normal assessment progression.
- **DB-driven, versioned assessment content:** A generic FastAPI engine combines a decision tree with a knowledge-based rule engine. Both run on content and rules stored in PostgreSQL. Content moves through Draft → Published → Archived versions.
- **Results:** Shown at a general injury-category level, for example "Possible rotator cuff-related shoulder pain", with uncertainty and limitations. The result can also be inconclusive.
- **Optional login:** Every core feature works without an account. Logged-in users can save and view past results (D-50).
- **Stateless server with browser storage:** The in-progress assessment is kept in the user's browser so it can be resumed. For anonymous users nothing is stored on the server. Logged-in users can save completed results (D-50).
- **Free to use:** No payment or subscription functionality.

**Rehabilitation guidance:** The MVP recommends rehabilitation exercises, shown as videos, based on the assessment result. Recommendations are never based on the pain location alone, are not personalized, and are not given when safety concerns are found or the result is inconclusive.

See [docs/requirements.md](docs/requirements.md) for full requirements.

## Technology Stack (High Level)

| Layer | Technology | Status |
|---|---|---|
| Frontend | Next.js (TypeScript), Static Export, npm | Confirmed |
| Backend | FastAPI (Python), uv, modular monolith | Confirmed |
| Database | PostgreSQL | Confirmed |
| Cloud | AWS | Confirmed |
| User authentication (optional) | Amazon Cognito | Confirmed |
| Repository | Single Git monorepo with separate frontend and backend applications | Confirmed |

Also confirmed (D-60): Tailwind CSS, SQLAlchemy, Alembic, Psycopg, and OpenAPI with generated TypeScript types. Deployment services (S3 for media, Nginx, Route 53, GitHub Actions, CloudWatch, Secrets Manager) are confirmed as direction and set up at deployment time. Local development uses VS Code Dev Containers (D-58). See [docs/architecture.md](docs/architecture.md) and [docs/decisions.md](docs/decisions.md).

## Architecture (High Level)

**Git monorepo and modular monolith are separate concepts:**

- **Git monorepo:** The frontend and backend source code live in one Git repository.
- **Modular monolith:** The FastAPI backend is one deployable application, organized into independent functional modules. It does not use microservices.

### Repository layout

```text
project-root/
├── apps/
│   ├── web/    # Frontend: Next.js (npm)
│   └── api/    # Backend: FastAPI (uv), Modular Monolith
├── .devcontainer/
├── docs/
├── README.md
└── CLAUDE.md
```

### Environments and Docker usage

| Component | Local development | Production |
|---|---|---|
| Frontend | Next.js (npm) in a VS Code Dev Container | Amazon S3 + CloudFront, no Docker |
| Backend | FastAPI (uv) in a VS Code Dev Container | Amazon EC2, **Docker** container |
| Database | PostgreSQL container | Amazon RDS for PostgreSQL, no Docker |

All of these are confirmed.

### Production

```text
Users / Search Engines
          |
   Amazon CloudFront
          |
          +---------------------------+
          |                           |
    Static Content                REST API
          |                           |
      Amazon S3                  Amazon EC2
          |                           |
  Next.js Static Export      Docker container
                                      |
                         FastAPI (Modular Monolith)
                                      |
                          Amazon RDS for PostgreSQL
```

Whether API traffic is routed through CloudFront is still TBD. See [docs/architecture.md](docs/architecture.md#9-environments-and-docker-usage).

- The frontend is a Next.js Static Export: SSG for public educational content and CSR for interactive features. There is no Next.js runtime server in production.
- The backend is FastAPI. It owns all business logic, including assessment logic, safety screening, and result generation. It exposes REST APIs.
- PostgreSQL is the source of truth for assessment content and clinical rules. Clinical rules are not hardcoded.
- Data is organized into four **logical** domains in one database: Anatomy, Clinical Knowledge, Assessment, and Content Management. Clinical knowledge is a **Shared Clinical Knowledge Base** that is reused across body regions and kept separate from assessment flows.
- Open decisions are tracked in one place: the [Unresolved Decision Backlog](docs/decisions.md#unresolved-decision-backlog).
- The frontend and backend are deployed independently.

## Future Direction

These features are possible later additions. They are outside the MVP:

- Additional body regions, such as the knee and the hip and pelvis
- More detailed anatomical assessments
- Personalized rehabilitation guidance
- Personal profiles
- Premium features and subscriptions
- AI-powered symptom interviews
- Camera-based movement analysis

## Documentation

| Document | Purpose |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Product, functional, non-functional, safety, and privacy requirements |
| [docs/architecture.md](docs/architecture.md) | System architecture, technology stack, and boundaries |
| [docs/decisions.md](docs/decisions.md) | Architectural and technical decision log |
| [CLAUDE.md](CLAUDE.md) | Development instructions for Claude Code sessions |

## Medical Disclaimer

The platform gives general information only. It does not provide medical diagnoses and does not replace consultation with a qualified healthcare professional. Clinical content must be reviewed by qualified professionals before public release.
