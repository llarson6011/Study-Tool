import { useEffect, useState } from 'react';
import type {
  ConceptMasteryLevel,
  MultiCourseState,
  WorkspaceExamAttempt,
  WorkspaceId,
  WorkspaceProgressState,
} from '../types/courses';
import { ACTIVE_WORKSPACES } from '../data/courseRegistry';

const MULTICOURSE_STORAGE_KEY = 'study-forge-multicourse-v1';

function createInitialWorkspace(wsId: 'geog104-lec3' | 'geog178-exam2'): WorkspaceProgressState {
  const meta = ACTIVE_WORKSPACES[wsId];
  return {
    workspaceId: wsId,
    examDate: meta.defaultExamDate,
    concepts: {},
    examHistory: [],
    noteSheetPinnedTopicIds: meta.supportsNoteSheet
      ? ['g178-u4-fossil-eroi-rebound', 'g178-u2-endocrine-biomagnif', 'g178-u3-circulation-enso']
      : [],
  };
}

function createInitialMultiCourseState(): MultiCourseState {
  return {
    activeWorkspaceId: 'geog104-lec3', // Dec 15 exam is confirmed in 7 days; GEOG 178 is 1 click away!
    dailyBudgetMinutes: 90,
    labExam2Reactivated: false,
    workspaces: {
      'geog104-lec3': createInitialWorkspace('geog104-lec3'),
      'geog178-exam2': createInitialWorkspace('geog178-exam2'),
    },
  };
}

function loadMultiCourseState(): MultiCourseState {
  try {
    const raw = localStorage.getItem(MULTICOURSE_STORAGE_KEY);
    if (!raw) return createInitialMultiCourseState();
    const parsed = JSON.parse(raw) as Partial<MultiCourseState>;
    const base = createInitialMultiCourseState();
    return {
      activeWorkspaceId: parsed.activeWorkspaceId ?? base.activeWorkspaceId,
      dailyBudgetMinutes:
        typeof parsed.dailyBudgetMinutes === 'number' && parsed.dailyBudgetMinutes >= 30
          ? parsed.dailyBudgetMinutes
          : 90,
      labExam2Reactivated: Boolean(parsed.labExam2Reactivated),
      workspaces: {
        'geog104-lec3': {
          ...base.workspaces['geog104-lec3'],
          ...(parsed.workspaces?.['geog104-lec3'] ?? {}),
        },
        'geog178-exam2': {
          ...base.workspaces['geog178-exam2'],
          ...(parsed.workspaces?.['geog178-exam2'] ?? {}),
        },
      },
    };
  } catch {
    return createInitialMultiCourseState();
  }
}

export function useMultiCourseState() {
  const [mcState, setMcState] = useState<MultiCourseState>(loadMultiCourseState);

  useEffect(() => {
    try {
      localStorage.setItem(MULTICOURSE_STORAGE_KEY, JSON.stringify(mcState));
    } catch {
      // ignore quota errors
    }
  }, [mcState]);

  const setActiveWorkspace = (id: WorkspaceId) => {
    setMcState((prev) => ({ ...prev, activeWorkspaceId: id }));
  };

  const setDailyBudget = (minutes: number) => {
    setMcState((prev) => ({
      ...prev,
      dailyBudgetMinutes: Math.max(30, Math.min(240, minutes)),
    }));
  };

  const setExamDate = (wsId: 'geog104-lec3' | 'geog178-exam2', isoDate: string) => {
    setMcState((prev) => ({
      ...prev,
      workspaces: {
        ...prev.workspaces,
        [wsId]: {
          ...prev.workspaces[wsId],
          examDate: isoDate,
        },
      },
    }));
  };

  const toggleLabExam2Reactivated = () => {
    setMcState((prev) => ({ ...prev, labExam2Reactivated: !prev.labExam2Reactivated }));
  };

  const recordConceptAttempt = (
    wsId: 'geog104-lec3' | 'geog178-exam2',
    topicId: string,
    outcome: {
      correct: boolean;
      assisted?: boolean;
      fromDiagnostic?: boolean;
      selfRecognizedOnly?: boolean;
      mistakeNote?: string;
    },
  ) => {
    setMcState((prev) => {
      const ws = prev.workspaces[wsId];
      const existing = ws.concepts[topicId] ?? {
        topicId,
        mastery: 'not_learned' as ConceptMasteryLevel,
        misses: 0,
        independentStreak: 0,
        assistedCount: 0,
        independentCount: 0,
        recurringMistakes: [],
      };

      const assisted = Boolean(outcome.assisted);
      let nextStreak = existing.independentStreak;
      let nextMisses = existing.misses;
      let nextMastery: ConceptMasteryLevel = existing.mastery;
      let nextAssisted = existing.assistedCount;
      let nextIndep = existing.independentCount;
      const nextMistakes = [...existing.recurringMistakes];

      if (outcome.correct) {
        if (assisted) {
          nextAssisted += 1;
          if (nextMastery === 'not_learned' || nextMastery === 'recognized') {
            nextMastery = 'assisted';
          }
        } else {
          nextIndep += 1;
          nextStreak += 1;
          if (nextStreak >= 3) {
            nextMastery = 'independent_mastery';
          } else {
            nextMastery = 'understood';
          }
        }
      } else {
        nextMisses += 1;
        nextStreak = 0;
        nextMastery = outcome.selfRecognizedOnly ? 'recognized' : 'not_learned';
        if (outcome.mistakeNote) {
          nextMistakes.push(outcome.mistakeNote);
        }
      }

      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [wsId]: {
            ...ws,
            lastStudiedAt: Date.now(),
            concepts: {
              ...ws.concepts,
              [topicId]: {
                ...existing,
                mastery: nextMastery,
                misses: nextMisses,
                independentStreak: nextStreak,
                assistedCount: nextAssisted,
                independentCount: nextIndep,
                diagnosticScore: outcome.fromDiagnostic ? (outcome.correct ? 1 : 0) : existing.diagnosticScore,
                lastReviewedAt: Date.now(),
                recurringMistakes: Array.from(new Set(nextMistakes)).slice(-4),
              },
            },
          },
        },
      };
    });
  };

  const completeDiagnostic = (
    wsId: 'geog104-lec3' | 'geog178-exam2',
    results: { topicId: string; correct: boolean; confidence: 'know' | 'recognize' | 'new' }[],
  ) => {
    setMcState((prev) => {
      const ws = prev.workspaces[wsId];
      const nextConcepts = { ...ws.concepts };
      for (const r of results) {
        const existing = nextConcepts[r.topicId] ?? {
          topicId: r.topicId,
          mastery: 'not_learned' as ConceptMasteryLevel,
          misses: 0,
          independentStreak: 0,
          assistedCount: 0,
          independentCount: 0,
          recurringMistakes: [],
        };
        const mastery: ConceptMasteryLevel = r.correct
          ? r.confidence === 'know'
            ? 'understood'
            : 'assisted'
          : r.confidence === 'recognize'
            ? 'recognized'
            : 'not_learned';

        nextConcepts[r.topicId] = {
          ...existing,
          mastery,
          misses: r.correct ? existing.misses : existing.misses + 1,
          independentStreak: r.correct ? Math.max(existing.independentStreak, 1) : 0,
          independentCount: r.correct ? existing.independentCount + 1 : existing.independentCount,
          diagnosticScore: r.correct ? 1 : 0,
          lastReviewedAt: Date.now(),
        };
      }

      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [wsId]: {
            ...ws,
            diagnosticCompletedAt: Date.now(),
            lastStudiedAt: Date.now(),
            concepts: nextConcepts,
          },
        },
      };
    });
  };

  const saveWorkspaceExamAttempt = (
    wsId: 'geog104-lec3' | 'geog178-exam2',
    attempt: WorkspaceExamAttempt,
  ) => {
    setMcState((prev) => {
      const ws = prev.workspaces[wsId];
      const nextConcepts = { ...ws.concepts };

      Object.values(attempt.questionOutcomes).forEach((o) => {
        if (!o.studentAnswer) return;
        const existing = nextConcepts[o.topicId] ?? {
          topicId: o.topicId,
          mastery: 'not_learned' as ConceptMasteryLevel,
          misses: 0,
          independentStreak: 0,
          assistedCount: 0,
          independentCount: 0,
          recurringMistakes: [],
        };
        if (o.correct && !o.assisted) {
          const s = existing.independentStreak + 1;
          nextConcepts[o.topicId] = {
            ...existing,
            independentStreak: s,
            independentCount: existing.independentCount + 1,
            mastery: s >= 3 ? 'independent_mastery' : 'understood',
            lastReviewedAt: Date.now(),
          };
        } else if (o.correct && o.assisted) {
          nextConcepts[o.topicId] = {
            ...existing,
            assistedCount: existing.assistedCount + 1,
            mastery: existing.mastery === 'not_learned' ? 'assisted' : existing.mastery,
            lastReviewedAt: Date.now(),
          };
        } else {
          nextConcepts[o.topicId] = {
            ...existing,
            misses: existing.misses + 1,
            independentStreak: 0,
            mastery: 'recognized',
            lastReviewedAt: Date.now(),
            recurringMistakes: Array.from(new Set([...existing.recurringMistakes, o.feedback])).slice(-4),
          };
        }
      });

      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [wsId]: {
            ...ws,
            lastStudiedAt: Date.now(),
            concepts: nextConcepts,
            examHistory: [attempt, ...ws.examHistory.filter((e) => e.id !== attempt.id)].slice(0, 12),
          },
        },
      };
    });
  };

  const toggleNoteSheetPin = (wsId: 'geog104-lec3' | 'geog178-exam2', topicId: string) => {
    setMcState((prev) => {
      const ws = prev.workspaces[wsId];
      const has = ws.noteSheetPinnedTopicIds.includes(topicId);
      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [wsId]: {
            ...ws,
            noteSheetPinnedTopicIds: has
              ? ws.noteSheetPinnedTopicIds.filter((id) => id !== topicId)
              : [...ws.noteSheetPinnedTopicIds, topicId],
          },
        },
      };
    });
  };

  const resetWorkspaceProgress = (wsId: 'geog104-lec3' | 'geog178-exam2') => {
    setMcState((prev) => ({
      ...prev,
      workspaces: {
        ...prev.workspaces,
        [wsId]: createInitialWorkspace(wsId),
      },
    }));
  };

  return {
    mcState,
    setActiveWorkspace,
    setDailyBudget,
    setExamDate,
    toggleLabExam2Reactivated,
    recordConceptAttempt,
    completeDiagnostic,
    saveWorkspaceExamAttempt,
    toggleNoteSheetPin,
    resetWorkspaceProgress,
  };
}
