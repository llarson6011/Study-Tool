import { GEOG104_EXAM_BANK } from './geog104ExamBank';
import { GEOG178_EXAM_BANK } from './geog178ExamBank';
import type { SourceDocument } from '../types';
import type {
  ConceptMasteryLevel,
  ConceptProgress,
  CourseExamQuestion,
  CourseTopic,
  MissingResourceNotice,
  MultiCourseState,
  WorkspaceId,
} from '../types/courses';
import { GEOG178_PRACTICE_BANK } from './geog178PracticeBank';
import {
  GEOG104_LEC3_EXAM_QUESTIONS,
  GEOG104_LEC3_MISSING_NOTICES,
  GEOG104_LEC3_SOURCES,
  GEOG104_LEC3_TOPICS,
} from './geog104Lec3';
import {
  GEOG178_EXAM2_MISSING_NOTICES,
  GEOG178_EXAM2_QUESTIONS,
  GEOG178_EXAM2_SOURCES,
  GEOG178_EXAM2_TOPICS,
} from './geog178Exam2';

export interface ActiveWorkspaceMeta {
  id: 'geog104-lec3' | 'geog178-exam2';
  courseCode: 'GEOG 104' | 'GEOG 178';
  courseTitle: string;
  examTitle: string;
  semester: string;
  instructor: string;
  defaultExamDate: string; // YYYY-MM-DD or '' if unconfirmed
  examWeightNote: string;
  heroImage: string;
  heroImageAlt: string;
  subtitle: string;
  topics: CourseTopic[];
  sources: SourceDocument[];
  examQuestions: CourseExamQuestion[];
  missingNotices: MissingResourceNotice[];
  supportsNoteSheet: boolean;
}

export const ACTIVE_WORKSPACES: Record<'geog104-lec3' | 'geog178-exam2', ActiveWorkspaceMeta> = {
  'geog104-lec3': {
    id: 'geog104-lec3',
    courseCode: 'GEOG 104',
    courseTitle: 'Physical Geography & The Environment',
    examTitle: 'Lecture Exam 3 (Part 3 · Dr. H. Jol)',
    semester: 'Fall 2026',
    instructor: 'Dr. H. Jol',
    defaultExamDate: '2026-12-15',
    examWeightNote: 'Scheduled Tue Dec 15, 2026 (Syllabus p. 5) · Part 3: Nov 12 – Dec 10',
    heroImage: '/images/lab8-aerial-geomorphology.jpg',
    heroImageAlt: 'Tectonic canyon strata and sculpted alpine landscapes for GEOG 104 Lecture Exam 3',
    subtitle: 'Plate tectonics, earthquakes/tsunamis, fluvial Ch. 14, glaciers Ch. 17 (+ Dec 10 Coastal pending)',
    topics: GEOG104_LEC3_TOPICS,
    sources: GEOG104_LEC3_SOURCES,
    examQuestions: [...GEOG104_LEC3_EXAM_QUESTIONS, ...GEOG104_EXAM_BANK],
    missingNotices: GEOG104_LEC3_MISSING_NOTICES,
    supportsNoteSheet: false,
  },
  'geog178-exam2': {
    id: 'geog178-exam2',
    courseCode: 'GEOG 178',
    courseTitle: 'Conservation of the Environment',
    examTitle: 'Exam 2 Makeup (Second Half · Dr. H. Jol)',
    semester: 'Spring 2026',
    instructor: 'Dr. H. Jol',
    defaultExamDate: '2026-12-14', // Owner believes Mon Dec 14 (stated Dec 10); editable in the app
    examWeightNote: 'Original exam worth 15.5% · Makeup date, format & note-sheet rules pending confirmation',
    heroImage: '/images/lab9-fluvial.jpg',
    heroImageAlt: 'Coastal ecosystems, sustainable agriculture, and watershed landscapes for GEOG 178 Exam 2',
    subtitle: 'Ch. 10 Agriculture, Ch. 14 Toxicology, Ch. 16 Marine/ENSO, Ch. 19 Fossil Fuels/EROI & Spring 2026 Visuals',
    topics: GEOG178_EXAM2_TOPICS,
    sources: GEOG178_EXAM2_SOURCES,
    examQuestions: [...GEOG178_EXAM2_QUESTIONS, ...GEOG178_PRACTICE_BANK, ...GEOG178_EXAM_BANK],
    missingNotices: GEOG178_EXAM2_MISSING_NOTICES,
    supportsNoteSheet: true,
  },
};

export function getActiveWorkspaceMeta(id: WorkspaceId): ActiveWorkspaceMeta | null {
  if (id === 'geog104-lec3' || id === 'geog178-exam2') {
    return ACTIVE_WORKSPACES[id];
  }
  return null;
}

/**
 * Pure, independently verifiable EROI & Net Energy computation (May 5 Slides 24–25)
 */
export function computeEroiAndNetEnergy(energyReturned: number, energyInvested: number): {
  netEnergy: number;
  eroi: number;
  isPositiveGain: boolean;
} {
  const safeInv = Math.max(0.0001, energyInvested);
  const netEnergy = Math.round((energyReturned - energyInvested) * 100) / 100;
  const eroi = Math.round((energyReturned / safeInv) * 100) / 100;
  return { netEnergy, eroi, isPositiveGain: netEnergy > 0 && eroi > 1 };
}

/**
 * Pure, independently verifiable earthquake logarithmic scaling (Nov 19 Slide 40)
 */
export function computeEarthquakeScaleRatio(magA: number, magB: number): {
  deltaMag: number;
  amplitudeRatio: number;
  energyRatio: number;
} {
  const deltaMag = Math.round((magB - magA) * 10) / 10;
  const amplitudeRatio = Math.round(Math.pow(10, deltaMag) * 10) / 10;
  const energyRatio = Math.round(Math.pow(31.6227766, deltaMag));
  return { deltaMag, amplitudeRatio, energyRatio };
}

/**
 * Deterministic grader for CourseExamQuestion (MC, Visual ID, Calculation, Matching, Short-Answer/Written Rubric)
 */
export function gradeCourseExamQuestion(
  q: CourseExamQuestion,
  rawAnswer: string,
): {
  correct: boolean;
  partial: boolean;
  earned: number;
  feedback: string;
  basis: 'Verified Course Key' | 'Source-Grounded Rubric (AI-Judged)';
} {
  const trimmed = (rawAnswer ?? '').trim();
  if (!trimmed) {
    return {
      correct: false,
      partial: false,
      earned: 0,
      feedback: 'Not answered yet.',
      basis: q.answerBasis,
    };
  }

  if (q.format === 'mc' || q.format === 'visual-id') {
    const idx = parseInt(trimmed, 10);
    const ok = !Number.isNaN(idx) && idx === q.correctOptionIndex;
    return {
      correct: ok,
      partial: false,
      earned: ok ? q.points : 0,
      feedback: ok
        ? `Correct! ${q.modelAnswer}`
        : `Selected "${q.options?.[idx] ?? trimmed}". Expected: ${q.modelAnswer}`,
      basis: q.answerBasis,
    };
  }

  if (q.format === 'calculation' && q.numericTarget) {
    const m = trimmed.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    const val = m ? parseFloat(m[0]) : NaN;
    const ok = !Number.isNaN(val) && Math.abs(val - q.numericTarget.value) <= q.numericTarget.tolerance;
    return {
      correct: ok,
      partial: false,
      earned: ok ? q.points : 0,
      feedback: ok
        ? `Exact! ${q.numericTarget.formulaHint}`
        : `Entered "${trimmed}" instead of ${q.numericTarget.value} (${q.numericTarget.unitLabel}). ${q.numericTarget.formulaHint}`,
      basis: q.answerBasis,
    };
  }

  if (q.format === 'matching' && q.matchingPairs) {
    // Stored as JSON map { leftIndex: rightText }
    try {
      const map = JSON.parse(trimmed) as Record<string, string>;
      let hits = 0;
      q.matchingPairs.forEach((pair, i) => {
        if ((map[String(i)] ?? '') === pair.right) hits++;
      });
      const total = q.matchingPairs.length;
      const ratio = hits / total;
      const earned = Math.round(q.points * ratio * 10) / 10;
      return {
        correct: hits === total,
        partial: hits > 0 && hits < total,
        earned,
        feedback:
          hits === total
            ? `All ${total}/${total} pairs matched accurately!`
            : `Matched ${hits}/${total} pairs. Review: ${q.modelAnswer}`,
        basis: q.answerBasis,
      };
    } catch {
      return {
        correct: false,
        partial: false,
        earned: 0,
        feedback: `Match all pairs cleanly. Expected: ${q.modelAnswer}`,
        basis: q.answerBasis,
      };
    }
  }

  // Short-answer & Written rubric evaluation (recognizes scientifically equivalent wording)
  if (q.rubricKeywords && q.rubricKeywords.length > 0) {
    const low = trimmed.toLowerCase();
    const matchedGroups = q.rubricKeywords.filter((orGroup) =>
      orGroup.some((kw) => low.includes(kw.toLowerCase())),
    ).length;
    const totalGroups = q.rubricKeywords.length;
    const ratio = matchedGroups / totalGroups;
    const ok = ratio >= 0.75;
    const partial = !ok && matchedGroups > 0;
    const earned = ok ? q.points : partial ? Math.round(q.points * ratio * 10) / 10 : 0;
    return {
      correct: ok,
      partial,
      earned,
      feedback: ok
        ? `Rubric check passed (${matchedGroups}/${totalGroups} core concept elements recognized). Compare your wording with the model answer below.`
        : `Rubric recognized ${matchedGroups}/${totalGroups} required concept elements. Compare with the model answer to catch missing terms/mechanisms.`,
      basis: 'Source-Grounded Rubric (AI-Judged)',
    };
  }

  return {
    correct: false,
    partial: false,
    earned: 0,
    feedback: `Compare against model answer: ${q.modelAnswer}`,
    basis: q.answerBasis,
  };
}

export interface AdaptivePlanTask {
  id: string;
  workspaceId: 'geog104-lec3' | 'geog178-exam2';
  courseCode: 'GEOG 104' | 'GEOG 178';
  topicId?: string;
  kind: 'diagnostic' | 'learn-new' | 'fix-weakness' | 'spaced-review' | 'exam-drill';
  title: string;
  reason: string;
  minutes: number;
  priorityScore: number;
}

export interface AdaptivePlanSummary {
  dailyMinutes: number;
  todayTasks: AdaptivePlanTask[];
  todayMinutesAllocated: number;
  remainingTotalMinutes: number;
  daysNeededAtCurrentPace: number;
  daysUntilG104: number | null;
  daysUntilG178: number | null;
  workloadWarning: string | null;
  recommendedNow: AdaptivePlanTask | null;
  readinessByWorkspace: Record<
    'geog104-lec3' | 'geog178-exam2',
    {
      independentMastered: number;
      understoodOrBetter: number;
      totalTopics: number;
      missedCount: number;
      diagnosticTaken: boolean;
    }
  >;
}

const MASTERY_PRIORITY: Record<ConceptMasteryLevel, number> = {
  not_learned: 70,
  recognized: 85,
  assisted: 90,
  understood: 35,
  independent_mastery: 12,
};

function computeDaysUntil(isoDate: string, nowMs: number): number | null {
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T09:00:00`).getTime();
  if (Number.isNaN(target)) return null;
  return Math.max(0, Math.ceil((target - nowMs) / 86_400_000));
}

/**
 * Adaptive 90-minute/day (adjustable) Study Planner across BOTH active exams.
 * - Never includes archived Lab Exam 2 unless explicitly reactivated.
 * - Honors prerequisites before dependent topics.
 * - Automatically redistributes workload whenever a day is missed (always computes fresh from current mastery + remaining days!).
 * - Honestly warns if remaining material exceeds available daily budget before exam dates.
 */
export function buildAdaptiveDailyPlan(
  state: MultiCourseState,
  nowMs = Date.now(),
): AdaptivePlanSummary {
  const dailyMinutes = Math.max(30, Math.min(240, state.dailyBudgetMinutes || 90));
  const daysG104 = computeDaysUntil(state.workspaces['geog104-lec3'].examDate, nowMs);
  const daysG178 = computeDaysUntil(state.workspaces['geog178-exam2'].examDate, nowMs);

  const allTasks: AdaptivePlanTask[] = [];
  const readinessByWorkspace = {} as AdaptivePlanSummary['readinessByWorkspace'];

  (['geog104-lec3', 'geog178-exam2'] as const).forEach((wsId) => {
    const meta = ACTIVE_WORKSPACES[wsId];
    const ws = state.workspaces[wsId];
    const urgencyBoost =
      wsId === 'geog104-lec3'
        ? daysG104 !== null && daysG104 <= 7
          ? 24
          : 12
        : daysG178 !== null && daysG178 <= 7
          ? 24
          : 10;

    let independentMastered = 0;
    let understoodOrBetter = 0;
    let missedCount = 0;

    if (!ws.diagnosticCompletedAt) {
      allTasks.push({
        id: `diag-${wsId}`,
        workspaceId: wsId,
        courseCode: meta.courseCode,
        kind: 'diagnostic',
        title: `Quick Diagnostic · ${meta.courseCode}`,
        reason: `Pinpoint which ${meta.courseCode} concepts you already know so we skip reteaching and focus only on real gaps.`,
        minutes: 10,
        priorityScore: 140 + urgencyBoost,
      });
    }

    for (const topic of meta.topics) {
      const prog: ConceptProgress | undefined = ws.concepts[topic.id];
      const level: ConceptMasteryLevel = prog?.mastery ?? 'not_learned';
      const misses = prog?.misses ?? 0;

      if (level === 'independent_mastery') independentMastered++;
      if (level === 'independent_mastery' || level === 'understood') understoodOrBetter++;
      if (misses > 0 && level !== 'independent_mastery') missedCount++;

      // Check prerequisites: boost unlearned prerequisites so foundations come BEFORE dependent concepts
      const hasUnmetPrereq = topic.prerequisites.some((pid) => {
        const pl = ws.concepts[pid]?.mastery ?? 'not_learned';
        return pl === 'not_learned' || pl === 'recognized';
      });

      const hoursSinceReview = prog?.lastReviewedAt
        ? (nowMs - prog.lastReviewedAt) / 3_600_000
        : 999;

      if (level === 'independent_mastery') {
        // Spaced cumulative review only if > 48h old
        if (hoursSinceReview > 48) {
          allTasks.push({
            id: `review-${wsId}-${topic.id}`,
            workspaceId: wsId,
            courseCode: meta.courseCode,
            topicId: topic.id,
            kind: 'spaced-review',
            title: `Cumulative Recall: ${topic.shortTitle}`,
            reason: 'Keep mastered concept sharp with a 5-minute active recall check.',
            minutes: 5,
            priorityScore: 22 + urgencyBoost * 0.4,
          });
        }
        continue;
      }

      let baseScore = MASTERY_PRIORITY[level] + urgencyBoost + (topic.examYield === 'High' ? 14 : 0);
      if (misses > 0) baseScore += Math.min(30, misses * 12);
      if (hasUnmetPrereq) baseScore -= 22; // Defer dependent topic until prerequisite is learned

      const kind: AdaptivePlanTask['kind'] =
        misses > 0 || level === 'assisted'
          ? 'fix-weakness'
          : level === 'understood'
            ? 'exam-drill'
            : 'learn-new';

      const estMins =
        kind === 'exam-drill'
          ? 8
          : kind === 'fix-weakness'
            ? Math.min(12, topic.estimatedMinutes)
            : topic.estimatedMinutes;

      allTasks.push({
        id: `task-${wsId}-${topic.id}`,
        workspaceId: wsId,
        courseCode: meta.courseCode,
        topicId: topic.id,
        kind,
        title: `${kind === 'fix-weakness' ? 'Fix gap' : kind === 'exam-drill' ? 'Independent check' : 'Learn'}: ${topic.shortTitle}`,
        reason:
          misses > 0
            ? `${misses} prior miss${misses === 1 ? '' : 'es'} · ${prog?.independentStreak ?? 0}/3 independent streak.`
            : level === 'assisted'
              ? 'Solved with hints—needs independent recall without help.'
              : level === 'recognized'
                ? 'Recognized in diagnostic but not yet explained independently.'
                : `${topic.chapterLabel} · ${topic.examYield} exam yield.`,
        minutes: estMins,
        priorityScore: baseScore,
      });
    }

    readinessByWorkspace[wsId] = {
      independentMastered,
      understoodOrBetter,
      totalTopics: meta.topics.length,
      missedCount,
      diagnosticTaken: Boolean(ws.diagnosticCompletedAt),
    };
  });

  allTasks.sort((a, b) => b.priorityScore - a.priorityScore);

  // Interleave today's tasks to fit realistic daily budget (default 90 min), ensuring both active exams get attention!
  const todayTasks: AdaptivePlanTask[] = [];
  let allocated = 0;

  // Ensure at least top 1 GEOG 104 and top 1 GEOG 178 task appear when budget allows
  const top104 = allTasks.find((t) => t.workspaceId === 'geog104-lec3');
  const top178 = allTasks.find((t) => t.workspaceId === 'geog178-exam2');
  const seed = [top104, top178].filter((t): t is AdaptivePlanTask => Boolean(t));
  const usedIds = new Set<string>();

  for (const t of seed) {
    if (allocated + t.minutes <= dailyMinutes) {
      todayTasks.push(t);
      allocated += t.minutes;
      usedIds.add(t.id);
    }
  }
  for (const t of allTasks) {
    if (usedIds.has(t.id)) continue;
    if (allocated + t.minutes <= dailyMinutes) {
      todayTasks.push(t);
      allocated += t.minutes;
      usedIds.add(t.id);
    }
  }

  const remainingTotalMinutes = allTasks.reduce((s, t) => s + t.minutes, 0);
  const daysNeededAtCurrentPace = Math.ceil(remainingTotalMinutes / dailyMinutes);

  let workloadWarning: string | null = null;
  if (daysG104 !== null && daysG104 > 0) {
    const g104Remaining = allTasks
      .filter((t) => t.workspaceId === 'geog104-lec3')
      .reduce((s, t) => s + t.minutes, 0);
    const totalAvailableWindow = Math.max(daysG104, daysG178 ?? 8) * dailyMinutes;
    if (remainingTotalMinutes > totalAvailableWindow) {
      workloadWarning = `Realistic pace alert: ~${Math.round(remainingTotalMinutes / 60)} hrs of remaining material exceeds your ${dailyMinutes} min/day budget across the next ${Math.max(daysG104, daysG178 ?? 8)} days. StudyForge is prioritizing High-Yield concepts & diagnostic gaps first (GEOG 104 remaining: ~${g104Remaining} min).`;
    }
  }

  return {
    dailyMinutes,
    todayTasks,
    todayMinutesAllocated: allocated,
    remainingTotalMinutes,
    daysNeededAtCurrentPace,
    daysUntilG104: daysG104,
    daysUntilG178: daysG178,
    workloadWarning,
    recommendedNow: todayTasks[0] ?? allTasks[0] ?? null,
    readinessByWorkspace,
  };
}
