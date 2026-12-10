import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Printer,
  RefreshCw,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import type { ExplanationDepth } from '../types';
import type {
  ConceptMasteryLevel,
  CourseExamQuestion,
  CourseSourceRef,
  WorkspaceExamAttempt,
  WorkspaceProgressState,
} from '../types/courses';
import { ActiveWorkspaceMeta, gradeCourseExamQuestion } from '../data/courseRegistry';
import { GEOG178_STUDENT_QUESTIONS } from '../data/geog178StudentQuestions';
import { CourseVisualLab } from './CourseVisualLabs';
import { PdfSourceViewer } from './PdfSourceViewer';

const MASTERY_LABELS: Record<ConceptMasteryLevel, { label: string; tone: string }> = {
  not_learned: { label: 'Not yet learned', tone: '' },
  recognized: { label: 'Recognized (cannot explain)', tone: 'warn' },
  assisted: { label: 'Solved with assistance', tone: 'warn' },
  understood: { label: 'Understood (building streak)', tone: 'accent' },
  independent_mastery: { label: 'Independent Mastery', tone: 'ok' },
};

// =========================================================
// 1. PUBLICATION-STYLE LEARN IT FOR GEOG 104 LEC 3 & GEOG 178
// =========================================================
interface CourseLearnViewProps {
  meta: ActiveWorkspaceMeta;
  progress: WorkspaceProgressState;
  selectedTopicId: string;
  depth: ExplanationDepth;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onSelectTopic: (topicId: string) => void;
  onSetDepth: (d: ExplanationDepth) => void;
  onRecordAttempt: (
    topicId: string,
    outcome: { correct: boolean; assisted?: boolean; mistakeNote?: string },
  ) => void;
  onOpenExam: () => void;
}

export const CourseLearnView: React.FC<CourseLearnViewProps> = ({
  meta,
  progress,
  selectedTopicId,
  depth,
  focusMode,
  onToggleFocusMode,
  onSelectTopic,
  onSetDepth,
  onRecordAttempt,
  onOpenExam,
}) => {
  const topic = meta.topics.find((t) => t.id === selectedTopicId) ?? meta.topics[0];
  const idx = meta.topics.findIndex((t) => t.id === topic.id);
  const prevTopic = meta.topics[(idx - 1 + meta.topics.length) % meta.topics.length];
  const nextTopic = meta.topics[(idx + 1) % meta.topics.length];
  const conceptProg = progress.concepts[topic.id];
  const masteryInfo = MASTERY_LABELS[conceptProg?.mastery ?? 'not_learned'];

  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [showDeep, setShowDeep] = useState(depth === 'deep');
  const [showSources, setShowSources] = useState(false);

  // Guided check & Independent practice local state
  const [guidedChoice, setGuidedChoice] = useState<number | null>(null);
  const [guidedChecked, setGuidedChecked] = useState(false);
  const [indepInput, setIndepInput] = useState('');
  const [indepHint, setIndepHint] = useState(false);
  const [indepResult, setIndepResult] = useState<{ correct: boolean; feedback: string } | null>(null);

  // Collapsible, pinnable PDF drawer synced to exact page & slide
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfPinned, setPdfPinned] = useState(false);
  const [viewerDocId, setViewerDocId] = useState(topic.citations[0]?.sourceId ?? meta.sources[0]?.id ?? '');
  const [viewerPage, setViewerPage] = useState(topic.citations[0]?.pdfPage ?? 1);
  const [viewerLabel, setViewerLabel] = useState<string | undefined>(topic.citations[0]?.printedLabel);
  const [viewerRot, setViewerRot] = useState<0 | 90 | 180 | 270>(0);
  const readerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setGuidedChoice(null);
    setGuidedChecked(false);
    setIndepInput('');
    setIndepHint(false);
    setIndepResult(null);
    setShowDeep(depth === 'deep');
    setShowSources(false);
    setChaptersOpen(false);
    if (topic.citations[0]) {
      setViewerDocId(topic.citations[0].sourceId);
      setViewerPage(topic.citations[0].pdfPage);
      setViewerLabel(topic.citations[0].printedLabel);
    }
    readerRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [topic.id]);

  const openCitation = (c: CourseSourceRef) => {
    setViewerDocId(c.sourceId);
    setViewerPage(c.pdfPage);
    setViewerLabel(c.printedLabel);
    setViewerRot(0);
    setPdfOpen(true);
  };

  const handleCheckGuided = () => {
    if (guidedChoice === null) return;
    setGuidedChecked(true);
    const ok = guidedChoice === topic.guidedCheck.correctIndex;
    onRecordAttempt(topic.id, {
      correct: ok,
      assisted: false,
      mistakeNote: ok ? undefined : `Missed guided check on ${topic.shortTitle}`,
    });
  };

  const handleCheckIndependent = () => {
    const raw = indepInput.trim();
    if (!raw) return;
    const ip = topic.independentPractice;
    let ok = false;
    let feedback = '';
    if (ip.type === 'calculation' && ip.numericExpected) {
      const m = raw.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
      const num = m ? parseFloat(m[0]) : NaN;
      ok = !Number.isNaN(num) && Math.abs(num - ip.numericExpected.value) <= ip.numericExpected.tolerance;
      feedback = ok
        ? `Exact calculation! ${ip.modelAnswer}`
        : `Entered "${raw}" instead of ${ip.numericExpected.value}${ip.numericExpected.unitHint ?? ''}. ${ip.modelAnswer}`;
    } else if (ip.acceptedKeywords && ip.acceptedKeywords.length > 0) {
      const low = raw.toLowerCase();
      const hits = ip.acceptedKeywords.filter((g) => g.some((kw) => low.includes(kw.toLowerCase()))).length;
      ok = hits / ip.acceptedKeywords.length >= 0.75;
      feedback = ok
        ? `Recognized ${hits}/${ip.acceptedKeywords.length} key concepts! Model answer: ${ip.modelAnswer}`
        : `Matched ${hits}/${ip.acceptedKeywords.length} required concept elements (${ip.rubricNote}). Model answer: ${ip.modelAnswer}`;
    }
    setIndepResult({ correct: ok, feedback });
    onRecordAttempt(topic.id, {
      correct: ok,
      assisted: indepHint,
      mistakeNote: ok ? undefined : `Missed independent practice on ${topic.shortTitle}`,
    });
  };

  const isQuick = depth === 'quick';

  return (
    <div className="pub-workspace">
      {/* Quiet Reading Ribbon */}
      <div className="pub-ribbon">
        <div className="pub-ribbon-left">
          <div style={{ position: 'relative' }}>
            <button type="button" className="pub-ribbon-btn" onClick={() => setChaptersOpen((o) => !o)}>
              <BookOpen size={14} />
              <span>
                {meta.courseCode} Chapters <span className="mono subtle">({idx + 1}/{meta.topics.length})</span>
              </span>
              <ChevronDown size={13} />
            </button>
            {chaptersOpen && (
              <>
                <div className="pub-popover-backdrop" onClick={() => setChaptersOpen(false)} />
                <div className="pub-topics-popover" role="menu">
                  <div className="pub-popover-head">{meta.courseCode} · {meta.examTitle}</div>
                  {meta.topics.map((t, i) => {
                    const p = progress.concepts[t.id];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitem"
                        className={`pub-popover-item ${t.id === topic.id ? 'active' : ''}`}
                        onClick={() => onSelectTopic(t.id)}
                      >
                        <span className="mono subtle" style={{ fontSize: 11.5, width: 18 }}>{i + 1}.</span>
                        <span style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontWeight: t.id === topic.id ? 600 : 480, fontSize: 13.5 }}>{t.title}</span>
                          <span className="subtle" style={{ fontSize: 11.5 }}>{t.chapterLabel} · {t.estimatedMinutes}m</span>
                        </span>
                        {p?.mastery === 'independent_mastery' && <CheckCircle2 size={14} style={{ color: 'var(--ok)' }} />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <span className="pub-ribbon-sep">·</span>
          <span className="subtle" style={{ fontSize: 13 }}>{topic.chapterLabel}</span>
        </div>

        <div className="pub-ribbon-right">
          <div className="depth-control" role="group" aria-label="Learning depth" style={{ padding: 2 }}>
            {(['quick', 'standard', 'deep'] as ExplanationDepth[]).map((d) => (
              <button
                key={d}
                type="button"
                className={`depth-btn ${depth === d ? 'active' : ''}`}
                style={{ padding: '3px 9px', fontSize: 12 }}
                onClick={() => onSetDepth(d)}
              >
                {d[0].toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
          <button type="button" className={`pub-ribbon-btn ${pdfOpen ? 'active' : ''}`} onClick={() => setPdfOpen((o) => !o)}>
            <FileText size={14} />
            <span>{pdfOpen ? 'Hide PDF' : 'Original PDF'}</span>
          </button>
          <button type="button" className={`pub-ribbon-btn ${focusMode ? 'active' : ''}`} onClick={onToggleFocusMode}>
            {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{focusMode ? 'Exit focus' : 'Focus'}</span>
          </button>
        </div>
      </div>

      <div className={`pub-split ${pdfPinned && pdfOpen ? 'with-pinned-pdf' : ''}`}>
        <article className="pub-reader" ref={readerRef}>
          {/* 1. Chapter Opening */}
          <header className="pub-prose pub-chapter-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
              <p className="pub-kicker" style={{ margin: 0 }}>{topic.unitTitle}</p>
              <span className={`label-tag ${masteryInfo.tone}`} style={{ fontSize: 11 }}>{masteryInfo.label}</span>
            </div>
            <h1 className="pub-title">{topic.title}</h1>
            <p className="pub-lead">{topic.whatToUnderstand}</p>
          </header>

          {/* Transparent Missing Resource / Video Notices if applicable */}
          {topic.missingNotices && topic.missingNotices.length > 0 && (
            <div className="pub-prose" style={{ marginBottom: 24 }}>
              {topic.missingNotices.map((n) => (
                <div key={n.id} className="pub-aside warn">
                  <strong style={{ display: 'block', marginBottom: 4 }}>{n.title}</strong>
                  <span>{n.detail}</span>
                  {n.supplementalResource && (
                    <div style={{ marginTop: 6 }}>
                      <a
                        href={n.supplementalResource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="pub-text-link"
                      >
                        <ExternalLink size={12} />
                        Supplemental ({n.supplementalResource.org}): {n.supplementalResource.label}
                      </a>
                      <span className="subtle" style={{ fontSize: 12, marginLeft: 6 }}>
                        ({n.supplementalResource.note})
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isQuick ? (
            <>
              <section className="pub-breakout">
                <div className="pub-visual-frame">
                  <CourseVisualLab visualLabId={topic.visualLabId} />
                </div>
              </section>
              <section className="pub-prose pub-chapter-section">
                <div className="pub-rule-quote mono">{topic.coreRuleOrTakeaway}</div>
                <h2 className="pub-h2">Rapid review essentials</h2>
                <ul className="pub-list">
                  {topic.quickBullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </section>
            </>
          ) : (
            <>
              {/* 2. Simple Intro & Open Symbol Glossary */}
              <section className="pub-prose" style={{ marginBottom: 26 }}>
                <p className="pub-p">{topic.simpleIntro}</p>
              </section>

              <section className="pub-prose pub-glossary">
                <div className="pub-glossary-title">Key terms &amp; symbols to know first</div>
                <dl className="pub-glossary-grid">
                  {topic.symbolsAndTerms.map((item) => (
                    <div key={item.term} className="pub-glossary-item">
                      <dt className="mono">{item.term}</dt>
                      <dd>{item.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* 3. Original Cropped Professor Slides (with Observed vs. Inferred Captions!) */}
              {topic.originalSlides.length > 0 && (
                <section className="pub-breakout" aria-label="Original course slides">
                  <div className="pub-figure-eyebrow" style={{ marginBottom: 10 }}>
                    Original Professor Slides · Verified Visual Extraction
                  </div>
                  <div className={topic.originalSlides.length > 1 ? 'review-key-grid' : ''}>
                    {topic.originalSlides.map((sl) => (
                      <figure key={sl.id} className="card" style={{ margin: 0, padding: 14 }}>
                        <img
                          src={sl.imageUrl}
                          alt={sl.title}
                          style={{
                            width: '100%',
                            borderRadius: 8,
                            border: '1px solid var(--border)',
                            marginBottom: 10,
                            display: 'block',
                          }}
                        />
                        <figcaption style={{ fontSize: 13 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                            <strong>{sl.title}</strong>
                            <button
                              type="button"
                              className="citation-btn"
                              onClick={() =>
                                openCitation({
                                  sourceId: sl.sourceId,
                                  pdfPage: sl.pdfPage,
                                  slideNumber: sl.printedSlideNumber ?? undefined,
                                  printedLabel: `${sl.lectureDate} · Slide ${sl.printedSlideNumber ?? '?'} (PDF p. ${sl.pdfPage}, ${sl.slotPosition})`,
                                })
                              }
                            >
                              {sl.lectureDate} · Slide {sl.printedSlideNumber ?? '?'} (PDF p. {sl.pdfPage})
                            </button>
                          </div>
                          <div className="muted" style={{ marginBottom: 4 }}>
                            <strong>Observed:</strong> {sl.observedCaption}
                          </div>
                          {sl.inferredTeachingIntent && (
                            <div className="subtle" style={{ fontSize: 12.2 }}>
                              <strong>Inferred context:</strong> {sl.inferredTeachingIntent}
                            </div>
                          )}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. Wide Breakout Interactive Visual Lab */}
              <section className="pub-breakout" aria-label="Interactive visual module">
                <div className="pub-prose" style={{ marginBottom: 14 }}>
                  <p className="subtle" style={{ margin: 0, fontSize: 14 }}>
                    <strong>What to notice in the visual:</strong> {topic.visualSpotGuide}
                  </p>
                </div>
                <div className="pub-visual-frame">
                  <CourseVisualLab visualLabId={topic.visualLabId} />
                </div>
              </section>

              <hr className="pub-divider" />

              {/* 5. Structured Scientific Explanation */}
              <section className="pub-prose pub-chapter-section">
                <h2 className="pub-h2">How the science works</h2>
                <div className="pub-rule-quote mono">{topic.coreRuleOrTakeaway}</div>
                {topic.structuredExplanation.map((para, i) => (
                  <p key={i} className="pub-p">{para}</p>
                ))}
              </section>

              <hr className="pub-divider" />

              {/* 6. Worked Example / Real-World Application */}
              <section className="pub-prose pub-chapter-section">
                <div className="pub-figure-eyebrow">Worked Example &amp; Application</div>
                <h2 className="pub-h2" style={{ marginTop: 4 }}>{topic.workedExample.title}</h2>
                <p className="subtle" style={{ margin: '0 0 16px', fontSize: 14.5 }}>{topic.workedExample.context}</p>
                <div className="pub-worked-flow">
                  {topic.workedExample.steps.map((st, i) => (
                    <div key={i} className="pub-worked-step">
                      <p className="pub-p" style={{ margin: 0, fontSize: 15.2 }}>{st}</p>
                    </div>
                  ))}
                </div>
                <div className="pub-verdict ok" style={{ marginTop: 16 }}>
                  <CheckCircle2 size={16} />
                  <span><strong>Takeaway:</strong> {topic.workedExample.takeaway}</span>
                </div>

                {/* Disclosures: Deep Notes & Course Sources */}
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <button type="button" className="pub-disclosure-btn" onClick={() => setShowDeep((v) => !v)}>
                    {showDeep ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    Go deeper: additional context &amp; notes
                  </button>
                  {showDeep && (
                    <div className="pub-disclosure-body">
                      <ul className="pub-list">
                        {topic.deepNotes.map((n, i) => <li key={i}>{n}</li>)}
                      </ul>
                    </div>
                  )}

                  <button type="button" className="pub-disclosure-btn" onClick={() => setShowSources((v) => !v)}>
                    {showSources ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    Original course sources ({topic.citations.length} verified references)
                  </button>
                  {showSources && (
                    <div className="pub-disclosure-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {topic.citations.map((c) => (
                        <button key={`${c.sourceId}-${c.pdfPage}-${c.printedLabel}`} type="button" className="citation-btn" onClick={() => openCitation(c)}>
                          <BookOpen size={12} />
                          {c.printedLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <hr className="pub-divider" />

              {/* 7. Common Misconceptions */}
              <section className="pub-prose pub-chapter-section">
                <h2 className="pub-h2">Common misconceptions to avoid</h2>
                <div className="pub-traps-list">
                  {topic.misconceptions.map((m, i) => (
                    <div key={i} className="pub-trap-note">
                      <strong style={{ display: 'block', fontSize: 14.8, marginBottom: 4 }}>Myth: {m.myth}</strong>
                      <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        <strong style={{ color: 'var(--ok)' }}>Reality:</strong> {m.reality}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <hr className="pub-divider" />

              {/* 8 & 9. Guided Knowledge Check + Independent Practice */}
              <section className="pub-prose pub-chapter-section" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="pub-check-panel">
                  <div className="pub-figure-eyebrow">Step 1 · Guided Knowledge Check</div>
                  <p style={{ fontSize: 16, fontWeight: 550, margin: '6px 0 14px' }}>{topic.guidedCheck.prompt}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    {topic.guidedCheck.options.map((opt, i) => {
                      let cls = 'pub-choice-btn';
                      if (guidedChecked && i === topic.guidedCheck.correctIndex) cls += ' correct';
                      else if (guidedChecked && guidedChoice === i) cls += ' wrong';
                      else if (guidedChoice === i) cls += ' chosen';
                      return (
                        <button
                          key={i}
                          type="button"
                          className={cls}
                          onClick={() => { setGuidedChoice(i); setGuidedChecked(false); }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" className="btn-primary" disabled={guidedChoice === null} onClick={handleCheckGuided}>
                    Check understanding
                  </button>
                  {guidedChecked && (
                    <div className={`pub-verdict ${guidedChoice === topic.guidedCheck.correctIndex ? 'ok' : 'err'}`} style={{ marginTop: 14 }}>
                      {guidedChoice === topic.guidedCheck.correctIndex ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      <div>
                        <strong>{guidedChoice === topic.guidedCheck.correctIndex ? 'Correct!' : 'Review this:'}</strong>{' '}
                        {topic.guidedCheck.explanation}{' '}
                        <button type="button" className="pub-text-link" style={{ display: 'inline', marginLeft: 4 }} onClick={() => openCitation(topic.guidedCheck.citation)}>
                          {topic.guidedCheck.citation.printedLabel} ↗
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Independent Free-Response / Calculation Practice */}
                <div className="pub-check-panel" style={{ borderColor: 'var(--accent-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <span className="pub-figure-eyebrow" style={{ margin: 0 }}>Step 2 · Independent Practice (Counts Toward 3/3 Mastery)</span>
                    <span className="mono subtle" style={{ fontSize: 12 }}>
                      Independent streak: {conceptProg?.independentStreak ?? 0}/3
                    </span>
                  </div>
                  <p style={{ fontSize: 15.5, fontWeight: 550, margin: '0 0 12px' }}>{topic.independentPractice.prompt}</p>

                  {topic.independentPractice.type === 'calculation' ? (
                    <input
                      type="text"
                      className="input-field mono"
                      style={{ maxWidth: 260, marginBottom: 12 }}
                      placeholder={topic.independentPractice.placeholder}
                      value={indepInput}
                      onChange={(e) => { setIndepInput(e.target.value); setIndepResult(null); }}
                    />
                  ) : (
                    <textarea
                      className="input-field"
                      rows={3}
                      style={{ marginBottom: 12, resize: 'vertical' }}
                      placeholder={topic.independentPractice.placeholder}
                      value={indepInput}
                      onChange={(e) => { setIndepInput(e.target.value); setIndepResult(null); }}
                    />
                  )}

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button type="button" className="btn-primary" disabled={!indepInput.trim()} onClick={handleCheckIndependent}>
                      Evaluate response
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setIndepHint((h) => !h)}>
                      <Lightbulb size={14} />
                      {indepHint ? 'Hide hint' : 'Need a hint? (marks as assisted)'}
                    </button>
                    <button type="button" className="btn-ghost" onClick={onOpenExam}>
                      Open Practice Exam →
                    </button>
                  </div>

                  {indepHint && (
                    <p className="subtle" style={{ margin: '10px 0 0', fontSize: 13.5 }}>
                      <strong>Hint:</strong> {topic.independentPractice.hint}
                    </p>
                  )}

                  {indepResult && (
                    <div className={`pub-verdict ${indepResult.correct ? 'ok' : 'err'}`} style={{ marginTop: 12 }}>
                      {indepResult.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      <div>
                        <strong>
                          {indepResult.correct
                            ? indepHint
                              ? 'Correct (Assisted — retry without hints for independent mastery credit)'
                              : 'Independent Correct! (+1 toward mastery)'
                            : 'Needs refinement'}
                        </strong>
                        <div style={{ marginTop: 4, fontSize: 13.8 }}>{indepResult.feedback}</div>
                        <div className="subtle" style={{ marginTop: 4, fontSize: 12 }}>
                          Grading basis: {topic.independentPractice.type === 'calculation' ? 'Verified Course Key' : 'Source-Grounded Rubric (AI-Judged)'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* Chapter Continuity Footer */}
          <footer className="pub-prose pub-chapter-footer">
            <button type="button" className="pub-nav-chapter" onClick={() => onSelectTopic(prevTopic.id)}>
              <span className="pub-nav-dir"><ArrowLeft size={13} /> Previous chapter</span>
              <span className="pub-nav-name">{prevTopic.title}</span>
            </button>
            <button type="button" className="pub-nav-chapter right" onClick={() => onSelectTopic(nextTopic.id)}>
              <span className="pub-nav-dir">Next chapter <ArrowRight size={13} /></span>
              <span className="pub-nav-name">{nextTopic.title}</span>
            </button>
          </footer>
        </article>

        {/* Pinned PDF Drawer */}
        {pdfPinned && pdfOpen && (
          <aside className="learn-pane learn-pdf-pane learn-pdf-resizable" aria-label="Pinned source PDF">
            <PdfSourceViewer
              sources={meta.sources}
              sourceId={viewerDocId}
              pdfPage={viewerPage}
              rotation={viewerRot}
              highlightLabel={viewerLabel}
              onChangeSource={(sid, pg) => { setViewerDocId(sid); setViewerPage(pg ?? 1); }}
              onChangePage={setViewerPage}
              onRotate={() => setViewerRot((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
              headerActions={
                <>
                  <button type="button" className="btn-ghost" onClick={() => setPdfPinned(false)} title="Unpin"><PinOff size={15} /></button>
                  <button type="button" className="btn-ghost" onClick={() => setPdfOpen(false)} title="Close"><X size={15} /></button>
                </>
              }
            />
          </aside>
        )}
      </div>

      {/* Overlay PDF Drawer */}
      {!pdfPinned && pdfOpen && (
        <div className={`pdf-overlay-drawer ${focusMode ? 'focus-top' : ''}`} style={{ width: 470 }} role="dialog" aria-label="Original PDF drawer">
          <PdfSourceViewer
            sources={meta.sources}
            sourceId={viewerDocId}
            pdfPage={viewerPage}
            rotation={viewerRot}
            highlightLabel={viewerLabel}
            onChangeSource={(sid, pg) => { setViewerDocId(sid); setViewerPage(pg ?? 1); }}
            onChangePage={setViewerPage}
            onRotate={() => setViewerRot((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
            headerActions={
              <>
                <button type="button" className="btn-ghost" onClick={() => setPdfPinned(true)} title="Pin side-by-side"><Pin size={15} /></button>
                <button type="button" className="btn-ghost" onClick={() => setPdfOpen(false)} title="Close"><X size={15} /></button>
              </>
            }
          />
        </div>
      )}
    </div>
  );
};

// =========================================================
// 2. DIAGNOSTIC + STUDY MODE / TIMED EXAM + STUDENT QUESTIONS BANK
// =========================================================
interface CourseExamViewProps {
  meta: ActiveWorkspaceMeta;
  progress: WorkspaceProgressState;
  initialSubTab?: 'exam' | 'diagnostic' | 'student-qs';
  onCompleteDiagnostic: (results: { topicId: string; correct: boolean; confidence: 'know' | 'recognize' | 'new' }[]) => void;
  onSaveAttempt: (attempt: WorkspaceExamAttempt) => void;
  onRecordConcept: (topicId: string, outcome: { correct: boolean; assisted?: boolean; mistakeNote?: string }) => void;
  onOpenTopic: (topicId: string) => void;
}

/* Each practice exam is a fresh draw from the course bank: questions you missed or haven't seen come
   first, every topic is represented, and multiple-choice answers are shuffled (an "All/None of these"
   option stays last). The real exam is curved and built to throw you off, so no two attempts match. */
const EXAM_SET_SIZE = 30;
const LAST_OPTION = /^(all|none|both) of (these|the above)/i;
function shuffled<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function shuffleOptions(q: CourseExamQuestion): CourseExamQuestion {
  if (!q.options || q.correctOptionIndex === undefined || q.options.length < 3) return q;
  const tagged = q.options.map((text, i) => ({ text, ok: i === q.correctOptionIndex }));
  const fixed = tagged.filter((o) => LAST_OPTION.test(o.text));
  const free = shuffled(tagged.filter((o) => !LAST_OPTION.test(o.text)));
  const all = [...free, ...fixed];
  return { ...q, options: all.map((o) => o.text), correctOptionIndex: all.findIndex((o) => o.ok) };
}
export function drawExamSet(bank: CourseExamQuestion[], history: WorkspaceExamAttempt[], size = EXAM_SET_SIZE): CourseExamQuestion[] {
  if (bank.length <= size) return shuffled(bank).map(shuffleOptions);
  const lastResult: Record<string, boolean> = {};
  [...history].reverse().forEach((att) => {
    Object.entries(att.questionOutcomes).forEach(([id, o]) => (lastResult[id] = o.correct));
  });
  // priority: missed last time (0), never seen (1), got right (2); random within a group
  const rank = (q: CourseExamQuestion) => (lastResult[q.id] === false ? 0 : lastResult[q.id] === undefined ? 1 : 2);
  const ordered = shuffled(bank).sort((a, b) => rank(a) - rank(b));
  const picked: CourseExamQuestion[] = [];
  const topics = new Set<string>();
  // first one question per topic so every topic shows up, then fill by priority
  for (const q of ordered) if (!topics.has(q.topicId) && picked.length < size) { topics.add(q.topicId); picked.push(q); }
  for (const q of ordered) if (picked.length < size && !picked.includes(q)) picked.push(q);
  return shuffled(picked).map(shuffleOptions);
}

export const CourseExamView: React.FC<CourseExamViewProps> = ({
  meta,
  progress,
  initialSubTab = 'exam',
  onCompleteDiagnostic,
  onSaveAttempt,
  onRecordConcept,
  onOpenTopic,
}) => {
  const [subTab, setSubTab] = useState<'exam' | 'diagnostic' | 'student-qs'>(initialSubTab);
  const [mode, setMode] = useState<'study' | 'timed'>('study');
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedStudy, setCheckedStudy] = useState<Record<string, ReturnType<typeof gradeCourseExamQuestion>>>({});
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [showVisualFor, setShowVisualFor] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(50 * 60);
  const [examQs, setExamQs] = useState<CourseExamQuestion[]>(meta.examQuestions);

  // Diagnostic state
  const [diagAnswers, setDiagAnswers] = useState<Record<string, number>>({});
  const [diagConf, setDiagConf] = useState<Record<string, 'know' | 'recognize' | 'new'>>({});
  const [diagDone, setDiagDone] = useState(false);

  // Student Questions filter (GEOG 178)
  const [sqFilter, setSqFilter] = useState<'all' | 10 | 14 | 16 | 'flagged'>('all');
  const [sqReveal, setSqReveal] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab, meta.id]);

  useEffect(() => {
    if (!running || submitted || mode !== 'timed') return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, submitted, mode]);

  const startSession = (chosenMode: 'study' | 'timed') => {
    setExamQs(drawExamSet(meta.examQuestions, progress.examHistory));
    setMode(chosenMode);
    setRunning(true);
    setSubmitted(false);
    setAnswers({});
    setCheckedStudy({});
    setHintLevels({});
    setShowVisualFor({});
    setSecondsLeft(50 * 60);
  };

  const handleCheckOneStudy = (q: CourseExamQuestion) => {
    const res = gradeCourseExamQuestion(q, answers[q.id] ?? '');
    setCheckedStudy((prev) => ({ ...prev, [q.id]: res }));
    const assisted = (hintLevels[q.id] ?? 0) > 0 || Boolean(checkedStudy[q.id]);
    onRecordConcept(q.topicId, {
      correct: res.correct,
      assisted,
      mistakeNote: res.correct ? undefined : res.feedback.slice(0, 140),
    });
  };

  const handleFinishAll = () => {
    let earned = 0;
    let possible = 0;
    const outcomes: WorkspaceExamAttempt['questionOutcomes'] = {};
    const gradedMap: Record<string, ReturnType<typeof gradeCourseExamQuestion>> = {};

    for (const q of examQs) {
      const res = gradeCourseExamQuestion(q, answers[q.id] ?? '');
      gradedMap[q.id] = res;
      earned += res.earned;
      possible += q.points;
      outcomes[q.id] = {
        correct: res.correct,
        assisted: mode === 'study' && (hintLevels[q.id] ?? 0) > 0,
        studentAnswer: answers[q.id] ?? '',
        feedback: res.feedback,
        topicId: q.topicId,
      };
    }

    setCheckedStudy(gradedMap);
    setSubmitted(true);
    onSaveAttempt({
      id: `ws-exam-${meta.id}-${Date.now()}`,
      workspaceId: meta.id,
      mode,
      startedAt: Date.now(),
      submittedAt: Date.now(),
      earned: Math.round(earned * 10) / 10,
      possible,
      questionOutcomes: outcomes,
    });
  };

  const handleSubmitDiagnostic = () => {
    const results = meta.topics.map((t) => ({
      topicId: t.id,
      correct: diagAnswers[t.id] === t.guidedCheck.correctIndex,
      confidence: diagConf[t.id] ?? 'recognize',
    }));
    onCompleteDiagnostic(results);
    setDiagDone(true);
  };

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <p className="course-kicker">{meta.courseCode} · {meta.examTitle}</p>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Assess, Practice &amp; Diagnose</h1>
        </div>
        <div className="depth-control">
          <button type="button" className={`depth-btn ${subTab === 'exam' ? 'active' : ''}`} onClick={() => setSubTab('exam')}>
            Practice Exam
          </button>
          <button type="button" className={`depth-btn ${subTab === 'diagnostic' ? 'active' : ''}`} onClick={() => setSubTab('diagnostic')}>
            Diagnostic ({meta.topics.length} Qs)
          </button>
          {meta.id === 'geog178-exam2' && (
            <button type="button" className={`depth-btn ${subTab === 'student-qs' ? 'active' : ''}`} onClick={() => setSubTab('student-qs')}>
              Student Qs (#19–27)
            </button>
          )}
        </div>
      </div>

      {/* SUBTAB A: DIAGNOSTIC ASSESSMENT */}
      {subTab === 'diagnostic' && (
        <section className="card">
          <p className="eyebrow" style={{ color: 'var(--accent-ink)' }}>Adaptive Diagnostic · Skip What You Already Know</p>
          <h2 className="section-title" style={{ marginBottom: 6 }}>
            {meta.courseCode} Baseline Diagnostic ({meta.topics.length} Core Concepts)
          </h2>
          <p className="muted" style={{ margin: '0 0 20px', fontSize: 14 }}>
            Answer one quick question per topic and mark your confidence. StudyForge uses this to classify every concept into <em>Understood</em>, <em>Recognized Only</em>, or <em>Not Yet Learned</em> and rebuild your 90-minute daily plan.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {meta.topics.map((t, idx) => (
              <div key={t.id} className="card-subtle" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <strong style={{ fontSize: 14.5 }}>{idx + 1}. {t.shortTitle}</strong>
                  <span className="subtle mono" style={{ fontSize: 11.5 }}>{t.chapterLabel}</span>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 14 }}>{t.guidedCheck.prompt}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                  {t.guidedCheck.options.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      className={`pub-choice-btn ${
                        diagDone && oi === t.guidedCheck.correctIndex
                          ? 'correct'
                          : diagDone && diagAnswers[t.id] === oi
                            ? 'wrong'
                            : diagAnswers[t.id] === oi
                              ? 'chosen'
                              : ''
                      }`}
                      style={{ padding: '8px 12px', fontSize: 13.5 }}
                      onClick={() => !diagDone && setDiagAnswers((p) => ({ ...p, [t.id]: oi }))}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
                  <span className="subtle">Confidence:</span>
                  {(
                    [
                      ['know', 'I can explain this'],
                      ['recognize', 'Recognize only'],
                      ['new', 'Never learned'],
                    ] as const
                  ).map(([cid, clbl]) => (
                    <button
                      key={cid}
                      type="button"
                      className={`visual-pill ${(diagConf[t.id] ?? 'recognize') === cid ? 'active' : ''}`}
                      onClick={() => !diagDone && setDiagConf((p) => ({ ...p, [t.id]: cid }))}
                    >
                      {clbl}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {!diagDone ? (
              <button type="button" className="btn-primary" onClick={handleSubmitDiagnostic}>
                Score diagnostic &amp; update 90-min plan
              </button>
            ) : (
              <div className="notice ok" style={{ flex: 1 }}>
                <CheckCircle2 size={16} />
                <span>
                  Diagnostic saved! Your <strong>Course home</strong> 90-minute daily plan and Missed Bucket are now tailored to your exact gaps.
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SUBTAB B: PROCESSED GEOG 178 STUDENT QUESTIONS (#19–#27) */}
      {subTab === 'student-qs' && meta.id === 'geog178-exam2' && (
        <section>
          <div className="notice warn" style={{ marginBottom: 16 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13.5 }}>
              <strong>Study resource, not an official key:</strong> Preserves original student wording from Assignments #19–#27, groups duplicates (higher counts show class emphasis, not exam guarantees), verifies answers independently against Ch. 10/14/16 &amp; Dr. Jol’s lectures, and flags incomplete prompts without fabricating original options.
            </span>
          </div>

          <div className="review-filter-bar">
            {(
              [
                ['all', `All Groups (${GEOG178_STUDENT_QUESTIONS.length})`],
                [10, 'Ch. 10 · Assign #19–21'],
                [14, 'Ch. 14 · Assign #22–24'],
                [16, 'Ch. 16 · Assign #25–27'],
                ['flagged', 'Incomplete / Flagged'],
              ] as const
            ).map(([fid, flbl]) => (
              <button
                key={String(fid)}
                type="button"
                className={`visual-pill ${sqFilter === fid ? 'active' : ''}`}
                onClick={() => setSqFilter(fid)}
              >
                {flbl}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {GEOG178_STUDENT_QUESTIONS.filter((sq) =>
              sqFilter === 'all'
                ? true
                : sqFilter === 'flagged'
                  ? sq.status === 'ambiguous-or-incomplete'
                  : sq.chapter === sqFilter,
            ).map((sq) => {
              const revealed = Boolean(sqReveal[sq.id]);
              return (
                <article key={sq.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="label-tag accent">Ch. {sq.chapter} · Assign #{sq.assignmentNumber}</span>
                      <span className="label-tag mono">Repeated {sq.duplicateCount}×</span>
                      {sq.status === 'ambiguous-or-incomplete' && (
                        <span className="label-tag warn">Incomplete / Ambiguous Original</span>
                      )}
                    </div>
                    <button type="button" className="btn-ghost" style={{ fontSize: 12.5 }} onClick={() => onOpenTopic(sq.topicId)}>
                      Open lesson →
                    </button>
                  </div>

                  <strong style={{ fontSize: 16, display: 'block', marginBottom: 6 }}>{sq.conceptGroup}</strong>
                  <p className="subtle" style={{ margin: '0 0 10px', fontSize: 13.5, fontStyle: 'italic' }}>
                    Original wording: “{sq.originalWording}”
                  </p>

                  {sq.flagNote && (
                    <div className="notice warn" style={{ marginBottom: 10, padding: '8px 12px', fontSize: 12.8 }}>
                      <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{sq.flagNote}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: 13 }}
                    onClick={() => setSqReveal((p) => ({ ...p, [sq.id]: !p[sq.id] }))}
                  >
                    {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
                    {revealed ? 'Hide verified answer' : 'Reveal verified answer & citation'}
                  </button>

                  {revealed && (
                    <div className="card-subtle" style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 14, marginBottom: 6 }}>
                        <strong style={{ color: 'var(--ok)' }}>Verified Answer:</strong> {sq.verifiedAnswer}
                      </div>
                      <p className="muted" style={{ margin: '0 0 6px', fontSize: 13.2 }}>{sq.explanation}</p>
                      <span className="mono subtle" style={{ fontSize: 11.8 }}>Source: {sq.citation.printedLabel}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SUBTAB C: PRACTICE EXAM (STUDY MODE DEFAULT + TIMED EXAM MODE) */}
      {subTab === 'exam' && (
        <>
          {!running ? (
            <section className="card">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="label-tag accent">{meta.courseCode} · {Math.min(EXAM_SET_SIZE, meta.examQuestions.length)} questions per attempt · bank of {meta.examQuestions.length}</span>
                <span className="label-tag">MC · Visual Slide ID · Matching · Calculations · Written Rubric</span>
              </div>
              <h2 className="section-title" style={{ marginBottom: 8 }}>{meta.examTitle} Simulation</h2>
              <p className="muted" style={{ margin: '0 0 18px', maxWidth: '66ch', fontSize: 14.5 }}>
                Every attempt draws a <strong>new mix</strong> from the bank, starting with questions you missed or haven’t seen, with the answer choices reshuffled. Choose <strong>Study Mode (default)</strong> for instant checking, progressive hints, live visual labs, and rubric feedback per question—or <strong>Timed Exam Mode</strong> to lock all assistance until submission.
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <button type="button" className="btn-primary" onClick={() => startSession('study')}>
                  <Sparkles size={15} />
                  Start Study Mode (Default)
                </button>
                <button type="button" className="btn-secondary" onClick={() => startSession('timed')}>
                  <Clock size={15} />
                  Start Timed Exam Mode (50 min)
                </button>
              </div>

              {progress.examHistory.length > 0 && (
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                  <p className="eyebrow" style={{ marginBottom: 8 }}>Recent {meta.courseCode} attempts</p>
                  {progress.examHistory.slice(0, 3).map((att) => (
                    <div key={att.id} className="mc-plan-row" style={{ marginBottom: 6 }}>
                      <span style={{ fontSize: 13.5 }}>
                        <strong>{att.mode === 'study' ? 'Study Mode' : 'Timed Exam'}</strong> ·{' '}
                        <span className="mono">{att.earned} / {att.possible} pts ({Math.round((att.earned / att.possible) * 100)}%)</span>
                      </span>
                      <span className="subtle mono" style={{ fontSize: 12 }}>
                        {new Date(att.startedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Sticky runner bar */}
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`label-tag ${mode === 'study' ? 'ok' : 'accent'}`}>
                    {mode === 'study' ? 'Study Mode · Instant Help' : 'Timed Exam · Strict'}
                  </span>
                  {submitted && (
                    <span className="label-tag ok mono">
                      Score: {Object.values(checkedStudy).reduce((s, r) => s + r.earned, 0).toFixed(1)} / {examQs.reduce((s, q) => s + q.points, 0)} pts
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {mode === 'timed' && !submitted && (
                    <span className="label-tag mono" data-testid="ws-exam-timer">
                      <Clock size={13} /> {fmtTime(secondsLeft)}
                    </span>
                  )}
                  <button type="button" className="btn-ghost" onClick={() => setRunning(false)}>Exit</button>
                  {!submitted && (
                    <button type="button" className="btn-primary" onClick={handleFinishAll}>
                      {mode === 'study' ? 'Finish & log summary' : 'Submit exam'}
                    </button>
                  )}
                </div>
              </div>

              {examQs.map((q, qi) => {
                const res = checkedStudy[q.id];
                const hLevel = hintLevels[q.id] ?? 0;
                const canSeeFeedback = submitted || (mode === 'study' && Boolean(res));
                const matchObj: Record<string, string> = (() => {
                  try { return JSON.parse(answers[q.id] || '{}'); } catch { return {}; }
                })();

                return (
                  <section key={q.id} className="card" data-testid={`ws-q-${q.id}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 15 }}>Q{qi + 1}.</strong>
                        <span className="label-tag accent">{q.format.toUpperCase()}</span>
                        <span className="mono subtle" style={{ fontSize: 12 }}>{q.points} pts</span>
                      </div>
                      <span className="subtle" style={{ fontSize: 12 }}>{q.answerBasis}</span>
                    </div>

                    <p style={{ fontSize: 15.5, fontWeight: 500, margin: '0 0 14px', lineHeight: 1.55 }}>{q.prompt}</p>

                    {/* Cropped Original Slide Evidence for Visual ID Questions */}
                    {q.slideEvidence && (
                      <div style={{ marginBottom: 14, maxWidth: 520 }}>
                        <img
                          src={q.slideEvidence.imageUrl}
                          alt={q.slideEvidence.title}
                          style={{ width: '100%', borderRadius: 10, border: '1px solid var(--border-strong)' }}
                        />
                        <div className="subtle mono" style={{ fontSize: 11.5, marginTop: 4 }}>
                          Original Slide: {q.slideEvidence.title}
                        </div>
                      </div>
                    )}

                    {/* Input Control by Format */}
                    {(q.format === 'mc' || q.format === 'visual-id') && q.options && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
                        {q.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            className={`pub-choice-btn ${
                              canSeeFeedback && oi === q.correctOptionIndex
                                ? 'correct'
                                : canSeeFeedback && answers[q.id] === String(oi)
                                  ? 'wrong'
                                  : answers[q.id] === String(oi)
                                    ? 'chosen'
                                    : ''
                            }`}
                            onClick={() => !submitted && setAnswers((p) => ({ ...p, [q.id]: String(oi) }))}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {q.format === 'calculation' && (
                      <input
                        type="text"
                        className="input-field mono"
                        style={{ maxWidth: 260, marginBottom: 14 }}
                        disabled={submitted}
                        placeholder={`Enter number (${q.numericTarget?.unitLabel ?? ''})`}
                        value={answers[q.id] ?? ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                      />
                    )}

                    {q.format === 'matching' && q.matchingPairs && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                        {q.matchingPairs.map((pair, pi) => (
                          <div key={pi} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.2fr)', gap: 10, alignItems: 'center' }}>
                            <span style={{ fontSize: 13.8, fontWeight: 500 }}>{pair.left}</span>
                            <select
                              className="input-field"
                              disabled={submitted}
                              value={matchObj[String(pi)] ?? ''}
                              onChange={(e) => {
                                const next = { ...matchObj, [String(pi)]: e.target.value };
                                setAnswers((p) => ({ ...p, [q.id]: JSON.stringify(next) }));
                              }}
                            >
                              <option value="">Select matching answer…</option>
                              {q.matchingPairs!.map((optP, oi) => (
                                <option key={oi} value={optP.right}>{optP.right}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}

                    {(q.format === 'short-answer' || q.format === 'written') && (
                      <textarea
                        className="input-field"
                        rows={q.format === 'written' ? 4 : 3}
                        style={{ marginBottom: 14, resize: 'vertical' }}
                        disabled={submitted}
                        placeholder="Write your clear scientific explanation..."
                        value={answers[q.id] ?? ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                      />
                    )}

                    {/* Study Mode Instant Controls (LOCKED in Timed Mode until submit!) */}
                    {mode === 'study' && !submitted && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button type="button" className="btn-primary" style={{ padding: '7px 13px', fontSize: 13 }} onClick={() => handleCheckOneStudy(q)}>
                          Check question
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '7px 12px', fontSize: 13 }}
                          disabled={hLevel >= 2}
                          onClick={() => setHintLevels((p) => ({ ...p, [q.id]: Math.min(2, (p[q.id] ?? 0) + 1) }))}
                        >
                          <Lightbulb size={13} />
                          {hLevel === 0 ? 'Hint (1/2)' : hLevel === 1 ? 'Stronger hint (2/2)' : 'Hints shown'}
                        </button>
                      </div>
                    )}

                    {mode === 'study' && hLevel >= 1 && (
                      <div className="visual-note" style={{ marginTop: 10 }}>
                        <strong>Hint 1:</strong> {q.hint1}
                      </div>
                    )}
                    {mode === 'study' && hLevel >= 2 && (
                      <div className="visual-note" style={{ marginTop: 6 }}>
                        <strong>Hint 2:</strong> {q.hint2}
                      </div>
                    )}

                    {/* Feedback + Visual + Walkthrough */}
                    {canSeeFeedback && res && (
                      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div className={`notice ${res.correct ? 'ok' : res.partial ? 'warn' : 'err'}`}>
                          {res.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          <div>
                            <strong>{res.correct ? 'Correct' : res.partial ? 'Partial Credit' : 'Incorrect'} ({res.earned}/{q.points} pts)</strong>
                            <div style={{ marginTop: 3, fontSize: 13.5 }}>{res.feedback}</div>
                            <div className="subtle" style={{ marginTop: 3, fontSize: 12 }}>
                              Basis: <strong>{res.basis}</strong> · Source: {q.citation.printedLabel}
                            </div>
                          </div>
                        </div>

                        <div className="card-subtle">
                          <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Step-by-step reasoning:</strong>
                          <ol style={{ margin: '0 0 8px', paddingLeft: 18, fontSize: 13.2, color: 'var(--text-secondary)' }}>
                            {q.walkthroughSteps.map((st, si) => <li key={si}>{st}</li>)}
                          </ol>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '5px 10px', fontSize: 12.5 }}
                              onClick={() => setShowVisualFor((p) => ({ ...p, [q.id]: !p[q.id] }))}
                            >
                              <Eye size={13} />
                              {showVisualFor[q.id] ? 'Hide visual lab' : 'Show me visually'}
                            </button>
                            <button type="button" className="btn-ghost" style={{ fontSize: 12.5 }} onClick={() => onOpenTopic(q.topicId)}>
                              Open full lesson →
                            </button>
                          </div>
                          {showVisualFor[q.id] && (
                            <div style={{ marginTop: 12 }}>
                              <CourseVisualLab
                                visualLabId={meta.topics.find((t) => t.id === q.topicId)?.visualLabId ?? ''}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// =========================================================
// 3. FULL EXAM REVIEW SHEET + ADAPTIVE 8.5×11" GEOG 178 NOTE SHEET
// =========================================================
export const CourseFullReviewView: React.FC<{
  meta: ActiveWorkspaceMeta;
  progress: WorkspaceProgressState;
  onOpenTopic: (topicId: string) => void;
  onTogglePin: (topicId: string) => void;
}> = ({ meta, progress, onOpenTopic, onTogglePin }) => {
  const [viewMode, setViewMode] = useState<'review' | 'notesheet'>('review');
  const [quizMode, setQuizMode] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!meta.supportsNoteSheet && viewMode === 'notesheet') {
      setViewMode('review');
    }
    setQuizMode(false);
    setRevealed({});
  }, [meta.id, meta.supportsNoteSheet]);

  // Auto-prioritize struggled topics onto the 8.5x11 note sheet!
  const rankedForNoteSheet = [...meta.topics].sort((a, b) => {
    const pa = progress.concepts[a.id];
    const pb = progress.concepts[b.id];
    const pinA = progress.noteSheetPinnedTopicIds.includes(a.id) ? 1 : 0;
    const pinB = progress.noteSheetPinnedTopicIds.includes(b.id) ? 1 : 0;
    return (pb?.misses ?? 0) - (pa?.misses ?? 0) || pinB - pinA;
  });

  return (
    <div className="page-container review-sheet-page">
      <header className="review-sheet-header">
        <div>
          <p className="course-kicker">{meta.courseCode} · {meta.examTitle}</p>
          <h1 className="page-title" style={{ marginBottom: 6 }}>
            {viewMode === 'notesheet' ? 'Adaptive 8.5 × 11" Exam Note-Sheet Draft' : 'Complete Exam Review Sheet'}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: 14, maxWidth: '66ch' }}>
            {viewMode === 'notesheet'
              ? 'Automatically prioritizes concepts you missed or pinned—formatted in a compact two-column 8.5 × 11" print layout.'
              : 'Every core rule, formula, interactive visual, misconception, and source citation in one fast-scan sheet.'}
          </p>
        </div>

        <div className="review-sheet-controls no-print">
          {meta.supportsNoteSheet && (
            <div className="depth-control">
              <button type="button" className={`depth-btn ${viewMode === 'review' ? 'active' : ''}`} onClick={() => setViewMode('review')}>
                Full Review
              </button>
              <button type="button" className={`depth-btn ${viewMode === 'notesheet' ? 'active' : ''}`} onClick={() => setViewMode('notesheet')}>
                8.5×11" Note Sheet
              </button>
            </div>
          )}
          {viewMode === 'review' && (
            <button
              type="button"
              className={quizMode ? 'btn-primary' : 'btn-secondary'}
              onClick={() => { setQuizMode((q) => !q); setRevealed({}); }}
            >
              {quizMode ? <Eye size={14} /> : <EyeOff size={14} />}
              {quizMode ? 'Quiz mode: ON' : 'Quiz mode'}
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            <Printer size={14} />
            Print / PDF
          </button>
        </div>
      </header>

      {viewMode === 'notesheet' ? (
        <div>
          <div className="notice warn" style={{ marginBottom: 16 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13.5 }}>
              <strong>Makeup Exam Rule Pending Confirmation:</strong> Notes_Exam2_S2026.doc allowed one (1) 8.5 × 11" note sheet for the original May 13 exam, but the syllabus notes makeup exam rules may differ. Confirm with Dr. Jol before bringing this sheet into your makeup exam!
            </span>
          </div>

          <div className="note-sheet-85x11">
            <div className="note-sheet-header">
              <strong>GEOG 178 · Exam 2 Adaptive Note-Sheet Draft (Spring 2026 · Ch. 10, 14, 16, 19)</strong>
              <span className="mono" style={{ fontSize: 10.5 }}>Confirm permitted use with Dr. Jol · 8.5×11" Print Layout</span>
            </div>
            <div className="note-sheet-cols">
              {rankedForNoteSheet.map((t) => {
                const misses = progress.concepts[t.id]?.misses ?? 0;
                const pinned = progress.noteSheetPinnedTopicIds.includes(t.id);
                return (
                  <div key={t.id} className="note-sheet-block">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <strong style={{ fontSize: 12 }}>
                        {t.shortTitle} {misses > 0 ? `(★ ${misses} miss${misses === 1 ? '' : 'es'})` : ''}
                      </strong>
                      <button
                        type="button"
                        className="btn-ghost no-print"
                        style={{ padding: '2px 6px', fontSize: 11 }}
                        onClick={() => onTogglePin(t.id)}
                      >
                        {pinned ? 'Pinned ★' : 'Pin'}
                      </button>
                    </div>
                    <div className="mono" style={{ fontSize: 10.8, marginBottom: 4, color: 'var(--accent-ink)' }}>
                      {t.coreRuleOrTakeaway}
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 14, fontSize: 11, lineHeight: 1.38 }}>
                      {t.quickBullets.slice(0, 3).map((b, bi) => <li key={bi}>{b}</li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {meta.missingNotices.length > 0 && (
            <div className="notice warn">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 13.5 }}>
                <strong>Coverage Transparency:</strong>{' '}
                {meta.missingNotices.map((n) => n.title).join(' · ')}
              </div>
            </div>
          )}

          {meta.topics.map((t, idx) => {
            const masked = quizMode && !revealed[t.id];
            return (
              <article key={t.id} className="card review-topic-card">
                <div className="review-topic-head">
                  <div>
                    <span className="label-tag accent" style={{ marginBottom: 6 }}>{t.chapterLabel}</span>
                    <h2 style={{ margin: '4px 0 0', fontSize: 18.5 }}>{idx + 1}. {t.title}</h2>
                  </div>
                  <button type="button" className="btn-secondary no-print" style={{ padding: '6px 11px', fontSize: 12.5 }} onClick={() => onOpenTopic(t.id)}>
                    Full lesson →
                  </button>
                </div>

                <div className="formula-block mono" style={{ marginBottom: 14 }}>
                  {quizMode ? (
                    <button
                      type="button"
                      className={`review-reveal review-reveal-btn ${masked ? 'masked' : 'revealed'}`}
                      onClick={() => setRevealed((p) => ({ ...p, [t.id]: !p[t.id] }))}
                    >
                      {t.coreRuleOrTakeaway}
                    </button>
                  ) : (
                    t.coreRuleOrTakeaway
                  )}
                </div>

                <div className="review-two-col">
                  <div className="card-subtle">
                    <p className="eyebrow" style={{ marginBottom: 8 }}>Key exam takeaways</p>
                    <ul className="review-bullet-list">
                      {t.quickBullets.map((b, bi) => <li key={bi}>{b}</li>)}
                    </ul>
                  </div>
                  <div className="card-subtle">
                    <p className="eyebrow" style={{ marginBottom: 8, color: 'var(--warn)' }}>Misconceptions to watch</p>
                    {t.misconceptions.map((m, mi) => (
                      <div key={mi} style={{ fontSize: 13, marginBottom: 8 }}>
                        <strong>Myth:</strong> {m.myth}<br />
                        <span className="muted"><strong style={{ color: 'var(--ok)' }}>Reality:</strong> {m.reality}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

// =========================================================
// 4. ISOLATED PER-WORKSPACE MISSED BUCKET & MASTERY MATRIX
// =========================================================
export const CourseMissedBucketView: React.FC<{
  meta: ActiveWorkspaceMeta;
  progress: WorkspaceProgressState;
  onOpenTopic: (topicId: string) => void;
  onOpenExam: () => void;
}> = ({ meta, progress, onOpenTopic, onOpenExam }) => {
  const sorted = [...meta.topics].sort((a, b) => {
    const pa = progress.concepts[a.id];
    const pb = progress.concepts[b.id];
    return (pb?.misses ?? 0) - (pa?.misses ?? 0) || (pa?.independentStreak ?? 0) - (pb?.independentStreak ?? 0);
  });

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <p className="course-kicker">{meta.courseCode} · Concept-Level Mastery &amp; Missed Bucket</p>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Knowledge Gaps &amp; Mastery Tracker</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Distinguishes assisted solves from independent solves—mastery requires 3 independent solves without hints.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenExam}>
          <ClipboardCheck size={15} />
          Practice / Diagnostic
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sorted.map((t) => {
          const p = progress.concepts[t.id];
          const info = MASTERY_LABELS[p?.mastery ?? 'not_learned'];
          return (
            <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, padding: '16px 18px' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                  <strong style={{ fontSize: 15.5 }}>{t.title}</strong>
                  <span className={`label-tag ${info.tone}`}>{info.label}</span>
                  {(p?.misses ?? 0) > 0 && <span className="label-tag err mono">{p!.misses} miss{p!.misses === 1 ? '' : 'es'}</span>}
                </div>
                <div className="subtle mono" style={{ fontSize: 12 }}>
                  {t.chapterLabel} · Independent streak: {p?.independentStreak ?? 0}/3 · Independent solves: {p?.independentCount ?? 0} · Assisted: {p?.assistedCount ?? 0}
                </div>
                {p?.recurringMistakes && p.recurringMistakes.length > 0 && (
                  <div className="muted" style={{ fontSize: 12.8, marginTop: 6 }}>
                    Recent slip: {p.recurringMistakes[p.recurringMistakes.length - 1]}
                  </div>
                )}
              </div>
              <button type="button" className="btn-secondary" onClick={() => onOpenTopic(t.id)}>
                <Target size={14} />
                Study &amp; Drill →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =========================================================
// 5. PER-WORKSPACE SOURCES & COVERAGE TRANSPARENCY
// =========================================================
export const CourseSourcesView: React.FC<{
  meta: ActiveWorkspaceMeta;
  onResetWorkspace: () => void;
}> = ({ meta, onResetWorkspace }) => {
  const [selectedId, setSelectedId] = useState(meta.sources[0]?.id ?? '');
  const [page, setPage] = useState(1);
  const [rot, setRot] = useState<0 | 90 | 180 | 270>(0);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setSelectedId(meta.sources[0]?.id ?? '');
    setPage(1);
    setRot(0);
  }, [meta.id]);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <p className="course-kicker">{meta.courseCode} · Verified Course Inventory</p>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Original Course Sources ({meta.sources.length} PDFs)</h1>
        </div>
        {!confirmReset ? (
          <button type="button" className="btn-ghost" onClick={() => setConfirmReset(true)}>
            <RefreshCw size={14} />
            Reset {meta.courseCode} progress
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={() => { onResetWorkspace(); setConfirmReset(false); }}>
              Confirm reset ({meta.courseCode} only)
            </button>
          </div>
        )}
      </div>

      {/* Missing Sources & Discrepancies */}
      {meta.missingNotices.length > 0 && (
        <section style={{ marginBottom: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {meta.missingNotices.map((n) => (
            <div key={n.id} className="notice warn">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 13.5 }}>
                <strong>{n.title}:</strong> {n.detail}
              </div>
            </div>
          ))}
        </section>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 0.9fr) minmax(0, 1.3fr)', gap: 18, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 680, overflowY: 'auto' }}>
          {meta.sources.map((src) => (
            <button
              key={src.id}
              type="button"
              className="card"
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderColor: selectedId === src.id ? 'var(--accent-border)' : 'var(--border)',
                background: selectedId === src.id ? 'var(--accent-soft)' : 'var(--surface)',
              }}
              onClick={() => { setSelectedId(src.id); setPage(1); setRot(0); }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                <strong style={{ fontSize: 13.5 }}>{src.shortTitle}</strong>
                <span className="mono subtle" style={{ fontSize: 11.5 }}>{src.totalPages} pp</span>
              </div>
              <div className="subtle" style={{ fontSize: 12, lineHeight: 1.45 }}>{src.summary}</div>
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 620 }}>
          <PdfSourceViewer
            sources={meta.sources}
            sourceId={selectedId}
            pdfPage={page}
            rotation={rot}
            onChangeSource={(sid, pg) => { setSelectedId(sid); setPage(pg ?? 1); }}
            onChangePage={setPage}
            onRotate={() => setRot((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
          />
        </div>
      </div>
    </div>
  );
};
