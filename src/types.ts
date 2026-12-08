export type NavTab = 'home' | 'review' | 'learn' | 'exam' | 'bucket' | 'sources';

export type ExplanationDepth = 'quick' | 'standard' | 'deep';

export type MistakeType =
  | 'concept error'
  | 'setup error'
  | 'math error'
  | 'units error'
  | 'ran out of time'
  | 'unanswered';

export type SourceKind = 'Syllabus' | 'Graded Lab' | 'Lab Key' | 'Lecture Slides' | 'Formula Sheet' | 'Practice Exam' | 'Practice Data' | 'Uploaded PDF';

export interface PrintedPageInfo {
  pdfPage: number;
  printedLabel: string; // e.g., "Pre-lab 6 · p. 4" or "Lab 6 · p. 2" or "Slides 3–4"
  section?: string;
  slideNumbers?: number[]; // Preserves professor's printed slide numbers on multi-slide pages
  defaultRotation?: 0 | 90 | 180 | 270;
  textLayerEmpty?: boolean;
  readNote?: string;
}

export interface SourceDocument {
  id: string;
  title: string;
  shortTitle: string;
  filename: string;
  url: string;
  kind: SourceKind;
  totalPages: number;
  readPages: number;
  readStatus: 'read' | 'partial-ocr' | 'missing';
  summary: string;
  unreadableReport?: string;
  pages: PrintedPageInfo[];
  isUserUploaded?: boolean;
}

export interface SourceCitation {
  sourceId: string;
  pdfPage: number;
  label: string; // e.g., "Lab 6 Key · Flowchart (PDF p. 4)"
  snippet?: string;
}

export interface QuickCheckQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  citation: SourceCitation;
}

export interface TopicLesson {
  id: string;
  title: string;
  shortTitle: string;
  labLabel: string;
  estimatedMinutes: number;
  summary: string;
  citations: SourceCitation[];
  quick: {
    bullets: string[];
    keyFormulaOrRule: string;
    primaryCitation: SourceCitation;
  };
  standard: {
    simpleIntro: string;
    classMethod: string[];
    workedExample: {
      title: string;
      given: string;
      steps: { step: string; detail: string; citation?: SourceCitation }[];
      result: string;
    };
    commonTraps: { trap: string; fix: string; citation?: SourceCitation }[];
  };
  deep: {
    deepNotes: string[];
    edgeCases: { caseTitle: string; explanation: string; citation?: SourceCitation }[];
    decisionChecklist: string[];
  };
  quickCheck: QuickCheckQuestion;
}

export interface ExamPredictionItem {
  topicId: string | null;
  title: string;
  likelihood: 'High' | 'Medium' | 'Uncertain (Missing Source)';
  priorityOrder: number;
  twoHourPriority: boolean;
  reason: string;
  evidence: {
    label: string;
    kind: 'Practice Exam' | 'Practice Data' | 'Lab Key' | 'Graded Lab' | 'Missing Material';
    sourceId?: string;
    pdfPage?: number;
  }[];
  missingNote?: string;
}

export interface ClimateTableData {
  cityLabel: string;
  coords: string;
  temps: number[]; // 12 months + annual at index 12
  precip: number[]; // 12 months + annual at index 12
}

export interface TexturalTriangleMarker {
  sand: number;
  silt: number;
  clay: number;
  label: string;
}

export interface ExamQuestionPart {
  id: string;
  label: string;
  placeholder: string;
  unitHint?: string;
  points: number;
  inputType: 'text' | 'number' | 'select';
  options?: string[];
}

export interface ExamQuestion {
  id: string;
  number: number;
  topicId: string;
  title: string;
  points: number;
  prompt: string;
  climateTable?: ClimateTableData;
  triangleMarker?: TexturalTriangleMarker;
  stratigraphyVariant?: 'A' | 'B';
  soilSamplesTable?: {
    sample: string;
    munsell: string;
    colorName: string;
    texture: string;
    plasticity: string;
  }[];
  parts: ExamQuestionPart[];
  showWorkPrompt?: string;
  citations: SourceCitation[];
  // Hidden until submission!
  solutionSteps: string[];
  expectedSummary: string;
}

export interface StudentQuestionResponse {
  partAnswers: Record<string, string>;
  workText: string;
  photoDataUrls: { name: string; dataUrl: string }[];
}

export interface GradedPartResult {
  partId: string;
  label: string;
  studentAnswer: string;
  expectedAnswer: string;
  pointsEarned: number;
  pointsPossible: number;
  status: 'correct' | 'partial' | 'incorrect';
  mistakeType?: MistakeType;
  missedStep?: string;
  whyWrong?: string;
  correctStep?: string;
}

export interface GradedQuestionResult {
  questionId: string;
  questionNumber: number;
  topicId: string;
  title: string;
  pointsEarned: number;
  pointsPossible: number;
  partResults: GradedPartResult[];
  mistakeTypes: MistakeType[];
  missedLineNote?: string;
  photoOnlyNote?: string;
  workedSolution: string[];
}

export interface PracticeExamAttempt {
  id: string;
  variantId: 'A' | 'B' | 'P';
  mode?: 'study' | 'timed';
  title: string;
  startedAt: number;
  submittedAt?: number;
  durationMinutes: number;
  remainingSeconds: number;
  currentQuestionIndex: number;
  status: 'in_progress' | 'submitted';
  responses: Record<string, StudentQuestionResponse>;
  graded?: {
    totalEarned: number;
    totalPossible: number;
    isEstimatedScore: true;
    rubricNote: string;
    questionResults: GradedQuestionResult[];
    weakestTopicId: string | null;
  };
}

export interface MissedBucketEntry {
  topicId: string;
  misses: number;
  streak: number; // 0..3; mastered when >= 3 independent solves in a row
  mastered: boolean;
  lastMissedAt: number;
  lastMistakeTypes: MistakeType[];
  lastPracticedAt?: number;
  sourceNote?: string;
  assistedCorrect?: number;
  independentCorrect?: number;
}

export interface DrillProblem {
  id: string;
  topicId: string;
  prompt: string;
  hintNote?: string; // Shown ONLY after an incorrect check
  climateTable?: ClimateTableData;
  inputLabel: string;
  placeholder: string;
  unitHint?: string;
  options?: string[]; // If set, renders clean option buttons + optional reasoning
  checkAnswer: (rawInput: string) => {
    correct: boolean;
    mistakeType?: MistakeType;
    exactMissedStep?: string;
    whyWrong?: string;
    correctStep: string;
    workedSolution: string[];
  };
  citation: SourceCitation;
}

export interface ActiveDrillState {
  topicId: string;
  problemIndex: number;
  draftInput: string;
  hintRevealed?: boolean;
  lastResult?: {
    correct: boolean;
    assisted?: boolean;
    submittedInput: string;
    mistakeType?: MistakeType;
    exactMissedStep?: string;
    whyWrong?: string;
    correctStep: string;
    workedSolution: string[];
  };
}

export interface StudyForgeState {
  activeTab: NavTab;
  selectedTopicId: string;
  explanationDepth: ExplanationDepth;
  completedQuickChecks: Record<string, boolean>;
  activeViewer: {
    sourceId: string;
    pdfPage: number;
    rotation: 0 | 90 | 180 | 270;
    highlightLabel?: string;
  };
  activeExam: PracticeExamAttempt | null;
  examHistory: PracticeExamAttempt[];
  missedBucket: Record<string, MissedBucketEntry>;
  activeDrill: ActiveDrillState | null;
  lastStudiedAt?: number;
}
