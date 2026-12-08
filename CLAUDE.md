# CLAUDE.md — StudyForge Agent Handoff & Engineering Rules

Welcome! This repository is shared between **Claude** (Claude Code / Claude Desktop) and **Antigravity**. Read this file and [STUDYFORGE_MASTER.md](./STUDYFORGE_MASTER.md) before making changes so both agents stay 100% aligned.

---

## 1. Quick Commands

```bash
# Start live dev server (Node is in $HOME/nodejs/bin if not on default PATH)
npm run dev -- --host 127.0.0.1 --port 5173

# Type-check & production build (MUST pass with 0 errors before committing)
npm run build

# Automated asset, citation, math & guardrail verification (MUST pass 15/15)
node scripts/verify_studyforge.mjs

# Isolated QA preview server (NEVER test destructive flows on :5173!)
npx vite preview --host 127.0.0.1 --port 5174 --strictPort
```

---

## 2. Critical Invariants (Do Not Break)

1. **Preserve Archived GEOG 104 Lab Exam 2 (`geog104-lab2`):**
   - Its saved progress lives in `localStorage['study-forge-geog104-v2']` (`src/hooks/useStudyState.ts`).
   - Active courses (`geog104-lec3` and `geog178-exam2`) live in `localStorage['study-forge-multicourse-v1']` (`src/hooks/useMultiCourseState.ts`).
   - **Never** merge or overwrite these storage keys, and never delete or break `LearnItView`, `KoppenGuidedWalkthrough`, `PracticeExamView`, `ExamReviewSheetView`, `MissedBucketView`, or `SourcesView`.
2. **Never Fabricate Course Data:**
   - Do not invent missing Chapter 19 textbook pages, missing Dec 10 Coastal lecture slides, missing video transcripts, or missing original MC options on flagged student questions.
   - Always cite **PDF page** and **printed slide/textbook page** separately.
   - Always label grading basis accurately: `'Verified Course Key'` vs. `'Source-Grounded Rubric (AI-Judged)'`.
3. **Preserve Existing Editorial Visual Language (`DESIGN_SYSTEM.md`):**
   - Warm stone light theme (`#f8f8f5` bg, `#1d5a4a` deep evergreen accent) + true neutral charcoal dark theme (`#161719` bg, no muddy green cast).
   - If you refine the full-screen desktop `Learn It` publication layout, keep `src/styles.css` CSS variables intact and verify both Light and Dark themes plus mobile (`390×844`) and desktop (`1440px+`).
4. **Never Touch Live `:5173` `localStorage` During Automated Testing:**
   - Always run automated browser QA on an isolated preview port (`:5174`) and stop it afterward.

---

## 3. Where Everything Lives

- **Architecture & Inventory:** [STUDYFORGE_MASTER.md](./STUDYFORGE_MASTER.md), [COURSE_INVENTORY.md](./COURSE_INVENTORY.md), [EXAM_COVERAGE.md](./EXAM_COVERAGE.md)
- **Visual System & Pedagogy:** [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md), [LEARNING_PRINCIPLES.md](./LEARNING_PRINCIPLES.md)
- **Roadmap & History:** [ROADMAP.md](./ROADMAP.md), [CHANGELOG.md](./CHANGELOG.md)
- **Shell & Routing:** `src/App.tsx`, `src/styles.css`
- **Multi-Course Hub & Views:** `src/components/MultiCourseHomeView.tsx`, `src/components/CourseWorkspaceViews.tsx`, `src/components/CourseVisualLabs.tsx`
- **Course Data & Planner:** `src/data/courseRegistry.ts`, `src/data/geog104Lec3.ts`, `src/data/geog178Exam2.ts`, `src/data/geog178StudentQuestions.ts`

---

## 4. Multi-Agent Git Sync Workflow (Antigravity ↔ Claude)

Before starting work:
```bash
git pull --rebase origin main
```

After completing and verifying work (`npm run build` + `node scripts/verify_studyforge.mjs`):
```bash
# Update CHANGELOG.md if adding features or content
git add -A
git commit -m "<type>: <concise description>"
git push origin main
```
