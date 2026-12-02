# Clinical Content Working Notes

Working notes for building clinical content from published sources (D-82, D-84). This folder is the step between a source and the database:

```text
source (read where it is published; files are not kept)
  -> source register (docs/clinical-sources.md, later the EvidenceSource table)
  -> extraction note (this folder)
  -> draft in Django Admin with evidence links
  -> professional review (T-06)
  -> publication
```

To try the drafts in the app during development, `seed_shoulder_draft` (in `apps/api`) loads them into the development database as assessment version 0.2.0. It refuses to run outside development. `seed_public_content` then loads the sources and the public pages written from these notes ([shoulder/pages.md](shoulder/pages.md), D-90).

The notes are **not** what the application uses. The assessment engine reads only reviewed, published content from PostgreSQL. A note never changes the product by itself.

For the professional review, all shoulder notes are summarised in one document: [shoulder/review-package.md](shoulder/review-package.md). Keep it in step with the notes.

## Rules

- **Accepted sources only.** Notes use sources marked accepted in the source register (D-82).
- **Our own words.** Never paste text, tables, or figures from a source, unless the source register marks it as reuse with attribution (for example CC BY).
- **Every statement has a source.** Give the source key from the register and where to find it (page, section, or table).
- **Report, do not judge.** Record evidence strength only as the source states it (for example a guideline's grade). No scores of our own.
- **Unreviewed until reviewed.** Every note starts as `draft`. AI-assisted notes are never treated as validated (P-21).
- **No source files.** Sources are only recorded (D-84); PDFs and other copies are not kept.

## Layout

```text
content/
  shoulder/
    safety/        safety screening questions (red flags)
    conditions/    one file per condition
    tests/         one file per movement test
    rules/         interpretation rules
    exercises/     one file per exercise
    media/         notes on the placeholder drawings (files in apps/web/public/media/placeholders/)
    pages.md       public educational pages and where each part comes from
```

One file per knowledge item. The file name is the item's key, for example `tests/<key>.md`.

## Note template

```markdown
---
key: <item key, as in the database>
kind: condition | test | rule | safety | exercise | pain-location-link
status: draft | ready-for-review | reviewed | changes-requested | excluded
reviewed_by:          # filled in by the reviewer
reviewed_on:
---

# <Plain-language name>

## Content
<Our own wording of the item.>

## Evidence
| Source | Where | Supports |
|---|---|---|
| <source key> | <page, section, or table> | <what this source supports, in our own words> |

## Open questions
<Anything the reviewer must decide, for example whether a test is safe to do alone.>
```
