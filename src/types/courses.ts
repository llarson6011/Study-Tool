export type WorkspaceId = 'geog104-lec3' | 'geog178-exam2' | 'geog104-lab2';
export type CourseCode = 'GEOG 104' | 'GEOG 178';

export type ConceptMasteryLevel =
  | 'not_learned'
  | 'recognized'
  | 'assisted'
  | 'understood'
  | 'independent_mastery';

export interface SlideVisualEvidence {
  id: string;
  imageUrl: string; // e.g., /slides/geog178-exam2/may05-p3-s25-eroi.jpg
  sourceId: string;
  pdfPage: number;
  printedSlideNumber: number | null;
  slotPosition: string;
  lectureDate: string;
  title: string;
  observedCaption: string; // Strictly what is visually observable
  inferredTeachingIntent?: string; // Clearly distinguished from observation
  isImageOnly?: boolean;
  isSupplemental?: boolean;
}

export interface MissingResourceNotice {
  id: string;
  kind: 'missing-textbook' | 'missing-lecture' | 'missing-video' | 'guide-discrepancy';
  title: string;
  detail: string;
  sourceRef?: string;
  supplementalResource?: {
    org: string;
    label: string;
    url: string;
    note: string;
  };
}

export interface CourseSourceRef {
  sourceId: string;
  pdfPage: number;
  printedLabel: string; // e.g. "May 5 · Slide 25 (PDF p. 3)" or "Ch. 14 · p. 363 (PDF p. 6)"
  slideNumber?: number;
  printedTextPage?: number;
}

export interface CourseTopic {
  id: string;
  workspaceId: 'geog104-lec3' | 'geog178-exam2';
  unitNumber: number;
  unitTitle: string;
  title: string;
  shortTitle: string;
  chapterLabel: string;
  estimatedMinutes: number;
  examYield: 'High' | 'Medium';
  prerequisites: string[]; // topic IDs that should be learned first
  visualLabId: string;
  whatToUnderstand: string;
  simpleIntro: string;
  symbolsAndTerms: { term: string; meaning: string }[];
  coreRuleOrTakeaway: string;
  quickBullets: string[];
  originalSlides: SlideVisualEvidence[];
  visualSpotGuide: string;
  structuredExplanation: string[];
  workedExample: {
    title: string;
    context: string;
    steps: string[];
    takeaway: string;
  };
  misconceptions: { myth: string; reality: string; citation?: CourseSourceRef }[];
  deepNotes: string[];
  citations: CourseSourceRef[];
  missingNotices?: MissingResourceNotice[];
  guidedCheck: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    citation: CourseSourceRef;
  };
  independentPractice: {
    prompt: string;
    type: 'short-answer' | 'calculation' | 'mc';
    options?: string[];
    placeholder?: string;
    acceptedKeywords?: string[][]; // Each inner array is an OR group; all outer groups must match
    numericExpected?: { value: number; tolerance: number; unitHint?: string };
    modelAnswer: string;
    rubricNote: string;
    hint: string;
    citation: CourseSourceRef;
  };
}

export type ExamQuestionFormat =
  | 'mc'
  | 'short-answer'
  | 'matching'
  | 'visual-id'
  | 'calculation'
  | 'written';

export interface CourseExamQuestion {
  id: string;
  workspaceId: 'geog104-lec3' | 'geog178-exam2';
  topicId: string;
  format: ExamQuestionFormat;
  points: number;
  prompt: string;
  slideEvidence?: SlideVisualEvidence;
  options?: string[]; // for mc / visual-id
  correctOptionIndex?: number;
  matchingPairs?: { left: string; right: string }[]; // for matching
  numericTarget?: { value: number; tolerance: number; unitLabel: string; formulaHint: string };
  rubricKeywords?: string[][]; // for short-answer / written (OR groups inside AND groups)
  modelAnswer: string;
  answerBasis: 'Verified Course Key' | 'Source-Grounded Rubric (AI-Judged)';
  hint1: string;
  hint2: string;
  walkthroughSteps: string[];
  whyItMatters: string;
  citation: CourseSourceRef;
}

export interface StudentQuestionRecord {
  id: string;
  assignmentNumber: number; // 19..27
  chapter: 10 | 14 | 16;
  textPages: string;
  topicId: string;
  conceptGroup: string;
  originalWording: string;
  duplicateCount: number;
  status: 'verified' | 'ambiguous-or-incomplete';
  flagNote?: string;
  verifiedAnswer: string;
  explanation: string;
  citation: CourseSourceRef;
  clarifiedQuestion?: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
}

export interface ConceptProgress {
  topicId: string;
  mastery: ConceptMasteryLevel;
  misses: number;
  independentStreak: number; // 0..3; >= 3 -> independent_mastery
  assistedCount: number;
  independentCount: number;
  diagnosticScore?: number; // 0..1
  lastReviewedAt?: number;
  recurringMistakes: string[];
}

export interface WorkspaceExamAttempt {
  id: string;
  workspaceId: 'geog104-lec3' | 'geog178-exam2';
  mode: 'study' | 'timed';
  startedAt: number;
  submittedAt?: number;
  earned: number;
  possible: number;
  questionOutcomes: Record<
    string,
    {
      correct: boolean;
      assisted: boolean;
      studentAnswer: string;
      feedback: string;
      topicId: string;
    }
  >;
}

export interface WorkspaceProgressState {
  workspaceId: 'geog104-lec3' | 'geog178-exam2';
  examDate: string; // YYYY-MM-DD or '' if unconfirmed
  diagnosticCompletedAt?: number;
  concepts: Record<string, ConceptProgress>;
  examHistory: WorkspaceExamAttempt[];
  noteSheetPinnedTopicIds: string[];
  lastStudiedAt?: number;
}

export interface MultiCourseState {
  activeWorkspaceId: WorkspaceId;
  dailyBudgetMinutes: number; // Default 90
  labExam2Reactivated: boolean; // Default false (archived)
  workspaces: Record<'geog104-lec3' | 'geog178-exam2', WorkspaceProgressState>;
}
