# StudyForge Learning Principles & Pedagogical Specification

StudyForge is engineered to **teach unfamiliar coursework from first principles**, not merely display textbook summaries or run rote flashcards. These principles govern every lesson, interactive lab, assessment, and adaptive recommendation.

---

## 1. Teach Assuming Zero Prior Lecture Exposure

Because students may have missed classroom instruction (specifically GEOG 178 second-half lectures), every lesson follows an explicit **visual-first, mechanism-first progression**:
1. **Plain-Language Core Intuition:** Explain the physical or environmental mechanism in clear everyday terms *before* introducing dense terminology.
2. **Embedded Visual Evidence:** Show the professor's actual cropped lecture slide (separating **Observed Slide Facts** from **Inferred Classroom Intent**) alongside an **Interactive Visual Lab** where the learner manipulates parameters directly (plate boundaries, earthquake magnitude deltas, trophic pyramid 10% cascade, biomagnification, Pacific Walker circulation/El Niño, EROI & rebound effect).
3. **Inline Symbol & Term Glossary:** Define every technical term, acronym, and symbol (`EROI`, `LD50`, `ENSO`, `CAFO`, `IPM`, `P-wave/S-wave`, `till vs. outwash`) where it appears.
4. **Progressive Depth (`Standard` vs. `Deep`):** Hide advanced quantitative details or edge cases inside expandable panels so the primary reading path stays calm and uncluttered.
5. **Explicit Misconception Correction:** Contrast common exam traps directly (`Myth` vs. `Reality`) so false mental models are dismantled before testing.

---

## 2. Five-Level Mastery Model (No False Mastery)

StudyForge strictly distinguishes **passive recognition** and **hint-assisted solving** from **true independent exam readiness**:

| Mastery Level | Code | Meaning | Requirement |
|---|---|---|---|
| **Not yet learned** | `not_learned` | Untouched or flagged "New" in diagnostic | Default state |
| **Recognized** | `recognized` | Familiar term/slide, cannot explain or apply independently | Diagnostic self-rating or missed recall |
| **Solved with assistance** | `assisted` | Answered correctly only after viewing hints or walkthroughs | Assisted check; **does not advance independent streak** |
| **Understood** | `understood` | Correct independent answers, building durability | 1–2 consecutive unassisted correct solves |
| **Independent Mastery** | `independent_mastery` | Reliable unassisted exam performance | **3 consecutive unassisted correct solves** without hints |

---

## 3. Assessment Separation: Study Mode vs. Timed Exam Mode

- **Diagnostic Assessment:** Fast per-course baseline combining conceptual prompts with explicit confidence tagging (`I know this` / `Recognize only` / `New to me`) to calibrate the Adaptive Daily Plan immediately.
- **Study Mode:** Per-question checking, progressive two-tier hints (`Hint 1/2`, `Stronger hint 2/2`), step-by-step walkthroughs, and `"Show me visually"` links directly to the topic's interactive SVG lab.
- **Timed Exam Mode:** Strict exam discipline — hints, walkthroughs, and immediate answer reveals are **locked** until final submission.
- **Mixed Formats & Grading Honesty:** Supports Multiple Choice, Matching, Calculation, Visual Slide Identification, Short Answer, and Written Explanations. Every graded item states whether evaluation used a **`Verified Course Key`** (deterministic MC/matching/numeric math) or a **`Source-Grounded Rubric (AI-Judged)`** (concept-criterion rubric for free-response writing).

---

## 4. Adaptive 7–10 Day Scheduling & Interleaving

- **Realistic Daily Cap:** Defaults to **90 minutes/day** (user-adjustable `60 / 90 / 120 / 150 min`) across both active exams.
- **Prerequisite Ordering:** Foundational concepts (e.g., Earth's interior & plate tectonics before earthquakes/tsunamis; 10% trophic efficiency before industrial livestock & aquaculture) are scheduled before dependent topics.
- **Interleaved Practice & Spaced Retrieval:** Balances GEOG 104 (confirmed Dec 15 exam) and GEOG 178 (makeup exam) in each day's session rather than cramming one course to exhaustion.
- **Automatic Missed-Day Redistribution:** Because the queue recomputes dynamically from live mastery states and remaining days, missing a study day never produces demoralizing "overdue" backlogs—it cleanly re-prioritizes high-yield gaps and warns honestly if remaining hours exceed the daily pace.
- **Archived Isolation:** Completed exams (`GEOG 104 Lab Exam 2`) are excluded from daily planning unless explicitly reactivated.
