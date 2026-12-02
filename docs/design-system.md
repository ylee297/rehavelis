# Design System

Visual rules for the Rehavelis web app (`apps/web`). Every new or changed page and component follows this document. How screens behave is in [ux-guidelines.md](ux-guidelines.md).

- **Status:** Confirmed, 2026-12-02 (D-93). Existing pages are brought in line one at a time.
- **Scope:** Look and feel only. Architecture, Static Export, and the rule that the frontend only displays what the backend decides are unchanged (CLAUDE.md, D-02, D-61).
- **Related decisions:** D-23 (visual-first), D-41 (public pages), D-63 and D-64 (body map), D-65 (illustration style), D-69 (artwork), D-93 (this system), T-23 (screen design).

## 1. Direction

Rehavelis helps people check pain from muscles and tendons by themselves. The page should feel like a calm, careful instrument: clear, quiet, and trustworthy, never alarming and never playful.

- **One memorable element:** the body figure. It sits on a deep teal stage and is the hero of the home page and of the assessment. Everything around it stays plain and disciplined.
- **Coral has one job:** it marks *your* pain and *your* place: the selected body region or pain area and the current step. It is not a decoration and not a warning color.
- **Structure from borders and space, not shadows.** Flat surfaces, thin borders, generous spacing.
- **Words do the work.** Plain sentences, sentence case, no marketing claims, no medical claims (CLAUDE.md, "Clinical content").

Avoid: gradients, glassmorphism, neumorphism, decorative motion, stock photos of people in pain, emoji as icons, testimonials or ratings we do not have, percentages or gauges that suggest a diagnosis.

## 2. Color

### Brand colors (owner)

| Name | Hex | Use |
|---|---|---|
| Deep teal | `#0F4C4A` | Primary: headings, primary buttons, links, the body-map stage |
| Coral | `#F2785C` | Accent: selection and current position only |

The accent is coral `#F2785C` (owner, 2026-12-02).

### Tokens

Components use tokens only, never raw hex values.

| Token | Value | Role | Contrast |
|---|---|---|---|
| `--surface` | `#FFFFFF` | Page background | |
| `--surface-subtle` | `#F3F6F5` | Panels, inputs at rest, footer | |
| `--ink` | `#17201F` | Body text | 16.6:1 on surface |
| `--ink-muted` | `#5A6B69` | Secondary text | 5.6:1 on surface |
| `--line` | `#D5DEDC` | Borders, dividers | decorative |
| `--line-strong` | `#7A8F8C` | Input borders, control outlines | 3.4:1 on surface |
| `--primary` | `#0F4C4A` | Primary buttons, links, headings | 9.75:1 on surface |
| `--on-primary` | `#FFFFFF` | Text on primary | 9.75:1 |
| `--primary-hover` | `#0A3533` | Hover and pressed primary | |
| `--stage` | `#0A3533` | Body-map background (dark, D-65) | |
| `--on-stage` | `#ECEBE8` | Figure outlines and text on stage | 11.2:1 |
| `--figure-fill` | `#6B6967` | Muscle regions at rest (D-65) | |
| `--figure-fill-selectable` | `#8E8B87` | Regions that can be selected | |
| `--accent` | `#F2785C` | Selected region or area, current step marker | 4.9:1 against the stage; 3.5:1 against primary |
| `--on-accent` | `#17201F` | Text on accent fills | 6.0:1 |
| `--accent-text` | `#B8432A` | Coral used as text on light surfaces | 5.4:1 on surface |
| `--focus` | `#0F4C4A` on light, `#F2785C` on stage | Keyboard focus ring | ≥3:1 |
| `--danger` | `#B42318` | Errors only, always with text | 6.5:1 on surface |
| `--danger-subtle` | `#FDECEA` | Error message background | |
| `--success` | `#1F6B45` | Confirmations, always with text | 6.3:1 on surface |

Rules:
- White text on coral is not allowed (2.76:1). Coral fills carry `--on-accent` text.
- Coral is never used for errors, warnings, or safety stops, so that a selected pain area never looks like an alarm.
- Color is never the only signal. Selection also shows a thicker outline and a text label; errors show an icon and a message. This matters on the figure: coral and the gray region fill are close in lightness (1.2:1), so the outline and the label carry the selection.

Pages are light; the body map sits on a dark teal stage (owner, 2026-12-02). D-65 still applies to the figure itself (dark background, gray regions, light outlines). A dark mode for the light pages is not part of the MVP.

## 3. Typography

- **Family:** Atkinson Hyperlegible Next, loaded with `next/font/google` (no new dependency). Designed for legibility, including for readers with low vision. One family for headings and text; weight and size create the hierarchy.
- **Numbers:** `font-variant-numeric: tabular-nums` for doses (sets, repetitions, seconds).
- **Scale** (ratio 1.25, base 16 px, never below 14 px):

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| `text-display` | 39 / 44 px | 700 | Home page headline only |
| `text-h1` | 31 / 38 px | 700 | Page title |
| `text-h2` | 25 / 32 px | 650 | Section title, step title |
| `text-h3` | 20 / 28 px | 650 | Card and exercise title |
| `text-body` | 16 / 26 px | 400 | Body text (18 / 28 px for long reading pages) |
| `text-small` | 14 / 20 px | 400 | Captions, source notes |

- Line length at most 70 characters (`max-w-[70ch]`). Headings use `text-wrap: balance`.
- No all-caps labels, no letter-spaced eyebrows, no italic emphasis inside headings.

Atkinson Hyperlegible Next replaces Geist (owner, 2026-12-02).

## 4. Spacing, sizing, shape

- **Spacing scale (4 px base):** 4, 8, 12, 16, 24, 32, 48, 64, 96. Mobile page gutter 16 px; desktop 24 px.
- **Content widths:** reading pages 680 px; assessment steps 720 px; home page up to 1120 px.
- **Touch targets:** at least 44 × 44 px; at least 8 px between targets.
- **Radius:** 6 px for buttons and inputs, 12 px for panels and the stage, full round only for step markers.
- **Borders:** 1 px `--line` for panels, 1.5 px `--line-strong` for inputs. Selected options: 2 px `--primary`.
- **Shadows:** none on cards. One shadow is allowed for overlays (menus, dialogs): `0 8px 24px rgb(10 53 51 / 0.16)`.

## 5. Motion

- Only motion that answers the user: selection, opening, expanding, step change. Duration 150–200 ms, `ease-out`, transform and opacity only.
- No entrance animations, no parallax, no autoplay.
- `prefers-reduced-motion: reduce` turns all transitions off.

## 6. Components

Shared components live in `src/shared/ui/`. Each lists the states it must support.

| Component | Notes | States |
|---|---|---|
| Button (primary) | `--primary` fill, white text, 44 px min height | default, hover, focus, pressed, disabled, busy ("Saving…") |
| Button (secondary) | `--primary` 1.5 px border, primary text | same |
| Text link | `--primary`, underlined | default, hover, focus, visited not styled |
| Choice option | Full-width row with label; one tap selects (radio semantics) | default, hover, focus, selected (2 px primary border + check icon) |
| Text input | Visible label above, helper text below, error below | default, focus, invalid, disabled |
| Notice | Neutral panel with icon and text; variants info, error, success | |
| Safety stop panel | Plain `--surface-subtle` panel, strong heading, clear next action | single state |
| Step header | Stage name, step marker row (coral = current), back link | |
| Body map stage | `--stage` panel with front and back figure (D-64) | rest, hover, focus, selected |
| Exercise card | Media, title, dose table, instructions | media missing, video, placeholder drawing |
| Result summary | Possible pattern in plain words, what it means, next step | condition, multiple, inconclusive, elsewhere, safety stop |
| Skeleton | `--surface-subtle` blocks matching the final layout | |

Icons: one outline icon set drawn as inline SVG (no icon dependency unless approved), 20 or 24 px, `aria-hidden` when next to text.

## 7. Layout

- **Mobile first.** Breakpoints: 640 px (`sm`), 768 px (`md`), 1024 px (`lg`). Check at 375, 768, 1024, 1440 px; no horizontal scrolling.
- **Header:** wordmark left, one account link right (app pages). No navigation menu in the MVP; the footer holds About, Not a diagnosis, Sources, Licenses (D-41).
- **Assessment:** one task per screen, single column; the primary action stays at the end of the content and is never hidden behind a sticky bar that covers focus.
- **Home page:** see section 9.

## 8. Body map and pain areas (D-23, D-63 to D-65, D-69)

- The figure always sits on `--stage`. Front and back views side by side (D-64); on narrow screens they stay side by side at reduced size, never in a carousel.
- Selectable regions use `--figure-fill-selectable`; other muscles use `--figure-fill`. Hover and focus: `--on-stage` 2 px outline. Selected: `--accent` fill and a 2 px `--on-stage` outline, plus the region name in text below the figure ("Selected: shoulder").
- Labels name places, never muscles (FR-BM-6).

## 9. Home page structure (proposal)

1. **Hero:** headline and one sentence on what Rehavelis does and does not do; primary button "Start an assessment"; the body figure on the stage beside it (below on mobile). The figure is decorative here and leads to the assessment.
2. **How it works:** three plain steps that match the real flow: choose where it hurts, answer a few safety questions and try simple movements, see what your answers may fit and exercises to try. Numbered because it is a sequence.
3. **Learn:** links to the published overview pages (from the database at build time, D-90).
4. **Not a diagnosis:** one short, visible statement with a link to the disclaimer page.
5. Footer.

No testimonials, statistics, or claims of accuracy.

## 10. Implementation notes

- Tokens are CSS custom properties in `src/app/globals.css`, exposed to Tailwind through `@theme inline`. Components use Tailwind classes mapped to tokens, not arbitrary hex values.
- Fonts with `next/font/google` in `src/app/[locale]/layout.tsx`.
- Everything stays compatible with Static Export (D-02).
