# Clinical Content Working Notes

Working notes for building clinical content from published sources (D-82, D-84). This folder is the step between a source and the database:

```text
source (PDF, kept outside the repository)
  -> source register (docs/clinical-sources.md, later the EvidenceSource table)
  -> extraction note (this folder)
  -> draft in Django Admin with evidence links
  -> professional review (T-06)
  -> publication
```

The notes are **not** what the application uses. The assessment engine reads only reviewed, published content from PostgreSQL. A note never changes the product by itself.

## Rules

- **No extraction yet.** Notes are written only after the owner has reviewed the source list (D-82).
- **Our own words.** Never paste text, tables, or figures from a source, unless the source register marks it as reuse with attribution (for example CC BY).
- **Every statement has a source.** Give the source key from the register and where to find it (page, section, or table).
- **Report, do not judge.** Record evidence strength only as the source states it (for example a guideline's grade). No scores of our own.
- **Unreviewed until reviewed.** Every note starts as `draft`. AI-assisted notes are never treated as validated (P-21).
- **No source files here.** PDFs and other copies of sources stay outside the repository.

## Layout

```text
content/
  shoulder/
    safety/        safety screening questions (red flags)
    conditions/    one file per condition
    tests/         one file per movement test
    rules/         interpretation rules
    exercises/     one file per exercise
```

One file per knowledge item. The file name is the item's key, for example `tests/<key>.md`.

## Note template

```markdown
---
key: <item key, as in the database>
kind: condition | test | rule | safety | exercise | pain-location-link
status: draft | ready-for-review | reviewed | changes-requested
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
