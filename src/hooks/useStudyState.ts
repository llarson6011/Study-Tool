import { useEffect, useState } from 'react';
import type {
  ActiveDrillState,
  ExplanationDepth,
  MistakeType,
  NavTab,
  PracticeExamAttempt,
  SourceDocument,
  StudentQuestionResponse,
  StudyForgeState,
} from '../types';
import { createPracticeExamAttempt, DRILL_BANK, gradePracticeExam } from '../data/examEngine';
import { ATTACHED_SOURCES, getPageMeta, getSourceById } from '../data/sources';
import { deleteUploadedPdf, loadUploadedPdfs, saveUploadedPdf } from '../utils/pdfStorage';

const STORAGE_KEY = 'study-forge-geog104-v2';
const PREV_STORAGE_KEY = 'study-forge-geog104-v1';

const GRADED_LAB_BASELINE_BUCKET: StudyForgeState['missedBucket'] = {
  'soil-texture-consistence': {
    topicId: 'soil-texture-consistence',
    misses: 6,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:13:00-06:00'),
    lastMistakeTypes: ['concept error', 'setup error'],
    sourceNote: 'Graded Lab 7 (45/54): Q8 hand texture, Q11 permeability (Sample 2 vs 3), Q14–18 consistence ("see key": clay vs silt & plasticity), Q23 contradiction',
  },
  'geologic-time-hazards': {
    topicId: 'geologic-time-hazards',
    misses: 5,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:11:00-06:00'),
    lastMistakeTypes: ['setup error', 'concept error'],
    sourceNote: 'Graded Lab 8 (44/51): Q3 Capulin relief, Q11/Q14 RF scale, Q19 used 1:33,000 photo scale on topo map, Q32 blank relief, Q33 crest-only width, Pre-lab Q21 landslide first',
  },
  'koppen-classification': {
    topicId: 'koppen-classification',
    misses: 4,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:18:00-06:00'),
    lastMistakeTypes: ['setup error', 'concept error'],
    sourceNote: 'Graded Lab 6 (73/101, 72%): 26/26 letters right, but lost -4 on case ("DFA", "Bwh"/"Bwk", "Bs"), -5 on Goode’s climate names ("no dry season" vs "summer"), -13 blank lat./long.',
  },
  'climate-biomes': {
    topicId: 'climate-biomes',
    misses: 2,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:18:00-06:00'),
    lastMistakeTypes: ['concept error'],
    sourceNote: 'Graded Lab 6: Q18 wrote "prevailing westerlies" instead of moist air masses (-1); Pre-lab Q8 Eau Claire ecotone (boreal/montane, not grasslands) & Q14 biome map',
  },
  'soil-horizons-color': {
    topicId: 'soil-horizons-color',
    misses: 2,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:13:00-06:00'),
    lastMistakeTypes: ['concept error'],
    sourceNote: 'Graded Lab 7: Pre-lab Q4 omitted "highly chemically reactive" for humus (-1); Lab Q3 misread Sample 3 chroma (-1) & Q5 hue vs chroma on 10YR',
  },
  'aerial-photo-interpretation': {
    topicId: 'aerial-photo-interpretation',
    misses: 1,
    streak: 0,
    mastered: false,
    lastMissedAt: Date.parse('2026-12-07T14:11:00-06:00'),
    lastMistakeTypes: ['concept error'],
    sourceNote: 'Graded Lab 8 uncaught exam watchouts: Q1f mid-morning shadows point NW (not NE), Q25 Mammoth Cave farming, Q29 Black Mesa altitude zonation (not glaciers), Q37 Death Valley',
  },
};

const DEFAULT_STATE: StudyForgeState = {
  activeTab: 'home',
  selectedTopicId: 'soil-texture-consistence',
  explanationDepth: 'standard',
  completedQuickChecks: {},
  activeViewer: {
    sourceId: 'graded-lab7',
    pdfPage: 9,
    rotation: 0,
    highlightLabel: 'Graded Lab 7 · p. 4 (Consistence Q14–Q19)',
  },
  activeExam: null,
  examHistory: [],
  missedBucket: GRADED_LAB_BASELINE_BUCKET,
  activeDrill: null,
};

function loadInitialState(): StudyForgeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // One-time migration from v1 preserving user's prior exams/checks while merging graded-lab misses
      const prevRaw = localStorage.getItem(PREV_STORAGE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as Partial<StudyForgeState>;
        const mergedBucket: StudyForgeState['missedBucket'] = { ...GRADED_LAB_BASELINE_BUCKET };
        if (prev.missedBucket) {
          for (const [k, v] of Object.entries(prev.missedBucket)) {
            const base = mergedBucket[k];
            mergedBucket[k] = base
              ? {
                  ...base,
                  misses: Math.max(base.misses, v.misses),
                  streak: v.streak,
                  mastered: v.mastered,
                  lastPracticedAt: v.lastPracticedAt,
                  lastMistakeTypes: Array.from(new Set([...base.lastMistakeTypes, ...v.lastMistakeTypes])).slice(-3),
                }
              : v;
          }
        }
        return {
          ...DEFAULT_STATE,
          completedQuickChecks: prev.completedQuickChecks ?? {},
          examHistory: Array.isArray(prev.examHistory) ? prev.examHistory : [],
          missedBucket: mergedBucket,
        };
      }
      return DEFAULT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<StudyForgeState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      activeViewer: {
        ...DEFAULT_STATE.activeViewer,
        ...(parsed.activeViewer ?? {}),
      },
      completedQuickChecks: parsed.completedQuickChecks ?? {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      missedBucket: parsed.missedBucket ?? GRADED_LAB_BASELINE_BUCKET,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyState() {
  const [state, setState] = useState<StudyForgeState>(loadInitialState);
  const [uploadedSources, setUploadedSources] = useState<SourceDocument[]>([]);

  useEffect(() => {
    let active = true;
    loadUploadedPdfs().then((docs) => {
      if (active && docs.length > 0) {
        setUploadedSources(docs);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors on large uploaded photos
    }
  }, [state]);

  // Live exam countdown ONLY when a TIMED exam is active and in progress
  useEffect(() => {
    if (!state.activeExam || state.activeExam.status !== 'in_progress') return;
    if (state.activeExam.mode === 'study') return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (!prev.activeExam || prev.activeExam.status !== 'in_progress') return prev;
        const nextSec = Math.max(0, prev.activeExam.remainingSeconds - 1);
        return {
          ...prev,
          activeExam: {
            ...prev.activeExam,
            remainingSeconds: nextSec,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.activeExam?.id, state.activeExam?.status]);

  const setActiveTab = (tab: NavTab) => {
    setState((prev) => ({ ...prev, activeTab: tab, lastStudiedAt: Date.now() }));
  };

  const selectTopic = (topicId: string) => {
    setState((prev) => ({ ...prev, selectedTopicId: topicId, lastStudiedAt: Date.now() }));
  };

  const setDepth = (depth: ExplanationDepth) => {
    setState((prev) => ({ ...prev, explanationDepth: depth }));
  };

  const openCitation = (sourceId: string, pdfPage: number, highlightLabel?: string, switchToTab?: NavTab) => {
    const src = getSourceById(sourceId, uploadedSources);
    const meta = getPageMeta(src, pdfPage);
    setState((prev) => ({
      ...prev,
      activeTab: switchToTab ?? prev.activeTab,
      activeViewer: {
        sourceId,
        pdfPage,
        rotation: meta?.defaultRotation ?? 0,
        highlightLabel,
      },
    }));
  };

  const setViewerPage = (pdfPage: number) => {
    setState((prev) => {
      const src = getSourceById(prev.activeViewer.sourceId, uploadedSources);
      const maxP = src?.totalPages ?? 1;
      const clamped = Math.max(1, Math.min(maxP, pdfPage));
      const meta = getPageMeta(src, clamped);
      return {
        ...prev,
        activeViewer: {
          ...prev.activeViewer,
          pdfPage: clamped,
          rotation: meta?.defaultRotation ?? 0,
        },
      };
    });
  };

  const setViewerSource = (sourceId: string, pdfPage = 1) => {
    const src = getSourceById(sourceId, uploadedSources);
    const meta = getPageMeta(src, pdfPage);
    setState((prev) => ({
      ...prev,
      activeViewer: {
        sourceId,
        pdfPage,
        rotation: meta?.defaultRotation ?? 0,
      },
    }));
  };

  const rotateViewer = () => {
    setState((prev) => ({
      ...prev,
      activeViewer: {
        ...prev.activeViewer,
        rotation: (((prev.activeViewer.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270,
      },
    }));
  };

  const markQuickCheckResult = (topicId: string, passed: boolean) => {
    setState((prev) => {
      const nextChecks = { ...prev.completedQuickChecks, [topicId]: passed };
      const nextBucket = { ...prev.missedBucket };
      if (!passed) {
        const existing = nextBucket[topicId];
        nextBucket[topicId] = {
          topicId,
          misses: (existing?.misses ?? 0) + 1,
          streak: 0,
          mastered: false,
          lastMissedAt: Date.now(),
          lastMistakeTypes: Array.from(new Set([...(existing?.lastMistakeTypes ?? []), 'concept error' as MistakeType])),
        };
      }
      return {
        ...prev,
        completedQuickChecks: nextChecks,
        missedBucket: nextBucket,
        lastStudiedAt: Date.now(),
      };
    });
  };

  const startPracticeExam = (variantId: 'A' | 'B' | 'P', mode: 'study' | 'timed' = 'study') => {
    const fresh = createPracticeExamAttempt(variantId, mode);
    setState((prev) => ({
      ...prev,
      activeTab: 'exam',
      activeExam: fresh,
      lastStudiedAt: Date.now(),
    }));
  };

  const recordConceptPracticeResult = (
    topicId: string,
    outcome: { correct: boolean; assisted: boolean; mistakeTypes?: MistakeType[] },
  ) => {
    setState((prev) => {
      const nextBucket = { ...prev.missedBucket };
      const existing = nextBucket[topicId];

      if (outcome.correct) {
        if (!existing) return prev;
        const nextStreak = outcome.assisted ? existing.streak : existing.streak + 1;
        nextBucket[topicId] = {
          ...existing,
          streak: nextStreak,
          mastered: nextStreak >= 3,
          assistedCorrect: (existing.assistedCorrect ?? 0) + (outcome.assisted ? 1 : 0),
          independentCorrect: (existing.independentCorrect ?? 0) + (outcome.assisted ? 0 : 1),
          lastPracticedAt: Date.now(),
        };
      } else {
        nextBucket[topicId] = {
          topicId,
          misses: (existing?.misses ?? 0) + 1,
          streak: 0,
          mastered: false,
          lastMissedAt: Date.now(),
          lastPracticedAt: Date.now(),
          sourceNote: existing?.sourceNote,
          assistedCorrect: existing?.assistedCorrect ?? 0,
          independentCorrect: existing?.independentCorrect ?? 0,
          lastMistakeTypes: Array.from(
            new Set([...(existing?.lastMistakeTypes ?? []), ...(outcome.mistakeTypes ?? ['concept error'])]),
          ).slice(-3),
        };
      }

      return {
        ...prev,
        missedBucket: nextBucket,
        lastStudiedAt: Date.now(),
      };
    });
  };

  const updateExamResponse = (questionId: string, updater: (cur: StudentQuestionResponse) => StudentQuestionResponse) => {
    setState((prev) => {
      if (!prev.activeExam || prev.activeExam.status !== 'in_progress') return prev;
      const cur = prev.activeExam.responses[questionId] ?? { partAnswers: {}, workText: '', photoDataUrls: [] };
      return {
        ...prev,
        activeExam: {
          ...prev.activeExam,
          responses: {
            ...prev.activeExam.responses,
            [questionId]: updater(cur),
          },
        },
      };
    });
  };

  const setExamQuestionIndex = (idx: number) => {
    setState((prev) => {
      if (!prev.activeExam) return prev;
      return {
        ...prev,
        activeExam: {
          ...prev.activeExam,
          currentQuestionIndex: idx,
        },
      };
    });
  };

  const submitPracticeExam = () => {
    setState((prev) => {
      if (!prev.activeExam || prev.activeExam.status !== 'in_progress') return prev;
      const gradedAttempt = gradePracticeExam(prev.activeExam);
      const nextBucket = { ...prev.missedBucket };

      if (gradedAttempt.graded) {
        for (const qr of gradedAttempt.graded.questionResults) {
          const onlyUnanswered =
            qr.mistakeTypes.length === 1 && qr.mistakeTypes[0] === 'unanswered';
          if (qr.pointsEarned < qr.pointsPossible && !onlyUnanswered) {
            const existing = nextBucket[qr.topicId];
            nextBucket[qr.topicId] = {
              topicId: qr.topicId,
              misses: (existing?.misses ?? 0) + 1,
              streak: 0,
              mastered: false,
              lastMissedAt: Date.now(),
              lastMistakeTypes: Array.from(
                new Set([...(existing?.lastMistakeTypes ?? []), ...qr.mistakeTypes]),
              ).slice(-3),
            };
          }
        }
      }

      return {
        ...prev,
        activeExam: gradedAttempt,
        examHistory: [gradedAttempt, ...prev.examHistory.filter((e) => e.id !== gradedAttempt.id)],
        missedBucket: nextBucket,
        lastStudiedAt: Date.now(),
      };
    });
  };

  const closeActiveExamToLauncher = () => {
    setState((prev) => ({
      ...prev,
      activeExam: null,
    }));
  };

  const deleteExamAttempt = (attemptId: string) => {
    setState((prev) => ({
      ...prev,
      activeExam: prev.activeExam?.id === attemptId ? null : prev.activeExam,
      examHistory: prev.examHistory.filter((e) => e.id !== attemptId),
    }));
  };

  const viewPastExam = (attempt: PracticeExamAttempt) => {
    setState((prev) => ({
      ...prev,
      activeTab: 'exam',
      activeExam: attempt,
    }));
  };

  const startDrillForTopic = (topicId: string) => {
    setState((prev) => {
      const nextBucket = { ...prev.missedBucket };
      if (!nextBucket[topicId]) {
        nextBucket[topicId] = {
          topicId,
          misses: 1,
          streak: 0,
          mastered: false,
          lastMissedAt: Date.now(),
          lastMistakeTypes: ['concept error'],
        };
      }
      const nextDrill: ActiveDrillState = {
        topicId,
        problemIndex: 0,
        draftInput: '',
        hintRevealed: false,
      };
      return {
        ...prev,
        activeTab: 'bucket',
        missedBucket: nextBucket,
        activeDrill: nextDrill,
        lastStudiedAt: Date.now(),
      };
    });
  };

  const setDrillDraftInput = (val: string) => {
    setState((prev) => {
      if (!prev.activeDrill) return prev;
      return {
        ...prev,
        activeDrill: {
          ...prev.activeDrill,
          draftInput: val,
        },
      };
    });
  };

  const toggleDrillHint = () => {
    setState((prev) => {
      if (!prev.activeDrill) return prev;
      return {
        ...prev,
        activeDrill: {
          ...prev.activeDrill,
          hintRevealed: !prev.activeDrill.hintRevealed,
        },
      };
    });
  };

  const submitDrillAnswer = () => {
    setState((prev) => {
      if (!prev.activeDrill) return prev;
      const problems = DRILL_BANK[prev.activeDrill.topicId] ?? [];
      const prob = problems[prev.activeDrill.problemIndex % problems.length];
      if (!prob) return prev;

      const evalRes = prob.checkAnswer(prev.activeDrill.draftInput);
      const curEntry = prev.missedBucket[prev.activeDrill.topicId] ?? {
        topicId: prev.activeDrill.topicId,
        misses: 1,
        streak: 0,
        mastered: false,
        lastMissedAt: Date.now(),
        lastMistakeTypes: [],
      };

      const assisted = Boolean(prev.activeDrill.hintRevealed);
      const newStreak = evalRes.correct ? (assisted ? curEntry.streak : curEntry.streak + 1) : 0;
      const newMastered = newStreak >= 3;
      const updatedEntry = {
        ...curEntry,
        misses: evalRes.correct ? curEntry.misses : curEntry.misses + 1,
        streak: newStreak,
        mastered: newMastered,
        assistedCorrect: (curEntry.assistedCorrect ?? 0) + (evalRes.correct && assisted ? 1 : 0),
        independentCorrect: (curEntry.independentCorrect ?? 0) + (evalRes.correct && !assisted ? 1 : 0),
        lastPracticedAt: Date.now(),
        lastMissedAt: evalRes.correct ? curEntry.lastMissedAt : Date.now(),
        lastMistakeTypes:
          !evalRes.correct && evalRes.mistakeType
            ? Array.from(new Set([...curEntry.lastMistakeTypes, evalRes.mistakeType])).slice(-3)
            : curEntry.lastMistakeTypes,
      };

      return {
        ...prev,
        missedBucket: {
          ...prev.missedBucket,
          [prev.activeDrill.topicId]: updatedEntry,
        },
        activeDrill: {
          ...prev.activeDrill,
          lastResult: {
            ...evalRes,
            assisted,
            submittedInput: prev.activeDrill.draftInput,
          },
        },
        lastStudiedAt: Date.now(),
      };
    });
  };

  const advanceDrillProblem = () => {
    setState((prev) => {
      if (!prev.activeDrill) return prev;
      const entry = prev.missedBucket[prev.activeDrill.topicId];
      // Do not move on unless last answer was correct!
      if (!prev.activeDrill.lastResult?.correct) {
        return {
          ...prev,
          activeDrill: {
            ...prev.activeDrill,
            draftInput: '',
            lastResult: undefined,
          },
        };
      }
      // If mastered (3 in a row), check if another weak topic exists or finish drill
      if (entry?.mastered) {
        return {
          ...prev,
          activeDrill: null,
        };
      }
      const problems = DRILL_BANK[prev.activeDrill.topicId] ?? [];
      return {
        ...prev,
        activeDrill: {
          topicId: prev.activeDrill.topicId,
          problemIndex: (prev.activeDrill.problemIndex + 1) % Math.max(1, problems.length),
          draftInput: '',
          hintRevealed: false,
          lastResult: undefined,
        },
      };
    });
  };

  const exitDrill = () => {
    setState((prev) => ({ ...prev, activeDrill: null }));
  };

  const addUploadedSource = (doc: SourceDocument, fileBlob?: Blob) => {
    setUploadedSources((prev) => [doc, ...prev]);
    if (fileBlob) {
      void saveUploadedPdf(doc, fileBlob);
    }
    openCitation(doc.id, 1, `${doc.shortTitle} · p. 1`);
  };

  const removeUploadedSource = (id: string) => {
    setUploadedSources((prev) => prev.filter((s) => s.id !== id));
    void deleteUploadedPdf(id);
  };

  const resetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  const allSources = [...ATTACHED_SOURCES, ...uploadedSources];

  return {
    state,
    allSources,
    setActiveTab,
    selectTopic,
    setDepth,
    openCitation,
    setViewerPage,
    setViewerSource,
    rotateViewer,
    markQuickCheckResult,
    startPracticeExam,
    updateExamResponse,
    setExamQuestionIndex,
    submitPracticeExam,
    recordConceptPracticeResult,
    closeActiveExamToLauncher,
    deleteExamAttempt,
    viewPastExam,
    startDrillForTopic,
    setDrillDraftInput,
    toggleDrillHint,
    submitDrillAnswer,
    advanceDrillProblem,
    exitDrill,
    addUploadedSource,
    removeUploadedSource,
    resetProgress,
  };
}
