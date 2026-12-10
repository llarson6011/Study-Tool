# StudyForge Changelog

## 2026-12-10 — GEOG 104 Dec 10 lecture + slide-ID practice
- Added `Geog104 Dec10.pdf` (Dr. Jol) as source `g104-dec10` with 21 slide crops in `public/slides/geog104-lec3/dec10-*`.
- Rewrote Unit 4 (Glacial Deposition) with Dec 10 content: erratics, glaciofluvial/outwash, drumlins, eskers, kettles, reading ice direction.
- 13 new visual-ID exam questions (g104-e8 … e20), answer-revealing labels cropped out; correct option varies.
- Notices: Dec 10 no longer pending; coastal Ch. 16 is Reading #6 only (pp. 482, 487 not uploaded); review sheet due Dec 11.

## v3.2.0 — 2026-12-10 — Step-by-step plate tectonics (beginner-first)

### Added
- **Guided path "Plate tectonics, from the beginning"** (`src/learn/paths/`), now the GEOG 104 Study start. 17 small concepts in 4 parts (what Earth is made of → continental drift → sea-floor proof → plate boundaries), 30 terms, 37 questions. Every concept only uses terms already taught; `node --experimental-strip-types scripts/check_paths.mts` checks this.
- Quizlet-Learn-style rounds: short idea card with its lecture slide → recognise each new term → recall it from memory (typed) → picture, understanding and explain questions, with earlier terms mixed back in. Misses show the answer, a plainer explanation and the picture, and come back a few steps later; two misses on one idea bring back a simpler re-teach. "I know this already" tests out of an idea.
- Progress per term (taught → recognised → recalled → solid on two days) and per question, with spaced review (1, 3, 7, 14 days). Separate key `study-forge-guided-v1`, synced in the hosted copy.
- 22 new slide crops from the Nov 12/17 lecture PDFs in `public/slides/geog104-lec3/path/` (question versions hide titles and captions that give the answer). Each card cites lecture, slide and PDF page; background not on a slide is labelled as such.
- `scripts/sim_guided.mts` simulates seven kinds of learner through the path to prove it always finishes.

### Changed
- Session screen is one card: thin progress line, the idea or question, a picture, the answer, one next button. The app bar and analytics are hidden during a session. The mixed review of all topics stays one click away.

### Fixed
- Top bar and lesson rail no longer overlap at narrow window widths; Folio opening shows the topic's first slide when there is no photo.

## v3.1.0 — 2026-12-10 — Calmer start + online copy with sync

### Changed
- **Calmer start screen.** One "Start" (or "Continue") button with a one-line plan; length, focus and "test me first" sit behind "Change length or focus"; progress by topic is folded away. Session labels are plain ("Quick check", "From memory", "Explain it").
- App icon is monochrome.

### Added
- **Hosted build** (`node scripts/build_artifact.mjs <out>`): a private claude.ai artifact copy that runs on any computer. Relative asset paths, no service worker.
- **Progress sync** (`src/sync/cloudSync.ts`): in the hosted copy, each progress key (Lab 2 archive, active courses, study memory, unfinished session, prefs, lesson UI) is mirrored to the owner's private artifact database; newest write per key wins, pulled on open and whenever the window regains focus. Does nothing on localhost.
- Hosted copy ships without the course PDFs; the source viewer offers "Add course PDFs" (stored privately with the artifact, matched by file name, 32 MB per file).

## v3.0.0 — 2026-12-10 — Study sessions + monochrome (branch ui/redesign-learning-experience)

### Changed
- **Monochrome interface.** White / off-white light theme and black / charcoal dark theme; black-or-white primary controls. No green tint, themed palette or decorative gradients. Colour is kept for right/wrong feedback and science visuals.
- **Study is the new home.** Opening the app goes to one adaptive session (Learn → Recall → Apply → Retain) over the real GEOG 104 and GEOG 178 data. Nav: Study · Lessons · Practice exam · Missed · Review · Sources.

### Added
- `src/learn/bank.ts`: term bank built from topic terms (compound entries split, typed-answer grading with typo tolerance and alternates).
- `src/learn/memory.ts`: spaced-retrieval memory in its own key `study-forge-learn-v1` (resumable session in `study-forge-session-v1`). Recognition, recall, understanding, visual and application tracked separately; a term counts as retained only after recall on 2+ separate days. Reviews are scheduled before the exam date.
- `src/learn/session.ts`: session planner. Small groups of terms, then MC both directions, typed recall or self-rated flashcards, concept checks, misconception true/false, real practice-exam questions, verified assignment questions and an explain-it task. Missed items get corrective feedback and return later in the session (at most 3 times); successive-relearning criterion (one clean recall, or two after a miss).
- `src/components/study/StudyView.tsx` + `src/design/study.css`: start screen (focus: recommended, weakest, whole exam, terms, unit, lecture, topic; 10–60 min; "test me first"), full-screen session with keyboard shortcuts (1–4, 0, Space, T/F, Enter, E explain, S source, Esc), visual explanation overlay that returns to the same question, source sheet, and an end summary (demonstrated, still weak, not studied, due tomorrow).
- Concept, exam and explain outcomes still feed the existing mastery store, so Missed and Review keep working.

### Fixed (course data)
- GEOG 104 practice exam Q4 (liquefaction): the image was the Slide 48 mechanism diagram titled "Liquefaction", not a photo. It now uses the tipped-building photo from Slide 50 (PDF p. 7), cropped without its title; citation updated.
- GEOG 104 practice exam Q6 (cirque): the slide photo is cropped above its "Upper Thornton Lake Cirque (WA)" title. Original slide images are kept.

### Unchanged
- Lessons (visual Learn It), practice exam, Missed, Review, Sources, Lab Exam 2 archive and both existing storage keys.

## v2.2.0 — 2026-12-09 — Forge compositions (branch ui/redesign-learning-experience)

### Changed
- **Atlas, Folio and Lens coexist.** One Learn engine, three content-driven compositions (see design/DIRECTION.md). Same topic data, checks, practice, sources and mastery in all three.
- **Lens canvas for El Niño** with a Natural Earth Pacific basemap, state toggle, thermocline section and an optional, unscored map task.
- **Resume where you stopped**: last topic per course and last section per topic (UI-only key `study-forge-forge-ui-v1`); revisits skip the full photo intro.
- **Lesson rail**: prev/next concept, richer topic menu, labelled sections, View menu (layout + depth), Practice jump. `[` / `]` keys.
- **Readability and spacing**: no faded content text, tighter section rhythm.

## v2.1.0 — 2026-12-09 — Forge redesign (branch ui/redesign-learning-experience)

### Changed
- **New look.** Moss-charcoal dark is now the default, alongside a warm paper light theme. Newsreader, Public Sans and IBM Plex Mono are self-hosted.
- **Navigation.** One slim contextual bar replaces the six-tab left rail and the mobile header.
- **Learn It rebuilt** (`ForgeLearnView`):
  - Each lesson opens on a photo or on its diagram.
  - The interactive lab gets a wide band of its own.
  - The explanation reads as an essay with a source margin, and lecture slides are shown large.
  - The check is optional, and there is a separate practice band.
  - A next-concept plate leads on, and sources open in a sheet that can be pinned.
- **Home rebuilt** (`ForgeHomeView`): a cover photo with today's real plan, then course plates listing their concepts.
- **Other pages restyled.** Practice, Missed, Review, Sources and the Lab 2 archive have fewer boxes and editorial headings.

### Added
- 15 openly licensed photographs (`public/photos/CREDITS.json`).
- Three design concepts (`design/concepts/`) and the decision record (`design/DIRECTION.md`).

### Unchanged
- Course data, hooks, storage keys, grading logic and the Lab 2 views.

## v2.0.0 — 2026-12-08 — Multi-Course Expansion (GEOG 104 Lec 3 + GEOG 178 Exam 2 + Archived Lab 2)

### Added
- **Multi-Course Architecture & Storage Isolation:**
  - `src/types/courses.ts`: 5-level concept mastery model (`not_learned`, `recognized`, `assisted`, `understood`, `independent_mastery`), slide evidence records, missing-resource notices, mixed-format exam items, and student question records.
  - `src/hooks/useMultiCourseState.ts`: Isolated persistence under `localStorage['study-forge-multicourse-v1']`, preserving `localStorage['study-forge-geog104-v2']` untouched for archived Lab Exam 2.
  - `src/data/courseRegistry.ts`: Active workspace registry, pure verified calculators (`computeEroiAndNetEnergy`, `computeEarthquakeScaleRatio`), mixed-format grader labeling `Verified Course Key` vs. `Source-Grounded Rubric (AI-Judged)`, and 90-minute/day Adaptive Daily Study Planner with prerequisite ordering and missed-day auto-redistribution.
- **Course Ingestion & Multi-Slide Visual Extraction:**
  - `scripts/extract_course_inventory.mjs`: Extracted 1,236 individual slides across 17 6-up lecture PDFs (reading exact printed slide numbers beneath each frame) plus 87 scanned textbook pages (`Ch. 10`, `Ch. 14`, `Ch. 16`).
  - `scripts/crop_key_slides.js`: Cropped 19 high-resolution individual professor slides into `public/slides/geog104-lec3/` (9 slides) and `public/slides/geog178-exam2/` (10 slides, including Spring 2026 pure image-only slides).
- **GEOG 104 — Lecture Exam 3 (`src/data/geog104Lec3.ts`):**
  - 8 sources (7 Part 3 lectures Nov 12 – Dec 8 + syllabus), 6 structured topics covering Ch. 11, 12, 14, 17 + Ch. 16 preview, 9 cropped slides, 7 mixed-format exam questions, and transparent notices for pending Dec 10 Coastal lecture & referenced videos.
- **GEOG 178 — Exam 2 Makeup (`src/data/geog178Exam2.ts`, `src/data/geog178StudentQuestions.ts`):**
  - 15 sources (syllabus, Assignments #19–#27 student questions, Ch. 10/14/16 scanned PDFs, 10 lectures Mar 24 – May 7), 10 topics across 5 units (incl. Ch. 19 from lectures and Unit 5 Spring 2026 current-events image slides), 18 concept-grouped student question records with verbatim wording & honest incomplete/ambiguous flags, 8 mixed-format exam questions, and explicit discrepancy notices (`Notes_Exam2_S2026.doc`, missing Ch. 19 text scan, April 21/23 presentation days, missing videos).
- **8 Interactive Course Visual Labs (`src/components/CourseVisualLabs.tsx`):**
  - Plate Boundaries, Logarithmic Earthquake Scale, Glacial Erosion/Deposition + Till vs. Outwash, 10% Trophic Pyramid, Biomagnification + Endocrine Receptor Mimic/Blocker, Normal Pacific vs. El Niño + 5 Gyres, Coral Bleaching + 4 Fishing Methods, and EROI/Net Energy + Rebound Effect Simulator.
- **Multi-Course Hub, Workspace Views & 8.5×11" Note Sheet (`src/components/MultiCourseHomeView.tsx`, `src/components/CourseWorkspaceViews.tsx`):**
  - Unified Study Home with photographic course cards, editable exam dates, adjustable daily budget (`60/90/120/150 min`), and Completed & Archived section for GEOG 104 Lab Exam 2.
  - Publication-style `CourseLearnView` with cropped slides, interactive labs, Focus Mode, and pinnable PDF drawer.
  - `CourseExamView` with Diagnostic + confidence ratings, Study Mode (2-tier hints + visual labs), Timed Exam Mode (hints/reveals locked), and GEOG 178 Student Questions Bank.
  - `CourseFullReviewView` with Quiz Mode and printable two-column 8.5×11" GEOG 178 Note-Sheet Draft auto-prioritizing struggled/pinned topics.
- **Permanent Documentation & Automated Verification:**
  - Added `STUDYFORGE_MASTER.md`, `DESIGN_SYSTEM.md`, `LEARNING_PRINCIPLES.md`, `COURSE_INVENTORY.md`, `EXAM_COVERAGE.md`, `ROADMAP.md`, `CHANGELOG.md`, and `scripts/verify_studyforge.mjs`.

### Preserved
- 100% of **GEOG 104 Lab Exam 2** (`geog104-lab2`) remains intact in the Completed & Archived section with its own `localStorage['study-forge-geog104-v2']`, Köppen walkthrough, 12-class USDA Soil Textural Triangle, graded Labs 6–8 fixes, Practice Exam Forms P/A/B, and Full Exam Review.

---

## v1.5.0 — 2026-12-08 — Interactive Publication Learn It Redesign & Full Exam Review
- Git checkpoint `99872d9` (`checkpoint-pre-multicourse-expansion`).
- Redesigned `LearnItView` into a calm, distraction-free interactive publication with Focus Mode, pinnable/resizable PDF drawer, and interactive Köppen Guided Walkthrough (`KoppenGuidedWalkthrough.tsx`).
- Added single-button Full Exam Review (`ExamReviewSheetView.tsx`) and 5-layer Study Mode feedback (`LayeredExplanationPanel.tsx`).

## v1.0.0 — 2026-12-07 — Initial StudyForge GEOG 104 Lab Exam 2 Release
- Git checkpoint `e9ff513` (`checkpoint-pre-learning-upgrade`).
- Built initial Vite + React + TypeScript PWA with warm stone light theme, true neutral charcoal dark theme, 10 lab visual charts, graded Labs 6–8 error drills, and Forms P/A/B practice exams.
