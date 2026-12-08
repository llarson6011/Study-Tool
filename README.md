# Study Forge

A local-first, multi-course adaptive academic learning and exam preparation web app built with **React + TypeScript + Vite**.

> **Privacy Note:** Keep this GitHub repository **Private** — `public/sources/` contains personal graded lab PDFs, course lecture slides, and textbook chapter scans.

---

## Active & Archived Workspaces

- **GEOG 104 — Lecture Exam 3** *(Active · Fall 2026, Dec 15)*: 7 Part 3 lecture decks (616 slides), 9 cropped professor slides, 6 guided topics, interactive plate/earthquake/glacial labs, and mixed-format exam prep.
- **GEOG 178 — Exam 2 Makeup** *(Active · Spring 2026)*: 10 second-half lecture decks (620 slides), 3 scanned textbook chapters (Ch. 10, 14, 16), Assignments #19–#27 Student Questions Bank (18 concept groups), 10 cropped slides (including Spring 2026 image-only visuals), interactive toxicology/ENSO/EROI labs, and an adaptive printable 8.5×11" Note-Sheet Draft.
- **GEOG 104 — Lab Exam 2** *(Completed & Archived)*: Preserved 100% intact with its own isolated progress (`study-forge-geog104-v2`), interactive Köppen walkthrough, 12-class USDA Soil Textural Triangle, graded Labs 6–8 drills, and Forms P/A/B practice exams.

---

## Quick Start

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open http://127.0.0.1:5173/ in your browser.

### Verification Commands

```bash
# TypeScript + Vite production build
npm run build

# Automated asset, citation, math & guardrail verification
node scripts/verify_studyforge.mjs
```

---

## Working With Both Antigravity & Claude

This repository is set up so you can switch freely between **Antigravity** and **Claude (Claude Code / Desktop)**:

1. **Shared Handoff Context:** [CLAUDE.md](./CLAUDE.md) and [STUDYFORGE_MASTER.md](./STUDYFORGE_MASTER.md) document every invariant, design token, storage key, and verification command.
2. **Syncing Changes:**
   - Before editing in either tool: `git pull --rebase origin main`
   - After editing & verifying: `git add -A && git commit -m "..." && git push origin main`
3. **Documentation Suite:**
   - [STUDYFORGE_MASTER.md](./STUDYFORGE_MASTER.md) — Architecture & directory map
   - [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Light/Dark tokens, typography & layout specs
   - [LEARNING_PRINCIPLES.md](./LEARNING_PRINCIPLES.md) — 5-level mastery & adaptive planner rules
   - [COURSE_INVENTORY.md](./COURSE_INVENTORY.md) — Deduplicated source inventory & missing-file log
   - [EXAM_COVERAGE.md](./EXAM_COVERAGE.md) — Source-to-concept coverage matrix
   - [ROADMAP.md](./ROADMAP.md) — Planned enhancements & Dec 10 ingestion checklist
   - [CHANGELOG.md](./CHANGELOG.md) — Version history
