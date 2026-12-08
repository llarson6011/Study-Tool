import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  GradedQuestionResult,
  MistakeType,
  PracticeExamAttempt,
  StudentQuestionResponse,
  StudyForgeState,
} from '../types';
import { getExamQuestions, gradeSingleExamQuestion, MONTHS_HEADER } from '../data/examEngine';
import { EXAM_PREDICTIONS, PREDICTION_EVIDENCE_BANNER } from '../data/predictions';
import { getTopicById } from '../data/topics';
import { TOPIC_GUIDED_SCAFFOLDS } from '../data/guidedGuides';
import { TexturalTriangleSvg } from './TexturalTriangleSvg';
import { StratigraphySvg } from './StratigraphySvg';
import { LayeredExplanationPanel } from './LayeredExplanationPanel';

interface PracticeExamViewProps {
  state: StudyForgeState;
  onStartExam: (variantId: 'A' | 'B' | 'P', mode?: 'study' | 'timed') => void;
  onUpdateResponse: (questionId: string, updater: (cur: StudentQuestionResponse) => StudentQuestionResponse) => void;
  onSetQuestionIndex: (idx: number) => void;
  onSubmitExam: () => void;
  onRecordConceptResult: (
    topicId: string,
    outcome: { correct: boolean; assisted: boolean; mistakeTypes?: MistakeType[] },
  ) => void;
  onCloseToLauncher: () => void;
  onDeleteAttempt: (attemptId: string) => void;
  onViewPastExam: (attempt: PracticeExamAttempt) => void;
  onStartDrill: (topicId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenEvidenceCitation: (sourceId: string, pdfPage: number, label: string) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Official GEOG 104 Syllabus Grading Scale (Syllabus p. 4)
function getGeog104LetterGrade(pct: number): string {
  if (pct >= 85) return 'A';
  if (pct >= 82) return 'A-';
  if (pct >= 79) return 'B+';
  if (pct >= 75) return 'B';
  if (pct >= 72) return 'B-';
  if (pct >= 69) return 'C+';
  if (pct >= 65) return 'C';
  if (pct >= 62) return 'C-';
  if (pct >= 59) return 'D+';
  if (pct >= 55) return 'D';
  if (pct >= 52) return 'D-';
  return 'F';
}

export const PracticeExamView: React.FC<PracticeExamViewProps> = ({
  state,
  onStartExam,
  onUpdateResponse,
  onSetQuestionIndex,
  onSubmitExam,
  onRecordConceptResult,
  onCloseToLauncher,
  onDeleteAttempt,
  onViewPastExam,
  onStartDrill,
  onOpenTopic,
  onOpenEvidenceCitation,
}) => {
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [launchMode, setLaunchMode] = useState<'study' | 'timed'>('study');
  const [studyChecks, setStudyChecks] = useState<Record<string, GradedQuestionResult>>({});
  const [studyHintLevel, setStudyHintLevel] = useState<Record<string, number>>({});
  const [studyMissCounts, setStudyMissCounts] = useState<Record<string, number>>({});
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const activeExam = state.activeExam;

  // =========================================================
  // 1. ACTIVE EXAM RUNNER (No hints, scores, or solutions!)
  // =========================================================
  if (activeExam && activeExam.status === 'in_progress') {
    const questions = getExamQuestions(activeExam.variantId);
    const q = questions[activeExam.currentQuestionIndex] ?? questions[0];
    const resp = activeExam.responses[q.id] ?? { partAnswers: {}, workText: '', photoDataUrls: [] };

    const answeredCount = questions.filter((item) => {
      const r = activeExam.responses[item.id];
      if (!r) return false;
      const hasAnyPart = Object.values(r.partAnswers).some((v) => v.trim().length > 0);
      return hasAnyPart || r.workText.trim().length > 0 || r.photoDataUrls.length > 0;
    }).length;

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const url = reader.result;
            onUpdateResponse(q.id, (cur) => ({
              ...cur,
              photoDataUrls: [...cur.photoDataUrls, { name: file.name, dataUrl: url }],
            }));
          }
        };
        reader.readAsDataURL(file);
      });
      e.target.value = '';
    };

    const isStudyMode = activeExam.mode === 'study';
    const currentStudyResult = studyChecks[q.id];
    const currentHintLevel = studyHintLevel[q.id] ?? 0;
    const currentMissCount = studyMissCounts[q.id] ?? 0;
    const qScaffold = TOPIC_GUIDED_SCAFFOLDS[q.topicId];
    const lowTime = !isStudyMode && activeExam.remainingSeconds <= 300;

    const handleCheckStudyQuestion = () => {
      const graded = gradeSingleExamQuestion(activeExam, q.id);
      if (!graded) return;
      const isPerfect = graded.pointsEarned >= graded.pointsPossible;
      const assisted = currentHintLevel > 0 || Boolean(currentStudyResult);
      setStudyChecks((prev) => ({ ...prev, [q.id]: graded }));
      if (!isPerfect) {
        setStudyMissCounts((prev) => ({ ...prev, [q.id]: (prev[q.id] ?? 0) + 1 }));
      }
      onRecordConceptResult(q.topicId, {
        correct: isPerfect,
        assisted,
        mistakeTypes: graded.mistakeTypes.filter((m) => m !== 'unanswered'),
      });
    };

    const handleRetryStudyQuestion = () => {
      setStudyChecks((prev) => {
        const next = { ...prev };
        delete next[q.id];
        return next;
      });
    };

    return (
      <div>
        {/* Sticky exam top bar */}
        <div className="exam-sticky-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={`label-tag ${isStudyMode ? 'ok' : 'accent'}`}>
              {isStudyMode ? 'Study Mode · Instant 5-Layer Help' : 'Timed Exam Mode'}
            </span>
            <span className="label-tag accent">
              {activeExam.variantId === 'P' ? 'Practice Sheet · 12 Qs' : `Form ${activeExam.variantId}`}
            </span>
            <span className="subtle" style={{ fontSize: 13 }}>
              Question {q.number} of {questions.length} · {answeredCount}/{questions.length} started
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {!isStudyMode && (
              <div
                className="mono"
                data-testid="exam-timer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: lowTime ? 'var(--err-soft)' : 'var(--surface-2)',
                  border: `1px solid ${lowTime ? 'var(--err-border)' : 'var(--border-strong)'}`,
                  color: lowTime ? 'var(--err)' : 'var(--text)',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <Clock size={14} />
                {formatTimer(activeExam.remainingSeconds)}
              </div>
            )}

            {isStudyMode && (
              <button
                type="button"
                className="btn-ghost"
                onClick={onCloseToLauncher}
                title="Return to Practice Exam screen"
              >
                Exit
              </button>
            )}

            {!confirmSubmit ? (
              <button type="button" className="btn-primary" onClick={() => setConfirmSubmit(true)}>
                {isStudyMode ? 'Finish & summary' : 'Submit exam'}
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button type="button" className="btn-ghost" onClick={() => setConfirmSubmit(false)}>
                  Keep working
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setConfirmSubmit(false);
                    onSubmitExam();
                  }}
                >
                  {answeredCount < questions.length
                    ? `Submit (${questions.length - answeredCount} unanswered)`
                    : 'Confirm submit'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="page-container wide">
          <div className="exam-runner">
            {/* Main Question & Answer Area */}
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                <div>
                  <p className="eyebrow">Question {q.number} · {q.points} pts (est.)</p>
                  <h1 style={{ fontSize: 21, fontWeight: 600 }}>{q.title}</h1>
                </div>
                <span className="label-tag" title="Hints and solutions are hidden until you submit">
                  <Lock size={12} />
                  Exam mode
                </span>
              </div>

              <p style={{ margin: '0 0 18px', color: 'var(--text-secondary)', fontSize: 15 }}>{q.prompt}</p>

              {/* Climate Data Table if present */}
              {q.climateTable && (
                <div style={{ marginBottom: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13.5, marginBottom: 6 }}>
                    <strong>{q.climateTable.cityLabel}</strong>
                    <span className="mono subtle">{q.climateTable.coords}</span>
                  </div>
                  <div className="data-table-wrap">
                    <table className="data-table mono">
                      <thead>
                        <tr>
                          <th>Metric</th>
                          {MONTHS_HEADER.map((m) => (
                            <th key={m}>{m}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ fontWeight: 600 }}>T (°C)</td>
                          {q.climateTable.temps.map((t, idx) => (
                            <td key={idx}>{t.toFixed(1)}</td>
                          ))}
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 600 }}>P (cm)</td>
                          {q.climateTable.precip.map((p, idx) => (
                            <td key={idx}>{p.toFixed(1)}</td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Textural Triangle if present */}
              {q.triangleMarker && <TexturalTriangleSvg marker={q.triangleMarker} />}

              {/* Stratigraphic Cross-Section if present */}
              {q.stratigraphyVariant && <StratigraphySvg variant={q.stratigraphyVariant} />}

              {/* Soil Samples Table if present */}
              {q.soilSamplesTable && (
                <div className="data-table-wrap" style={{ marginBottom: 18 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Site</th>
                        <th>Munsell Color</th>
                        <th>Color Name</th>
                        <th>Texture</th>
                        <th>Plasticity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.soilSamplesTable.map((row) => (
                        <tr key={row.sample}>
                          <td style={{ fontWeight: 600 }}>{row.sample}</td>
                          <td className="mono">{row.munsell}</td>
                          <td>{row.colorName}</td>
                          <td>{row.texture}</td>
                          <td>{row.plasticity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Structured Answer Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
                {q.parts.map((part) => {
                  const val = resp.partAnswers[part.id] ?? '';
                  return (
                    <div key={part.id}>
                      <label className="field-label" htmlFor={`ans-${q.id}-${part.id}`}>
                        {part.label}{' '}
                        <span className="subtle mono">
                          [{part.points} pt{part.points === 1 ? '' : 's'}]
                        </span>
                      </label>
                      {part.inputType === 'select' && part.options ? (
                        <select
                          id={`ans-${q.id}-${part.id}`}
                          className="select"
                          value={val}
                          onChange={(e) =>
                            onUpdateResponse(q.id, (cur) => ({
                              ...cur,
                              partAnswers: { ...cur.partAnswers, [part.id]: e.target.value },
                            }))
                          }
                        >
                          <option value="">{part.placeholder}</option>
                          {part.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`ans-${q.id}-${part.id}`}
                          type="text"
                          className="input"
                          placeholder={part.placeholder}
                          value={val}
                          onChange={(e) =>
                            onUpdateResponse(q.id, (cur) => ({
                              ...cur,
                              partAnswers: { ...cur.partAnswers, [part.id]: e.target.value },
                            }))
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Typed Work Area */}
              <div style={{ marginBottom: 18 }}>
                <label className="field-label" htmlFor={`work-${q.id}`}>
                  Show your work (typed steps — used to pinpoint the exact step if you miss)
                </label>
                <textarea
                  id={`work-${q.id}`}
                  className="textarea mono"
                  placeholder={q.showWorkPrompt ?? 'Write each step or formula substitution on its own line...'}
                  value={resp.workText}
                  onChange={(e) =>
                    onUpdateResponse(q.id, (cur) => ({
                      ...cur,
                      workText: e.target.value,
                    }))
                  }
                />
              </div>

              {/* Photo Upload of Handwritten Work */}
              <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>Attach photo of handwritten work (optional)</div>
                    <div className="subtle" style={{ fontSize: 12.5 }}>
                      Displayed beside the worked solution during review.
                    </div>
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handlePhotoChange}
                  />
                  <button type="button" className="btn-secondary" onClick={() => photoInputRef.current?.click()}>
                    <Camera size={15} />
                    Upload photo
                  </button>
                </div>

                {resp.photoDataUrls.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                    {resp.photoDataUrls.map((ph, i) => (
                      <div
                        key={i}
                        style={{
                          position: 'relative',
                          border: '1px solid var(--border-strong)',
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                          width: 120,
                        }}
                      >
                        <img src={ph.dataUrl} alt={ph.name} style={{ width: '100%', height: 84, objectFit: 'cover', display: 'block' }} />
                        <button
                          type="button"
                          aria-label={`Remove ${ph.name}`}
                          onClick={() =>
                            onUpdateResponse(q.id, (cur) => ({
                              ...cur,
                              photoDataUrls: cur.photoDataUrls.filter((_, idx) => idx !== i),
                            }))
                          }
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            background: 'rgba(15,16,18,0.85)',
                            border: '1px solid var(--border-strong)',
                            borderRadius: 4,
                            padding: 4,
                            color: 'var(--text)',
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Study Mode Instant Check + Progressive Hints + 5-Layer Explanation */}
              {isStudyMode && (
                <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                    <button type="button" className="btn-primary" onClick={handleCheckStudyQuestion}>
                      <CheckCircle2 size={15} />
                      {currentStudyResult ? 'Re-check question' : 'Check question'}
                    </button>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() =>
                        setStudyHintLevel((prev) => ({
                          ...prev,
                          [q.id]: Math.min(2, (prev[q.id] ?? 0) + 1),
                        }))
                      }
                      disabled={currentHintLevel >= 2}
                    >
                      <Lightbulb size={14} />
                      {currentHintLevel === 0
                        ? 'Get a hint (1/2)'
                        : currentHintLevel === 1
                          ? 'Stronger hint (2/2)'
                          : 'All hints shown'}
                    </button>

                    {currentStudyResult && (
                      <span
                        className={`label-tag mono ${
                          currentStudyResult.pointsEarned >= currentStudyResult.pointsPossible
                            ? 'ok'
                            : currentStudyResult.pointsEarned > 0
                              ? 'warn'
                              : 'err'
                        }`}
                      >
                        {currentStudyResult.pointsEarned} / {currentStudyResult.pointsPossible} pts
                        {currentStudyResult.pointsEarned >= currentStudyResult.pointsPossible && currentHintLevel > 0
                          ? ' · Assisted'
                          : ''}
                      </span>
                    )}
                  </div>

                  {/* Progressive Hints (Level 1: What to spot; Level 2: Exact setup/first step) */}
                  {currentHintLevel >= 1 && qScaffold && (
                    <div className="visual-note" style={{ marginTop: 12 }}>
                      <strong>Hint 1 (Where to look):</strong> {qScaffold.howToSpotNumbers}
                    </div>
                  )}
                  {currentHintLevel >= 2 && qScaffold && (
                    <div className="visual-note" style={{ marginTop: 8, borderColor: 'var(--accent-border)' }}>
                      <strong>Hint 2 (Step-by-step setup):</strong> {qScaffold.prerequisiteBackToBasics.microSteps.join(' ')}
                    </div>
                  )}

                  {/* In-Place 5-Layer Explanation Panel (stays right on this question!) */}
                  {currentStudyResult && (
                    <LayeredExplanationPanel
                      key={`study-${q.id}-${currentMissCount}`}
                      question={q}
                      gradedResult={currentStudyResult}
                      missCount={currentMissCount}
                      allowRetryOriginal
                      onRetryOriginal={handleRetryStudyQuestion}
                      onOpenTopic={onOpenTopic}
                      onOpenCitation={onOpenEvidenceCitation}
                      onRecordVariationResult={onRecordConceptResult}
                      defaultOpen
                    />
                  )}
                </div>
              )}

              {/* Prev / Next Navigation */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={activeExam.currentQuestionIndex === 0}
                  onClick={() => onSetQuestionIndex(activeExam.currentQuestionIndex - 1)}
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>
                {activeExam.currentQuestionIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onSetQuestionIndex(activeExam.currentQuestionIndex + 1)}
                  >
                    Next question
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button type="button" className="btn-primary" onClick={() => setConfirmSubmit(true)}>
                    Review & Submit
                  </button>
                )}
              </div>
            </section>

            {/* Right Sidebar: Question Navigation Palette */}
            <aside className="card-compact" style={{ position: 'sticky', top: 126 }}>
              <p className="eyebrow">Question navigation</p>
              <div className="exam-q-grid">
                {questions.map((item, idx) => {
                  const r = activeExam.responses[item.id];
                  const hasAny =
                    r &&
                    (Object.values(r.partAnswers).some((v) => v.trim().length > 0) ||
                      r.workText.trim().length > 0 ||
                      r.photoDataUrls.length > 0);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`q-nav-btn ${idx === activeExam.currentQuestionIndex ? 'current' : hasAny ? 'answered' : ''}`}
                      onClick={() => onSetQuestionIndex(idx)}
                    >
                      {item.number}
                    </button>
                  );
                })}
              </div>

              <div className="subtle" style={{ fontSize: 12.5, lineHeight: 1.5, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                {isStudyMode ? (
                  <>
                    <strong>Study Mode:</strong> Use <strong>Get a hint</strong> or <strong>Check question</strong> anytime for 5-layer visuals &amp; variations without leaving the question.
                  </>
                ) : (
                  <>
                    <strong>Timed Mode:</strong> Hints, partial-credit scores, and worked solutions stay locked until you click <strong>Submit exam</strong>.
                  </>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. SUBMITTED EXAM REVIEW (Side-by-side work + corrections)
  // =========================================================
  if (activeExam && activeExam.status === 'submitted' && activeExam.graded) {
    const g = activeExam.graded;
    const questions = getExamQuestions(activeExam.variantId);
    const pct = Math.round((g.totalEarned / g.totalPossible) * 100);
    const weakestTopic = g.weakestTopicId ? getTopicById(g.weakestTopicId) : undefined;
    const isUnansweredOnly = (qr: (typeof g.questionResults)[number]) =>
      qr.pointsEarned < qr.pointsPossible &&
      qr.partResults.every(
        (pr) =>
          pr.status === 'correct' ||
          pr.studentAnswer === 'Not answered' ||
          pr.studentAnswer === '(blank)',
      ) &&
      activeExam.remainingSeconds > 60;
    const unansweredOnlyCount = g.questionResults.filter(isUnansweredOnly).length;
    const errorCount = g.questionResults.filter(
      (r) => r.pointsEarned < r.pointsPossible && !isUnansweredOnly(r),
    ).length;
    const missedCount = errorCount + unansweredOnlyCount;

    return (
      <div className="page-container">
        <div className="card" style={{ marginBottom: 24, borderColor: 'var(--border-strong)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <span className="label-tag accent">Practice Exam Review · Form {activeExam.variantId}</span>
                <span className="label-tag warn">Estimated Score (No professor rubric)</span>
              </div>
              <h1 className="page-title" style={{ marginBottom: 8 }}>
                {g.totalEarned} / {g.totalPossible} pts{' '}
                <span className="mono muted" style={{ fontSize: 22 }}>
                  ({pct}% · Est. {getGeog104LetterGrade(pct)})
                </span>
              </h1>
              <p className="muted" style={{ margin: 0, maxWidth: '64ch', fontSize: 14 }}>
                {g.rubricNote} Letter grade mapped to the official GEOG 104 Syllabus p. 4 scale (≥85% = A).{' '}
                {errorCount > 0 && weakestTopic
                  ? `${errorCount} question${errorCount === 1 ? '' : 's'} had errors and ${errorCount === 1 ? 'was' : 'were'} logged to your Missed Bucket.${unansweredOnlyCount > 0 ? ` ${unansweredOnlyCount} left unanswered (not logged as errors).` : ''} Weakest topic: ${weakestTopic.title}.`
                  : unansweredOnlyCount > 0
                    ? `${unansweredOnlyCount} question${unansweredOnlyCount === 1 ? ' was' : 's were'} left unanswered (not logged as errors).`
                    : 'Every question earned full credit on this form.'}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {weakestTopic && missedCount > 0 ? (
                <button type="button" className="btn-primary" onClick={() => onStartDrill(weakestTopic.id)}>
                  <Target size={15} />
                  Drill {weakestTopic.shortTitle}
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={() => onStartExam(activeExam.variantId === 'A' ? 'B' : 'A')}>
                  Take Form {activeExam.variantId === 'A' ? 'B' : 'A'}
                </button>
              )}
              <button type="button" className="btn-secondary" onClick={onCloseToLauncher}>
                Back to Exam screen
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onDeleteAttempt(activeExam.id)}
                title="Discard this practice attempt"
              >
                <Trash2 size={14} />
                Discard
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {g.questionResults.map((qr) => {
            const q = questions.find((item) => item.id === qr.questionId)!;
            const resp = activeExam.responses[qr.questionId] ?? { partAnswers: {}, workText: '', photoDataUrls: [] };
            const isPerfect = qr.pointsEarned >= qr.pointsPossible;

            return (
              <section key={qr.questionId} className="card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    {isPerfect ? (
                      <CheckCircle2 size={18} style={{ color: 'var(--ok)' }} />
                    ) : (
                      <XCircle size={18} style={{ color: 'var(--err)' }} />
                    )}
                    <h2 style={{ fontSize: 17, fontWeight: 600 }}>
                      Q{qr.questionNumber}. {qr.title}
                    </h2>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {Array.from(
                      new Set(
                        qr.mistakeTypes.map((mt) =>
                          mt === 'ran out of time' && activeExam.remainingSeconds > 60 ? 'unanswered' : mt,
                        ),
                      ),
                    ).map((mt) => (
                      <span key={mt} className={`label-tag ${mt === 'unanswered' ? '' : mt === 'ran out of time' ? 'warn' : 'err'}`}>
                        {mt}
                      </span>
                    ))}
                    <span className={`label-tag mono ${isPerfect ? 'ok' : qr.pointsEarned > 0 ? 'warn' : 'err'}`}>
                      {qr.pointsEarned} / {qr.pointsPossible} pts (est.)
                    </span>
                  </div>
                </div>

                {qr.photoOnlyNote && (
                  <div className="notice warn" style={{ marginBottom: 14 }}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{qr.photoOnlyNote}</span>
                  </div>
                )}

                {/* Side-by-side: Your Work vs Correction */}
                <div className="review-split">
                  <div className="card-subtle">
                    <p className="eyebrow" style={{ marginBottom: 10 }}>Your work</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {qr.partResults.map((pr) => {
                        const isSkipped = pr.studentAnswer === 'Not answered' || pr.studentAnswer === '(blank)';
                        return (
                          <div key={pr.partId} style={{ fontSize: 13.5, display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <span className="subtle">{pr.label}:</span>
                            <span
                              className="mono"
                              style={{
                                color:
                                  pr.status === 'correct'
                                    ? 'var(--ok)'
                                    : isSkipped
                                      ? 'var(--text-muted)'
                                      : pr.status === 'partial'
                                        ? 'var(--warn)'
                                        : 'var(--err)',
                                textAlign: 'right',
                              }}
                            >
                              {isSkipped ? 'Not answered' : pr.studentAnswer}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {resp.workText.trim() && (
                      <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                        <div className="subtle" style={{ fontSize: 11.5, marginBottom: 4 }}>Typed steps:</div>
                        <pre
                          className="mono"
                          style={{
                            margin: 0,
                            whiteSpace: 'pre-wrap',
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {resp.workText}
                        </pre>
                      </div>
                    )}

                    {resp.photoDataUrls.length > 0 && (
                      <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                        <div className="subtle" style={{ fontSize: 11.5, marginBottom: 6 }}>Uploaded handwritten work:</div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {resp.photoDataUrls.map((ph, idx) => (
                            <img
                              key={idx}
                              src={ph.dataUrl}
                              alt={ph.name}
                              style={{ maxWidth: 180, maxHeight: 140, borderRadius: 6, border: '1px solid var(--border-strong)' }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="card-subtle">
                    <p className="eyebrow" style={{ marginBottom: 10 }}>
                      {isUnansweredOnly(qr) ? 'Answer key' : 'Correction & exact step missed'}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {qr.partResults.map((pr) => (
                        <div key={pr.partId} style={{ fontSize: 13.5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                            <strong style={{ fontSize: 13 }}>{pr.label}</strong>
                            <span className="mono subtle" style={{ fontSize: 12 }}>
                              {pr.pointsEarned}/{pr.pointsPossible}
                            </span>
                          </div>
                          {pr.status === 'correct' ? (
                            <div style={{ color: 'var(--ok)', fontSize: 13 }}>Correct ({pr.expectedAnswer})</div>
                          ) : pr.studentAnswer === 'Not answered' || pr.studentAnswer === '(blank)' ? (
                            <div style={{ marginTop: 3, fontSize: 13 }}>
                              <span className="subtle">Not answered — </span>
                              <span style={{ color: 'var(--ok)' }}>
                                <strong>Expected:</strong> {pr.expectedAnswer}
                              </span>
                            </div>
                          ) : (
                            <div style={{ marginTop: 3, fontSize: 13 }}>
                              {pr.missedStep && (
                                <div style={{ color: 'var(--err)' }}>
                                  <strong>Missed step:</strong> {pr.missedStep}
                                </div>
                              )}
                              {pr.whyWrong && <div className="muted">{pr.whyWrong}</div>}
                              {pr.correctStep && (
                                <div style={{ color: 'var(--ok)', marginTop: 2 }}>
                                  <strong>Correct step:</strong> {pr.correctStep}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Full Worked Solution */}
                <div style={{ marginTop: 14, padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                    <span className="eyebrow" style={{ margin: 0 }}>Worked Solution (Class Method)</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {q.citations.map((c) => (
                        <button
                          key={`${c.sourceId}-${c.pdfPage}`}
                          type="button"
                          className="citation-btn"
                          onClick={() => onOpenEvidenceCitation(c.sourceId, c.pdfPage, c.label)}
                        >
                          {c.label}
                        </button>
                      ))}
                      {!isPerfect && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          onClick={() => onStartDrill(qr.topicId)}
                        >
                          Drill topic
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                    {qr.workedSolution.map((step, i) => (
                      <div key={i}>{step}</div>
                    ))}
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <LayeredExplanationPanel
                      key={`review-${qr.questionId}`}
                      question={q}
                      gradedResult={qr}
                      missCount={state.missedBucket[qr.topicId]?.misses ?? 1}
                      onOpenTopic={onOpenTopic}
                      onOpenCitation={onOpenEvidenceCitation}
                      onRecordVariationResult={onRecordConceptResult}
                      defaultOpen={false}
                    />
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================
  // 3. EXAM LAUNCHER + "WHAT TO STUDY" PREDICTIONS
  // =========================================================
  return (
    <div className="page-container">
      <section className="card" style={{ marginBottom: 28, borderColor: 'var(--border-strong)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
          <span className="label-tag accent">Practice Exam &amp; Official Practice Sheet Quiz</span>
          <span className={`label-tag ${launchMode === 'study' ? 'ok' : ''}`}>
            {launchMode === 'study' ? 'Study Mode · Instant 5-Layer Help' : 'Timed Exam · 50 Min Strict'}
          </span>
        </div>
        <h1 className="page-title" style={{ marginBottom: 10 }}>GEOG 104 — Lab Exam 2 Practice Exam</h1>
        <p className="muted" style={{ margin: '0 0 18px', maxWidth: '68ch' }}>
          Run your professor’s full <strong>12-question Lab Exam 2 Practice Sheet + Table 1</strong>, or test yourself with fresh numbers in <strong>Form A</strong> &amp; <strong>Form B</strong>. Use <strong>Study Mode</strong> (default) for instant checking, progressive hints, interactive visuals, and variations—or switch to <strong>Timed Exam Mode</strong> for strict 50-minute exam conditions.
        </p>

        {/* Clean Study Mode (Default) vs Timed Exam Mode Switch */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
          <div className="depth-control" role="group" aria-label="Practice exam mode">
            <button
              type="button"
              className={`depth-btn ${launchMode === 'study' ? 'active' : ''}`}
              onClick={() => setLaunchMode('study')}
            >
              <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Study Mode (Default)
            </button>
            <button
              type="button"
              className={`depth-btn ${launchMode === 'timed' ? 'active' : ''}`}
              onClick={() => setLaunchMode('timed')}
            >
              <Clock size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Timed Exam (50 min)
            </button>
          </div>
          <span className="subtle" style={{ fontSize: 12.5 }}>
            {launchMode === 'study'
              ? 'Immediate feedback, progressive hints, 5-layer visuals & inline Try Again variations.'
              : 'Hints and solutions stay locked until you submit; full 5-layer review unlocks after.'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <button type="button" className="btn-primary" onClick={() => onStartExam('P', launchMode)}>
            <Play size={15} />
            Start Lab Exam 2 Practice Sheet (All 12 Qs)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onStartExam('A', launchMode)}>
            Form A (New numbers · 11 Qs)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onStartExam('B', launchMode)}>
            Form B (Alternate · 11 Qs)
          </button>
          <button type="button" className="btn-ghost" onClick={() => onOpenTopic('koppen-classification')}>
            <BookOpen size={14} />
            Open Köppen Walkthrough
          </button>
        </div>

        {state.examHistory.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Previous practice attempts</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.examHistory.slice(0, 3).map((att) => (
                <div
                  key={att.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '9px 12px',
                    background: 'var(--surface-2)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: 13.5 }}>
                    <strong>{att.variantId === 'P' ? 'Practice Sheet (12 Qs)' : `Form ${att.variantId}`}</strong> ·{' '}
                    <span className="mono">
                      {att.graded?.totalEarned}/{att.graded?.totalPossible} pts (est.)
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button type="button" className="btn-ghost" onClick={() => onViewPastExam(att)}>
                      Open review
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => onDeleteAttempt(att.id)}
                      aria-label="Discard attempt"
                      title="Discard attempt"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* "WHAT TO STUDY" — Exam Predictions with Evidence & Low-Evidence Flag */}
      <section aria-label="What to Study">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
          <div>
            <p className="eyebrow">Exam Predictions</p>
            <h2 className="page-title" style={{ fontSize: 22 }}>What to Study</h2>
          </div>
          <span className="label-tag warn">
            <AlertTriangle size={12} />
            {PREDICTION_EVIDENCE_BANNER.confidence}
          </span>
        </div>

        <div className="notice warn" style={{ marginBottom: 20 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ display: 'block', marginBottom: 4 }}>{PREDICTION_EVIDENCE_BANNER.headline}</strong>
            <span style={{ fontSize: 13.5 }}>{PREDICTION_EVIDENCE_BANNER.detail}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {EXAM_PREDICTIONS.map((item) => {
            const isMissing = item.likelihood === 'Uncertain (Missing Source)';
            return (
              <div
                key={item.priorityOrder}
                className="card-compact"
                style={{
                  borderColor: isMissing ? 'var(--warn-border)' : 'var(--border)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span className="mono subtle" style={{ fontSize: 13 }}>#{item.priorityOrder}</span>
                    <strong style={{ fontSize: 15 }}>{item.title}</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {item.twoHourPriority && <span className="label-tag accent">Study first (2-hr crunch)</span>}
                    <span className={`label-tag ${isMissing ? 'warn' : item.likelihood === 'High' ? 'ok' : ''}`}>
                      {item.likelihood}
                    </span>
                  </div>
                </div>

                <p className="muted" style={{ margin: '0 0 12px', fontSize: 13.5 }}>{item.reason}</p>

                {item.missingNote && (
                  <div className="notice warn" style={{ padding: '8px 12px', fontSize: 12.5, marginBottom: 12 }}>
                    <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{item.missingNote}</span>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {item.evidence.map((ev, idx) =>
                      ev.sourceId && ev.pdfPage ? (
                        <button
                          key={idx}
                          type="button"
                          className="citation-btn"
                          onClick={() => onOpenEvidenceCitation(ev.sourceId!, ev.pdfPage!, ev.label)}
                        >
                          <FileText size={11} />
                          {ev.label}
                        </button>
                      ) : (
                        <span key={idx} className="label-tag warn">
                          {ev.label}
                        </span>
                      ),
                    )}
                  </div>

                  {item.topicId && (
                    <button type="button" className="btn-ghost" onClick={() => onOpenTopic(item.topicId!)}>
                      Study in Learn It →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
