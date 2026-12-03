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

What the app uses is written from these notes into `apps/api/content_files/` (D-91): `sources.json`, `observations.json`, and one `regions/<key>.json` per region, including the public pages ([shoulder/pages.md](shoulder/pages.md), D-90). `uv run python manage.py load_content shoulder` (in `apps/api`) loads a region into the development database; it refuses to run outside development. When a note changes, update the region file and raise the item's version.

The notes are **not** what the application uses. The assessment engine reads only reviewed, published content from PostgreSQL. A note never changes the product by itself.

For the professional review, the notes of each region are summarised in one document: [shoulder/review-package.md](shoulder/review-package.md), [neck/review-package.md](neck/review-package.md), [lower-back/review-package.md](lower-back/review-package.md), [knee/review-package.md](knee/review-package.md), [elbow/review-package.md](elbow/review-package.md), [hip/review-package.md](hip/review-package.md), [ankle-foot/review-package.md](ankle-foot/review-package.md), and [wrist-hand/review-package.md](wrist-hand/review-package.md). Keep them in step with the notes.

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
  neck/            same layout, filled step by step (D-91)
  lower-back/      same layout, filled step by step (D-91)
  knee/            same layout, filled step by step (D-91)
  elbow/           same layout, filled step by step (D-91)
  hip/             same layout, filled step by step (D-91)
  ankle-foot/      same layout, filled step by step (D-91)
  wrist-hand/      same layout, filled step by step (D-91)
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
