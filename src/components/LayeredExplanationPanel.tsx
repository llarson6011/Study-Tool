import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  ListChecks,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ExamQuestion, GradedQuestionResult, MistakeType } from '../types';
import { DRILL_BANK } from '../data/examEngine';
import { TOPIC_GUIDED_SCAFFOLDS } from '../data/guidedGuides';
import { LessonVisualLab } from './LessonVisualLab';
import { ExplainWhyBox } from './ExplainWhyBox';

type LayerTab = 'quick' | 'visual' | 'walkthrough' | 'why-wrong' | 'try-again';

interface LayeredExplanationPanelProps {
  question: ExamQuestion;
  gradedResult: GradedQuestionResult;
  missCount: number;
  allowRetryOriginal?: boolean;
  onRetryOriginal?: () => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenCitation?: (sourceId: string, pdfPage: number, label: string) => void;
  onRecordVariationResult?: (
    topicId: string,
    outcome: { correct: boolean; assisted: boolean; mistakeTypes?: MistakeType[] },
  ) => void;
  defaultOpen?: boolean;
}

export const LayeredExplanationPanel: React.FC<LayeredExplanationPanelProps> = ({
  question,
  gradedResult,
  missCount,
  allowRetryOriginal = false,
  onRetryOriginal,
  onOpenTopic,
  onOpenCitation,
  onRecordVariationResult,
  defaultOpen = true,
}) => {
  const isPerfect = gradedResult.pointsEarned >= gradedResult.pointsPossible;
  const [expanded, setExpanded] = useState(defaultOpen);
  const [activeLayer, setActiveLayer] = useState<LayerTab>(isPerfect ? 'quick' : 'why-wrong');
  const [revealedSteps, setRevealedSteps] = useState(1);

  // Inline independent variation practice state
  const variations = DRILL_BANK[question.topicId] ?? [];
  const [variationIdx, setVariationIdx] = useState(0);
  const [variationInput, setVariationInput] = useState('');
  const [variationHintShown, setVariationHintShown] = useState(false);
  const [variationResult, setVariationResult] = useState<{
    correct: boolean;
    assisted: boolean;
    exactMissedStep?: string;
    whyWrong?: string;
    correctStep: string;
    workedSolution: string[];
  } | null>(null);

  const scaffold = TOPIC_GUIDED_SCAFFOLDS[question.topicId];
  const currentVariation = variations.length > 0 ? variations[variationIdx % variations.length] : null;
  const wrongParts = gradedResult.partResults.filter(
    (p) => p.status !== 'correct' && p.studentAnswer !== 'Not answered' && p.studentAnswer !== '(blank)',
  );
  const skippedParts = gradedResult.partResults.filter(
    (p) => p.status !== 'correct' && (p.studentAnswer === 'Not answered' || p.studentAnswer === '(blank)'),
  );

  const handleCheckVariation = () => {
    if (!currentVariation || !variationInput.trim()) return;
    const res = currentVariation.checkAnswer(variationInput);
    const assisted = variationHintShown;
    setVariationResult({
      correct: res.correct,
      assisted,
      exactMissedStep: res.exactMissedStep,
      whyWrong: res.whyWrong,
      correctStep: res.correctStep,
      workedSolution: res.workedSolution,
    });
    onRecordVariationResult?.(question.topicId, {
      correct: res.correct,
      assisted,
      mistakeTypes: res.mistakeType ? [res.mistakeType] : undefined,
    });
  };

  const handleNextVariation = () => {
    setVariationIdx((i) => i + 1);
    setVariationInput('');
    setVariationHintShown(false);
    setVariationResult(null);
  };

  if (!expanded) {
    return (
      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn-secondary"
          style={{ fontSize: 13, padding: '6px 12px' }}
          onClick={() => setExpanded(true)}
        >
          <Sparkles size={14} />
          Open 5-layer explanation &amp; Try again
        </button>
      </div>
    );
  }

  return (
    <div className="layered-help-panel" data-testid={`layered-help-${question.id}`}>
      {/* Simplified Prerequisite Fallback when student misses repeatedly (2+ times) */}
      {!isPerfect && missCount >= 2 && scaffold && (
        <div className="notice warn" style={{ marginBottom: 14 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ display: 'block', marginBottom: 4 }}>
              Let’s back up to the basics — {scaffold.prerequisiteBackToBasics.title}
            </strong>
            <p style={{ margin: '0 0 8px', fontSize: 13.5 }}>{scaffold.prerequisiteBackToBasics.plainIdea}</p>
            <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
              {scaffold.prerequisiteBackToBasics.microSteps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* 5-Layer Tab Bar */}
      <div className="layered-tabs" role="tablist" aria-label="Explanation layers">
        {(
          [
            { id: 'quick', label: 'Quick answer', icon: <CheckCircle2 size={13} /> },
            { id: 'visual', label: 'Show me visually', icon: <Eye size={13} /> },
            { id: 'walkthrough', label: 'Walk me through it', icon: <ListChecks size={13} /> },
            { id: 'why-wrong', label: isPerfect ? 'Why it’s right' : 'Why my answer was wrong', icon: <HelpCircle size={13} /> },
            { id: 'try-again', label: 'Try again', icon: <RefreshCw size={13} /> },
          ] as { id: LayerTab; label: string; icon: React.ReactNode }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeLayer === tab.id}
            className={`visual-pill ${activeLayer === tab.id ? 'active' : ''}`}
            onClick={() => setActiveLayer(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* LAYER 1: Quick Answer */}
      {activeLayer === 'quick' && (
        <div className="layered-body">
          <div className="formula-block mono" style={{ marginBottom: 10 }}>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 4 }}>Expected Result</span>
            {question.expectedSummary}
          </div>
          {scaffold && (
            <p className="muted" style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.55 }}>
              <strong>Core idea:</strong> {scaffold.whyMethodWorks}
            </p>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {question.citations.map((c) => (
              <button
                key={`${c.sourceId}-${c.pdfPage}`}
                type="button"
                className="citation-btn"
                onClick={() => onOpenCitation?.(c.sourceId, c.pdfPage, c.label)}
              >
                {c.label}
              </button>
            ))}
            {onOpenTopic && (
              <button
                type="button"
                className="btn-ghost"
                style={{ fontSize: 12.5, padding: '4px 9px' }}
                onClick={() => onOpenTopic(question.topicId)}
              >
                <BookOpen size={12} />
                Open full lesson →
              </button>
            )}
          </div>
        </div>
      )}

      {/* LAYER 2: Show Me Visually */}
      {activeLayer === 'visual' && (
        <div className="layered-body">
          <p className="subtle" style={{ margin: '0 0 10px', fontSize: 13 }}>
            Interactive visual for this exact concept—experiment with the numbers or open the original course diagram below:
          </p>
          <LessonVisualLab
            topicId={question.topicId}
            compact
            onOpenCitation={onOpenCitation}
          />
          {scaffold && onOpenCitation && (
            <div style={{ marginTop: 10 }}>
              <button
                type="button"
                className="citation-btn"
                onClick={() =>
                  onOpenCitation(
                    scaffold.originalDiagramNote.sourceId,
                    scaffold.originalDiagramNote.pdfPage,
                    scaffold.originalDiagramNote.label,
                  )
                }
              >
                Open original course diagram: {scaffold.originalDiagramNote.label}
              </button>
            </div>
          )}
        </div>
      )}

      {/* LAYER 3: Walk Me Through It (Interactive Step-by-Step) */}
      {activeLayer === 'walkthrough' && (
        <div className="layered-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            {gradedResult.workedSolution.slice(0, revealedSteps).map((step, i) => (
              <div key={i} className="card-subtle" style={{ padding: '10px 13px', fontSize: 13.5, lineHeight: 1.55 }}>
                <span className="mono" style={{ color: 'var(--accent-ink)', fontWeight: 700, marginRight: 8 }}>
                  Step {i + 1}:
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {revealedSteps < gradedResult.workedSolution.length ? (
              <>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '6px 13px', fontSize: 13 }}
                  onClick={() => setRevealedSteps((n) => Math.min(gradedResult.workedSolution.length, n + 1))}
                >
                  Next step ({revealedSteps + 1} of {gradedResult.workedSolution.length})
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ fontSize: 12.5 }}
                  onClick={() => setRevealedSteps(gradedResult.workedSolution.length)}
                >
                  Show all steps
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-ghost"
                style={{ fontSize: 12.5 }}
                onClick={() => setRevealedSteps(1)}
              >
                Restart steps
              </button>
            )}
          </div>
        </div>
      )}

      {/* LAYER 4: Why My Answer Was Wrong (grounded strictly in what was entered!) */}
      {activeLayer === 'why-wrong' && (
        <div className="layered-body">
          {isPerfect ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="notice ok">
                <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Full credit on this question!</strong> Here is the underlying reason your answer works so you can apply it to any fresh exam variation:
                </span>
              </div>
              <ExplainWhyBox
                topicId={question.topicId}
                itemId={question.id}
                compactButton
                onOpenCitation={onOpenCitation}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {wrongParts.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {wrongParts.map((pr) => (
                    <div key={pr.partId} className="card-subtle" style={{ borderColor: 'var(--err-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                        <strong style={{ fontSize: 13.5 }}>{pr.label}</strong>
                        <span className="label-tag err mono" style={{ fontSize: 11 }}>
                          Entered: {pr.studentAnswer}
                        </span>
                      </div>
                      {pr.missedStep && (
                        <div style={{ fontSize: 13.2, color: 'var(--err)', marginBottom: 3 }}>
                          <strong>What didn’t match:</strong> {pr.missedStep}
                        </div>
                      )}
                      {pr.whyWrong && (
                        <div className="muted" style={{ fontSize: 13.2, marginBottom: 3 }}>
                          {pr.whyWrong}
                        </div>
                      )}
                      <div style={{ fontSize: 13.2, color: 'var(--ok)' }}>
                        <strong>Expected:</strong> {pr.expectedAnswer}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {skippedParts.length > 0 && (
                <div className="card-subtle">
                  <strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                    Parts left blank ({skippedParts.length}):
                  </strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                    {skippedParts.map((pr) => (
                      <div key={pr.partId}>
                        <span className="subtle">{pr.label}:</span>{' '}
                        <span style={{ color: 'var(--ok)' }} className="mono">
                          {pr.expectedAnswer}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <ExplainWhyBox
                topicId={question.topicId}
                itemId={question.id}
                compactButton
                onOpenCitation={onOpenCitation}
              />
            </div>
          )}
        </div>
      )}

      {/* LAYER 5: Try Again (Retry original OR solve a fresh independent variation!) */}
      {activeLayer === 'try-again' && (
        <div className="layered-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {allowRetryOriginal && onRetryOriginal && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
              <span className="muted" style={{ fontSize: 13.5 }}>
                Want to fix your answer directly on this question first?
              </span>
              <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }} onClick={onRetryOriginal}>
                <RefreshCw size={13} />
                Retry this question
              </button>
            </div>
          )}

          {currentVariation ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <span className="eyebrow" style={{ margin: 0, color: 'var(--accent-ink)' }}>
                  Fresh Variation (Independent Mastery Check)
                </span>
                <button type="button" className="btn-ghost" style={{ fontSize: 12.5, padding: '4px 8px' }} onClick={handleNextVariation}>
                  Different variation →
                </button>
              </div>

              <p style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, lineHeight: 1.55 }}>
                {currentVariation.prompt}
              </p>

              {currentVariation.options ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                  {currentVariation.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setVariationInput(opt);
                        setVariationResult(null);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '9px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${variationInput === opt ? 'var(--accent-border)' : 'var(--border)'}`,
                        background: variationInput === opt ? 'var(--accent-soft)' : 'var(--surface-2)',
                        color: 'var(--text)',
                        fontSize: 13.5,
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    className="input-field mono"
                    style={{ maxWidth: 340 }}
                    value={variationInput}
                    onChange={(e) => {
                      setVariationInput(e.target.value);
                      setVariationResult(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCheckVariation();
                    }}
                    placeholder={currentVariation.placeholder}
                    aria-label={currentVariation.inputLabel}
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '7px 14px', fontSize: 13 }}
                  disabled={!variationInput.trim()}
                  onClick={handleCheckVariation}
                >
                  Check variation
                </button>
                {currentVariation.hintNote && !variationResult?.correct && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: 12.5 }}
                    onClick={() => setVariationHintShown((h) => !h)}
                  >
                    {variationHintShown ? 'Hide hint' : 'Need a hint? (counts as assisted)'}
                  </button>
                )}
              </div>

              {variationHintShown && currentVariation.hintNote && (
                <div className="visual-note" style={{ marginTop: 10 }}>
                  <strong>Hint:</strong> {currentVariation.hintNote}
                </div>
              )}

              {variationResult && (
                <div className={`notice ${variationResult.correct ? 'ok' : 'err'}`} style={{ marginTop: 12 }}>
                  {variationResult.correct ? (
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <strong>
                      {variationResult.correct
                        ? variationResult.assisted
                          ? 'Correct (Assisted — try one more variation without hints for independent mastery credit!)'
                          : 'Independent Correct! (+1 toward Missed Bucket mastery)'
                        : 'Not quite yet'}
                    </strong>
                    {!variationResult.correct && variationResult.exactMissedStep && (
                      <div style={{ marginTop: 4 }}>{variationResult.exactMissedStep}</div>
                    )}
                    <div style={{ marginTop: 4, fontSize: 13 }}>
                      <strong>Correct step:</strong> {variationResult.correctStep}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
              Click Retry this question above or jump to Missed Bucket for more drills on this topic.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
