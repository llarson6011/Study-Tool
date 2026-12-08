# StudyForge Master Architecture & Engineering Reference

**Project:** StudyForge — Multi-Course Adaptive Academic Learning & Exam Preparation Environment
**Location:** `/Users/landon/Projects/study-forge` *(symlinked from `~/.gemini/antigravity/scratch/study-forge`)*
**GitHub Remote:** `https://github.com/llarson6011/Study-Tool.git` *(Private)*
**Stack:** React 19 + TypeScript 5 + Vite 8 + `pdfjs-dist` (local PDF rendering) + `lucide-react` + PWA (`manifest.webmanifest`)
**Live Dev Server:** `http://127.0.0.1:5173/` (`npm run dev -- --host 127.0.0.1 --port 5173`)

---

## 1. Mission & Multi-Course Hierarchy

StudyForge serves as an evidence-grounded primary instructor, interactive study studio, exam preparation platform, and concept-level mastery tracker. It isolates coursework by **course and exam workspace** so completed exams stay intact without cluttering active study queues:

| Workspace ID | Course & Exam | Status | Storage Key |
|---|---|---|---|
| `geog104-lec3` | **GEOG 104 — Lecture Exam 3** (Fall 2026, Dr. H. Jol · Dec 15, 2026) | **Active** | `study-forge-multicourse-v1` |
| `geog178-exam2` | **GEOG 178 — Exam 2 Makeup** (Spring 2026, Dr. H. Jol · Makeup date user-editable) | **Active** | `study-forge-multicourse-v1` |
| `geog104-lab2` | **GEOG 104 — Lab Exam 2** (Labs 6–9 + Lab 5) | **Completed & Archived** | `study-forge-geog104-v2` |
| *(Future)* | **GEOG 200 / GIS** | Extensible via `ACTIVE_WORKSPACES` registry | Isolated per workspace ID |

---

## 2. Directory & Module Architecture

```text
study-forge/
├── public/
│   ├── images/                   # Photographic course banners (braided-river, biome, canyon, soil, fluvial)
│   ├── sources/
│   │   ├── *.pdf                 # Preserved GEOG 104 Lab Exam 2 PDFs (15 files)
│   │   ├── geog104-lec3/         # 7 Fall 2026 Part 3 lecture slide PDFs (Nov 12 – Dec 8)
│   │   └── geog178-exam2/        # 15 Spring 2026 files (Syllabus, Student Qs, Ch. 10/14/16, 10 lectures)
│   └── slides/
│       ├── geog104-lec3/         # 9 razor-sharp individually cropped professor slides (2.8× JPG)
│       └── geog178-exam2/        # 10 individually cropped professor slides (incl. pure image-only slides)
├── scripts/
│   ├── extract_course_inventory.mjs   # Multi-slide 6-up (3×2) extractor reading printed slide numbers
│   ├── crop_key_slides.js             # JXA PDFKit+CoreGraphics exact single-slide cropper
│   ├── verify_studyforge.mjs          # Independent asset, citation, math & guardrail test suite
│   └── cache/                         # Cached structured extractions (1,236 slides + 87 textbook pages)
└── src/
    ├── App.tsx                   # Multi-course shell, left-rail workspace switcher, Focus Mode & routing
    ├── styles.css                # Complete light/dark editorial token system + 8.5×11" print layout
    ├── types.ts                  # Preserved Lab Exam 2 types
    ├── types/courses.ts          # Reusable multi-course types (5 mastery levels, mixed exams, student Qs)
    ├── hooks/
    │   ├── useStudyState.ts      # Preserved Lab Exam 2 state (`study-forge-geog104-v2`)
    │   └── useMultiCourseState.ts # Isolated active exam state (`study-forge-multicourse-v1`)
    ├── data/
    │   ├── courseRegistry.ts     # Workspace registry, EROI/Earthquake math, grader, 90-min Adaptive Planner
    │   ├── geog104Lec3.ts        # GEOG 104 Lec 3: 8 sources, 6 topics, 9 cropped slides, 7 exam Qs
    │   ├── geog178Exam2.ts       # GEOG 178 Exam 2: 15 sources, 10 topics (5 units), 10 slides, 8 exam Qs
    │   ├── geog178StudentQuestions.ts # 18 concept-grouped records from Assignments #19–#27
    │   └── (topics.ts, examBank.ts, sources.ts, drills.ts) # Preserved Lab Exam 2 data
    └── components/
        ├── MultiCourseHomeView.tsx    # Unified Active Hub, 90-min daily plan, Archived Lab 2 section
        ├── CourseWorkspaceViews.tsx   # CourseLearnView, CourseExamView, CourseFullReviewView (+ 8.5×11" Note Sheet), CourseMissedBucketView, CourseSourcesView
        ├── CourseVisualLabs.tsx       # 8 interactive SVG labs (Plate Boundaries, EQ Scale, Glaciers, Trophic 10%, Biomagnification/Endocrine, ENSO/Gyres, Bleaching/Fishing, EROI/Rebound)
        ├── PdfSourceViewer.tsx        # Reusable PDF.js viewer jumping to exact PDF page + highlight label
        └── (HomeView, LearnItView, KoppenGuidedWalkthrough, PracticeExamView, ExamReviewSheetView, MissedBucketView, SourcesView) # Preserved Lab Exam 2 UI
```

---

## 3. Core Architectural Principles

1. **Zero Data Cross-Contamination:** Active exam state (`study-forge-multicourse-v1`) is completely decoupled from archived Lab Exam 2 state (`study-forge-geog104-v2`). Resetting one course never affects another.
2. **Exact Source Provenance:** Multi-slide 6-up handout PDFs record **both** PDF page number and the professor's printed slide number read beneath each frame (never assumed 1..N). Scanned textbook chapters record **both** PDF page and printed textbook page (`Ch. 10: printed = pdf + 239`, `Ch. 14: pdf + 357`, `Ch. 16: pdf + 419`).
3. **Honest Grading & Missing-Source Transparency:** Every graded exam question explicitly labels its grading basis as either **`Verified Course Key`** or **`Source-Grounded Rubric (AI-Judged)`**. Missing lectures (Dec 10 Coastal), missing textbook PDFs (Ch. 19), missing video links, and incomplete student prompts are surfaced openly rather than filled in with invented material.
4. **Adaptive Daily Planning:** Default **90 min/day** (adjustable `60 / 90 / 120 / 150 min`), interleaved across active exams, respecting prerequisite chains, automatically recalculating from current mastery whenever a study day is missed, and warning honestly when remaining workload exceeds the current daily pace.

---

## 4. Verification & Git Checkpoints

- **Checkpoint 1:** `e9ff513` (`checkpoint-pre-learning-upgrade`) — Prior to Learn It publication redesign.
- **Checkpoint 2:** `99872d9` (`checkpoint-pre-multicourse-expansion`) — Clean snapshot before multi-course expansion.
- **Build check:** `npm run build` (`tsc -b && vite build`) — 0 TypeScript or bundle errors.
- **Automated audit:** `node scripts/verify_studyforge.mjs` — verifies all 38 PDFs, 23 slide references, citation page bounds, EROI/Earthquake/Lab 2 math, and transparency guardrails.
- **QA Isolation Rule:** Never run automated browser tests against `http://127.0.0.1:5173/` (which holds the user's live `localStorage`). Always test against an isolated `npx vite preview --host 127.0.0.1 --port 5174 --strictPort` server and stop it afterward.
