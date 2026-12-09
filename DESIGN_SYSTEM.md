# StudyForge Design System & UI Guidelines

This document records the existing visual tokens, typography, layout structure, and CSS architecture of StudyForge (`src/styles.css`) so future UI refinement (including desktop publication tuning) remains cohesive and predictable.


> **Dec 2026 update: Forge redesign.** The dark theme is now a subtly moss-tinted charcoal (`--bg #121513`, `--accent #a9c9a0`), and it is the default. The light theme is warm paper (`--bg #f5f3ec`, `--accent #1d5a4a`). The fonts are Newsreader (titles and questions), Public Sans (reading and UI) and IBM Plex Mono (numbers and citations), all self-hosted. Subject accents (`--ice`, `--sediment`, `--ocean`, `--magma`, `--energy`) are used only inside diagrams. The six-tab left rail has been replaced by one slim bar. Composition rules live in `src/design/forge.css`, and the direction and its rationale are in `design/DIRECTION.md`. Where the tables below differ from `src/styles.css`, the stylesheet wins.

---

## 1. Visual Language & Palette Tokens

StudyForge uses a calm **editorial academic publication** aesthetic inspired by printed earth-science monographs and modern interactive essays—warm paper tones in Light mode and true neutral charcoal (no muddy green cast) in Dark mode.

### Light Theme (`:root`, default)
| Token | Value | Role |
|---|---|---|
| `--bg` | `#f8f8f5` | Warm off-white page canvas |
| `--surface` | `#ffffff` | Primary cards, reading stage, chart frames |
| `--surface-2` | `#f3f4ef` | Subtle callouts, secondary controls, table headers |
| `--text` | `#1c1e1d` | Primary body & heading ink |
| `--text-secondary` | `#464b47` | Secondary prose, list items |
| `--text-muted` | `#69706b` | Eyebrows, timestamps, metadata |
| `--accent` | `#1d5a4a` | Deep evergreen primary accent (actions, active underlines) |
| `--accent-ink` | `#174b3e` | High-contrast accessible evergreen text |
| `--accent-soft` | `rgba(29, 90, 74, 0.08)` | Subtle active fills & chips |
| `--warn` / `--warn-soft` | Warm ochre (`#a6621c`) | Misconceptions, missing-source notices, caution alerts |
| `--ok` / `--ok-soft` | Forest green | Mastery badges, verified answers |
| `--err` / `--err-soft` | Terracotta red | Incorrect answers, missed-item badges |

### Dark Theme (`[data-theme="dark"]`)
| Token | Value | Role |
|---|---|---|
| `--bg` | `#161719` | Neutral charcoal canvas |
| `--surface` | `#1e2023` | Elevated cards & panels |
| `--surface-2` | `#26292d` | Recessed callouts & interactive pills |
| `--text` | `#f4f2ee` | Warm off-white reading ink |
| `--accent` / `--accent-ink` | Bright sage-emerald | Accessible contrast on dark charcoal |

---

## 2. Typography System

- **Display / Editorial Headings (`--font-serif`):** Newsreader / Georgia serif (`26px–40px`, light-medium weight `500`, tight tracking). Used for page titles, chapter titles, and photographic course banners.
- **Body & UI Controls (`--font-sans`):** Clean humanist sans-serif (`14px–16px`, comfortable line-height `1.65` in reading prose, constrained reading measure `65ch–74ch`).
- **Data, Citations & Formulas (`--font-mono`):** Monospace (`11.5px–13.5px`) for slide numbers, PDF page citations, numerical outputs, formulas, and exam timers.

---

## 3. Core Layout Patterns

1. **Shell (`app-layout`):**
   - Collapsible Left Rail (`sidebar` / `sidebar.compact`) housing the Workspace Switcher (`GEOG 104 Lec 3`, `GEOG 178 Exam 2`, and archived `GEOG 104 Lab 2` when active/pinned), 6 view tabs (`Study Home`, `Full Review`, `Learn It`, `Practice Exam`, `Missed Bucket`, `Sources`), and theme/PWA controls.
   - Auto-compacts during `Learn It` so the reading publication and pinned PDF drawer maximize horizontal space.
   - **Distraction-Free Focus Mode (`app-layout.distraction-free`):** Hides sidebar and course topbar (`Esc` exits) for extended reading sessions.
2. **Photographic Course Cards (`.mc-active-grid`, `.mc-photo-banner`):**
   - Full-bleed landscape photographs with subtle bottom gradient scrim, course code/semester eyebrow, serif exam title, honest mastery counts, editable exam date picker, and direct launch actions.
3. **Continuous Interactive Publication (`Learn It` — `.pub-reader`, `.pub-chart-stage`, `.pub-split`):**
   - Single-column guided flow: Chapter Header → Visual Evidence (Cropped Professor Slides + Interactive SVG Lab) → Plain-Language Intuition & Glossary → Expandable Deeper Mechanism → Misconceptions → Guided Check → Independent Practice → Chapter Prev/Next Footer.
   - Collapsible / Pinnable PDF Drawer (`.pdf-overlay-drawer` / `.learn-pdf-pane`) synced directly to the cited PDF page & slide.
4. **Printable 8.5 × 11" Note-Sheet Layout (`.note-sheet-85x11`, `@media print`):**
   - Two-column compact print grid (`@page { size: letter portrait; margin: 0.45in; }`) that hides navigation chrome (`.no-print`) and auto-sorts struggled/pinned concepts to the top.

---

## 4. Known UI Polish Opportunities (Deferred for Dedicated UI Pass)

- Full-screen ultra-wide (`>=1600px`) desktop refinement of the `Learn It` publication stage and sticky visual-beside-prose split behavior.
- Further micro-typographic tuning and keyboard navigation shortcuts across practice exams.
