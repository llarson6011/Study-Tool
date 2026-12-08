# StudyForge Roadmap & Future Expansion Plan

## Completed Milestones
- **v1.0 — GEOG 104 Lab Exam 2 Foundation:** 10 lab topics, graded Labs 6–8 error tracking, Practice Exam Forms P/A/B, Missed Bucket drills, 10 interactive charts (including 12-class USDA triangle), and PDF source viewer.
- **v1.5 — Publication-Style Learn It & Full Exam Review:** Continuous interactive-publication Learn It workspace, interactive Köppen Guided Walkthrough, Focus Mode, pinnable PDF drawer, 5-layer Study Mode feedback, and 1-click Full Exam Review sheet.
- **v2.0 — Multi-Course Adaptive Platform (Current):**
  - Parallel active workspaces for **GEOG 104 Lecture Exam 3** (Dec 15) and **GEOG 178 Exam 2 Makeup** (Spring 2026).
  - Clean archiving of **GEOG 104 Lab Exam 2** (`study-forge-geog104-v2` untouched).
  - Exact 6-up slide extraction (1,236 slides) + 19 individually cropped professor slides including pure image-only slides.
  - 8 new interactive SVG visual labs (Plate Boundaries, Earthquake Scale, Glaciers, 10% Trophic Rule, Biomagnification/Endocrine, ENSO/Gyres, Coral Bleaching/Fishing, EROI & Rebound Effect).
  - Diagnostics, Study Mode vs. Timed Exam Mode, GEOG 178 Student Questions Bank (18 concept-grouped records with honest incomplete/ambiguous flags), 5-level mastery tracker, 90-min/day Adaptive Planner with missed-day auto-redistribution, and printable 8.5×11" GEOG 178 Note-Sheet Draft.

---

## Near-Term Additions (As Course Materials Arrive)
1. **Ingest GEOG 104 December 10 Lecture (Ch. 16 Coastal Processes & Exam 3 Overview):**
   - Run `scripts/extract_course_inventory.mjs` on the uploaded Dec 10 PDF, crop key coastal landform slides (wave refraction, longshore drift, spits, tombolo, barrier islands, sea stacks), and upgrade `g104-t6-glacial-deposition-coastal` (or add a dedicated Topic 7) + coastal exam questions.
2. **GEOG 178 Confirmations from Dr. Jol:**
   - Lock in the confirmed makeup exam date in the home hub date picker.
   - Confirm whether `Ch. 10, 14, 16, 19` is final (resolving `Notes_Exam2_S2026.doc`'s typo) and whether the 8.5×11" note sheet is allowed on the makeup exam.
   - Optionally ingest Chapter 19 textbook PDF if obtained.

---

## Planned Dedicated UI Refinement (Next Session / Claude Handoff)
- Full-screen ultra-wide desktop (`>=1440px` / `>=1680px`) layout refinement for the `Learn It` publication workspace (visual-beside-prose sticky choreography, generous horizontal rhythm).
- Keyboard shortcuts across lessons and exams (`J/K` or `←/→` chapter navigation, `F` for Focus mode).

---

## Future Semesters (Extensible Registry)
- **GEOG 200 / GIS & Additional Courses:** Add new course definitions to `src/data/` and register them in `ACTIVE_WORKSPACES` (`src/data/courseRegistry.ts`)—automatically inheriting the publication reader, PDF drawer, visual lab mount, diagnostic/exam engine, 5-level mastery tracking, and adaptive daily planner.
- **Optional Code Splitting:** Lazy-load per-course data modules and `pdfjs-dist` worker chunks to keep initial bundle under 500 kB.
