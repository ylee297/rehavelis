# UX Guidelines

How Rehavelis screens behave. Visual rules (color, type, components) are in [design-system.md](design-system.md). Product rules in [CLAUDE.md](../CLAUDE.md) and [decisions.md](decisions.md) always come first.

- **Status:** Confirmed, 2026-12-02 (D-93).
- **Accessibility target:** WCAG 2.2 level AA (D-93, resolves T-39).

## 1. Principles

1. **Simple first (FR-UX-1).** One task per screen. Ask only what the backend asks; the frontend never adds questions or chooses tests (D-24, CLAUDE.md).
2. **Never alarming, never falsely reassuring.** Results are possibilities in plain words, never diagnoses, scores, or percentages (D-13, D-54).
3. **Safety before speed.** Safety questions are never skipped, hidden, or shortened to simplify the flow (CLAUDE.md).
4. **The user stays in control.** Every step can go back; progress is kept in the browser for at most 24 hours (D-71) and can be cleared.
5. **No anatomy knowledge needed.** People pick places on a figure, never muscles or tendons (D-23, FR-BM-6).

## 2. Healthcare safety rules for the interface

- The words "diagnosis", "you have", or a condition name presented as fact are not used in UI text. Results say what the answers *may fit* (D-13).
- A selected pain location is a starting point, not a cause. No UI text links a location to an injured structure (CLAUDE.md).
- Safety stop screens: calm heading, the reason in plain words, what to do next (for example, see a doctor), and no exercises. No red full-screen alarms; the text carries the urgency.
- Exercises appear only when the backend sends them with a single supported result (D-39, D-85).
- Clinical text comes only from the backend or the reviewed content. The frontend never writes clinical claims. Missing content shows a clearly marked placeholder.
- The "Not a diagnosis" statement is visible on the home page and on every result.

## 3. Navigation and interaction

- Header: wordmark (home) and one account link. Footer: About, Not a diagnosis, Sources, Licenses (D-41).
- Information pages do not link into the assessment; only the home page does (D-41).
- Browser back works on every step. In-app "Back" returns to the previous step without losing answers.
- Buttons for actions, links for navigation. Every control works with keyboard, touch, and screen readers.
- Focus moves to the new step's heading when a step changes, and its title is announced.
- Dragging is never required (WCAG 2.5.7).

## 4. Body region and pain area selection (D-63, D-64)

- Every region and area is reachable with Tab and selectable with Enter or Space, and has a readable name.
- On touch screens the first tap highlights and names the area; a confirm button selects it (D-63).
- The current selection is always written in text below the figure.
- A text list of the same choices is available for users who cannot use the figure.
- Hit areas are large and simple, separate from the artwork (D-63).

## 5. Questions and progress

- One question per screen with large choice rows ("Yes", "No"). The engine decides the order and count (D-55).
- **Progress shows stages, not a percentage:** Where it hurts → Safety questions → Movements → Result. The number of movements depends on the answers, so a count like "3 of 10" would be wrong.
- The current stage is marked in coral with a text label ("Step 2 of 4: Safety questions").
- Questions that stop the assessment are not visually different from other questions.

## 6. Movement tests

- Show the test drawing or video, short instructions, and the answer choices on one screen; on mobile the media comes first.
- Answer choices are the engine's fixed options, always including "Not sure" and "Cannot do it" (D-42).
- A short note before the first test: stop if a movement causes sharp or increasing pain. The wording comes from reviewed content (placeholder until then).

## 7. Exercise videos and guidance (D-85, D-86, D-92)

- One to three exercises, each in its own card: media, title, dose, instructions.
- Video: native controls, no autoplay, no loop, muted only if the user mutes. Captions or a text description for every video. Poster image reserves its space (no layout shift).
- Until videos exist, the placeholder drawing is shown with alt text describing the position.
- Dose as a small table: sets, repetitions, hold seconds, how often. Numbers use tabular figures. No timers (D-92).
- No multi-week programs and no streaks or gamification (D-92).

## 8. Results

- Order: what your answers may fit (plain-language title), what it means in two or three sentences, exercises if available, when to see a professional, the "Not a diagnosis" statement, save option (optional login, D-83).
- "Multiple", "inconclusive", and "elsewhere" outcomes get their own clear wording and a next step; they are not shown as failures.
- No charts, scores, gauges, or probability bars.

## 9. States

| State | Behavior |
|---|---|
| Loading | Skeleton matching the final layout after 300 ms; text "Loading…" for screen readers. Buttons show "Saving…" or "Checking…" while busy |
| Empty | Say what is missing and the next action (for example, "No saved results yet. Results you save after an assessment appear here.") |
| Error | Plain cause and the fix next to the field or at the top of the step; focus moves to it; announced with `aria-live`. Never blame the user. Errors from the API (D-70) map to a short message and a retry |
| Success | Short confirmation in text with an icon ("Result saved"), announced politely |
| Offline or API down | The current step stays visible; a retry button; answers are not lost (D-71) |

## 10. Accessibility checklist (WCAG 2.2 AA)

- Text contrast at least 4.5:1, large text and UI parts at least 3:1 (tokens in design-system.md meet this).
- Visible focus on every control; focus never hidden behind sticky elements (2.4.11).
- Touch targets at least 24 × 24 px (2.5.8); we use 44 × 44 px.
- Skip link to main content; one `h1` per page; headings in order.
- Form fields have visible labels; errors are described in text (3.3.1).
- No information by color alone; zoom to 200% and 320 px width without loss.
- Respect `prefers-reduced-motion`.
- Media: captions or transcripts; controls reachable by keyboard.
- Consistent help: the "Not a diagnosis" and Sources links stay in the same place (3.2.6).

## 11. Review

Before a frontend change is done:
1. Check it against design-system.md and this document.
2. Run the Web Design Guidelines review skill on the changed files.
3. Check at 375 px and 1440 px, keyboard only, and with reduced motion.
