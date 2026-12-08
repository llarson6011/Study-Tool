import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Target,
  X,
} from 'lucide-react';
import type { ExplanationDepth, SourceCitation, SourceDocument, StudyForgeState } from '../types';
import { getTopicById, TOPIC_LESSONS } from '../data/topics';
import { TOPIC_GUIDED_SCAFFOLDS } from '../data/guidedGuides';
import { PdfSourceViewer } from './PdfSourceViewer';
import { LessonVisualLab } from './LessonVisualLab';
import { ExplainWhyBox } from './ExplainWhyBox';

interface LearnItViewProps {
  state: StudyForgeState;
  sources: SourceDocument[];
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onSelectTopic: (topicId: string) => void;
  onSetDepth: (depth: ExplanationDepth) => void;
  onOpenCitation: (sourceId: string, pdfPage: number, label: string) => void;
  onViewerSourceChange: (sourceId: string, page?: number) => void;
  onViewerPageChange: (page: number) => void;
  onViewerRotate: () => void;
  onQuickCheckResult: (topicId: string, passed: boolean) => void;
  onStartDrill: (topicId: string) => void;
}

const PDF_DRAWER_PREFS_KEY = 'study-forge-pdf-drawer-v1';

interface PdfDrawerPrefs {
  pinned: boolean;
  width: number;
}

function loadDrawerPrefs(): PdfDrawerPrefs {
  try {
    const raw = localStorage.getItem(PDF_DRAWER_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PdfDrawerPrefs>;
      return {
        pinned: Boolean(parsed.pinned),
        width:
          typeof parsed.width === 'number' && parsed.width >= 340 && parsed.width <= 720
            ? parsed.width
            : 460,
      };
    }
  } catch {
    // ignore
  }
  return { pinned: false, width: 460 };
}

export const LearnItView: React.FC<LearnItViewProps> = ({
  state,
  sources,
  focusMode,
  onToggleFocusMode,
  onSelectTopic,
  onSetDepth,
  onOpenCitation,
  onViewerSourceChange,
  onViewerPageChange,
  onViewerRotate,
  onQuickCheckResult,
  onStartDrill,
}) => {
  const topic = getTopicById(state.selectedTopicId) ?? TOPIC_LESSONS[0];
  const topicIndex = TOPIC_LESSONS.findIndex((t) => t.id === topic.id);
  const prevTopic = TOPIC_LESSONS[(topicIndex - 1 + TOPIC_LESSONS.length) % TOPIC_LESSONS.length];
  const nextTopic = TOPIC_LESSONS[(topicIndex + 1) % TOPIC_LESSONS.length];
  const scaffold = TOPIC_GUIDED_SCAFFOLDS[topic.id];

  const [selectedChoice, setSelectedChoice] = useState<Record<string, number>>({});
  const [checkedChoice, setCheckedChoice] = useState<Record<string, boolean>>({});
  const [topicsMenuOpen, setTopicsMenuOpen] = useState(false);

  // Quiet progressive disclosures (secondary content stays tucked until needed)
  const [showWhyWorks, setShowWhyWorks] = useState(false);
  const [showDeepNotes, setShowDeepNotes] = useState(false);
  const [showSourcesList, setShowSourcesList] = useState(false);
  const [showInlineDiagram, setShowInlineDiagram] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Collapsible, pinnable, resizable right-side PDF drawer (collapsed by default!)
  const [drawerPrefs, setDrawerPrefs] = useState<PdfDrawerPrefs>(loadDrawerPrefs);
  const [pdfDrawerOpen, setPdfDrawerOpen] = useState<boolean>(() => loadDrawerPrefs().pinned);
  const resizingRef = useRef(false);
  const readerPaneRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PDF_DRAWER_PREFS_KEY, JSON.stringify(drawerPrefs));
    } catch {
      // ignore
    }
  }, [drawerPrefs]);

  // Reset disclosures & scroll cleanly when switching chapters
  useEffect(() => {
    setShowWhyWorks(false);
    setShowDeepNotes(state.explanationDepth === 'deep');
    setShowSourcesList(false);
    setShowInlineDiagram(false);
    setScrollProgress(0);
    setTopicsMenuOpen(false);
    if (readerPaneRef.current) {
      readerPaneRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [topic.id]);

  // Hairline reading progress tracker
  useEffect(() => {
    const el = readerPaneRef.current;
    const handleScroll = () => {
      if (el && el.scrollHeight > el.clientHeight + 20) {
        const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
        setScrollProgress(Math.max(0, Math.min(100, pct)));
      } else {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
        setScrollProgress(Math.max(0, Math.min(100, pct)));
      }
    };
    el?.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el?.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [topic.id, pdfDrawerOpen, drawerPrefs.pinned]);

  // Drag resize handlers for right PDF drawer
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!resizingRef.current) return;
      const newWidth = Math.max(340, Math.min(720, window.innerWidth - e.clientX));
      setDrawerPrefs((prev) => ({ ...prev, width: Math.round(newWidth) }));
    };
    const onUp = () => {
      if (resizingRef.current) {
        resizingRef.current = false;
        document.body.style.cursor = '';
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const handleCitationClick = (cit: SourceCitation) => {
    onOpenCitation(cit.sourceId, cit.pdfPage, cit.label);
    setPdfDrawerOpen(true);
  };

  const handleSelectTopicAndSync = (topicId: string) => {
    onSelectTopic(topicId);
    const next = getTopicById(topicId);
    if (next?.citations[0]) {
      onOpenCitation(next.citations[0].sourceId, next.citations[0].pdfPage, next.citations[0].label);
    }
    setTopicsMenuOpen(false);
  };

  const togglePinDrawer = () => {
    setDrawerPrefs((prev) => {
      const nextPinned = !prev.pinned;
      if (nextPinned) setPdfDrawerOpen(true);
      return { ...prev, pinned: nextPinned };
    });
  };

  const currentChoice = selectedChoice[topic.id];
  const isChecked = Boolean(checkedChoice[topic.id]);
  const isCorrectChoice = currentChoice === topic.quickCheck.correctIndex;

  const handleCheckQuickQuestion = () => {
    if (currentChoice === undefined) return;
    setCheckedChoice((prev) => ({ ...prev, [topic.id]: true }));
    onQuickCheckResult(topic.id, currentChoice === topic.quickCheck.correctIndex);
  };

  const isPinnedOpen = drawerPrefs.pinned && pdfDrawerOpen;
  const isOverlayOpen = !drawerPrefs.pinned && pdfDrawerOpen;
  const isQuickSummary = state.explanationDepth === 'quick';

  return (
    <div className="pub-workspace">
      {/* Whisper-quiet single reading bar + 2px hairline reading progress */}
      <div className="pub-ribbon">
        <div className="pub-ribbon-left">
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="pub-ribbon-btn"
              onClick={() => setTopicsMenuOpen((o) => !o)}
              aria-expanded={topicsMenuOpen}
              aria-label="Choose a chapter"
            >
              <BookOpen size={14} />
              <span>
                Chapters <span className="mono subtle">({topicIndex + 1}/{TOPIC_LESSONS.length})</span>
              </span>
              <ChevronDown size={13} />
            </button>

            {topicsMenuOpen && (
              <>
                <div className="pub-popover-backdrop" onClick={() => setTopicsMenuOpen(false)} />
                <div className="pub-topics-popover" role="menu" aria-label="GEOG 104 Chapters">
                  <div className="pub-popover-head">GEOG 104 · Lab Exam 2 Chapters</div>
                  {TOPIC_LESSONS.map((t, idx) => {
                    const active = t.id === topic.id;
                    const passed = state.completedQuickChecks[t.id] === true;
                    const bucket = state.missedBucket[t.id];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitem"
                        className={`pub-popover-item ${active ? 'active' : ''}`}
                        onClick={() => handleSelectTopicAndSync(t.id)}
                      >
                        <span className="mono subtle" style={{ fontSize: 11.5, width: 18 }}>
                          {idx + 1}.
                        </span>
                        <span style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontWeight: active ? 600 : 480, fontSize: 13.5 }}>
                            {t.title}
                          </span>
                          <span className="subtle" style={{ fontSize: 11.5 }}>
                            {t.labLabel} · {t.estimatedMinutes} min
                          </span>
                        </span>
                        {bucket && !bucket.mastered ? (
                          <span className="mono" style={{ fontSize: 11, color: 'var(--accent-ink)', fontWeight: 600 }}>
                            {bucket.misses}m
                          </span>
                        ) : passed ? (
                          <CheckCircle2 size={14} style={{ color: 'var(--ok)', flexShrink: 0 }} />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <span className="pub-ribbon-sep" aria-hidden="true">·</span>
          <span className="subtle" style={{ fontSize: 13 }}>
            {topic.labLabel}
          </span>
        </div>

        <div className="pub-ribbon-right">
          <button
            type="button"
            className={`pub-ribbon-btn ${isQuickSummary ? 'active' : ''}`}
            onClick={() => onSetDepth(isQuickSummary ? 'standard' : 'quick')}
            title={isQuickSummary ? 'Switch back to full guided essay' : 'Switch to 30-second summary mode'}
          >
            {isQuickSummary ? 'Full lesson' : 'Quick summary'}
          </button>

          <button
            type="button"
            className={`pub-ribbon-btn ${pdfDrawerOpen ? 'active' : ''}`}
            onClick={() => setPdfDrawerOpen((o) => !o)}
            title="Open or hide the original professor PDF drawer"
          >
            <FileText size={14} />
            <span>{pdfDrawerOpen ? 'Hide PDF' : 'Original PDF'}</span>
          </button>

          <button
            type="button"
            className={`pub-ribbon-btn ${focusMode ? 'active' : ''}`}
            onClick={onToggleFocusMode}
            title={focusMode ? 'Exit distraction-free focus mode (Esc)' : 'Enter distraction-free focus mode'}
          >
            {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{focusMode ? 'Exit focus' : 'Focus'}</span>
          </button>
        </div>

        <div className="pub-progress-track" aria-hidden="true">
          <div className="pub-progress-fill" style={{ width: `${scrollProgress}%` }} />
        </div>
      </div>

      {/* Main Publication Canvas + Optional Pinned Right PDF Drawer */}
      <div
        className={`pub-split ${isPinnedOpen ? 'with-pinned-pdf' : ''}`}
        style={
          isPinnedOpen
            ? ({ '--pdf-drawer-width': `${drawerPrefs.width}px` } as React.CSSProperties)
            : undefined
        }
      >
        <article className="pub-reader" ref={readerPaneRef}>
          {/* CHAPTER OPENING (Comfortable 660px measure, generous breathing room) */}
          <header className="pub-prose pub-chapter-header">
            <p className="pub-kicker">
              {topic.labLabel} · Chapter {topicIndex + 1} of {TOPIC_LESSONS.length}
              {state.missedBucket[topic.id] && !state.missedBucket[topic.id].mastered
                ? ` · Priority review (${state.missedBucket[topic.id].streak}/3 streak)`
                : ''}
            </p>
            <h1 className="pub-title">{topic.title}</h1>
            <p className="pub-lead">
              {scaffold?.whatFiguringOut ?? topic.standard.simpleIntro}
            </p>
          </header>

          {/* QUICK SUMMARY MODE (30-second crisp recap + breakout visual) */}
          {isQuickSummary ? (
            <>
              <section className="pub-breakout" aria-label="Interactive visual">
                <div className={topic.id === 'koppen-classification' ? '' : 'pub-visual-frame'}>
                  <LessonVisualLab
                    topicId={topic.id}
                    essayMode={topic.id === 'koppen-classification'}
                    onOpenCitation={(sourceId, pdfPage, label) => handleCitationClick({ sourceId, pdfPage, label })}
                  />
                </div>
              </section>

              <section className="pub-prose pub-chapter-section">
                <div className="pub-rule-quote mono">{topic.quick.keyFormulaOrRule}</div>
                <h2 className="pub-h2">Key takeaways</h2>
                <ul className="pub-list">
                  {topic.quick.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </section>
            </>
          ) : (
            /* FULL INTERACTIVE PUBLICATION ESSAY */
            <>
              {/* BEAT 1: Open Editorial Glossary (Zero heavy boxes!) */}
              {scaffold && (
                <section className="pub-prose pub-glossary" aria-label="Terms and symbols">
                  <div className="pub-glossary-title">Before we begin — what the symbols mean</div>
                  <dl className="pub-glossary-grid">
                    {scaffold.symbolsAndTerms.map((item) => (
                      <div key={item.term} className="pub-glossary-item">
                        <dt className="mono">{item.term}</dt>
                        <dd>{item.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* BEAT 2: WIDE BREAKOUT INTERACTIVE VISUAL (900px calm stage) */}
              <section className="pub-breakout" aria-label="Interactive exploration">
                <div className={topic.id === 'koppen-classification' ? '' : 'pub-visual-frame'}>
                  <LessonVisualLab
                    topicId={topic.id}
                    essayMode={topic.id === 'koppen-classification'}
                    onOpenCitation={(sourceId, pdfPage, label) => handleCitationClick({ sourceId, pdfPage, label })}
                  />
                </div>

                {/* Quiet inline access to the professor's original diagram */}
                {scaffold && (
                  <div className="pub-prose" style={{ marginTop: 18 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
                      <button
                        type="button"
                        className="pub-disclosure-btn"
                        style={{ margin: 0 }}
                        onClick={() => {
                          if (!showInlineDiagram) {
                            onOpenCitation(
                              scaffold.originalDiagramNote.sourceId,
                              scaffold.originalDiagramNote.pdfPage,
                              scaffold.originalDiagramNote.label,
                            );
                          }
                          setShowInlineDiagram((v) => !v);
                        }}
                        aria-expanded={showInlineDiagram}
                      >
                        {showInlineDiagram ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                        View original course diagram inline ({scaffold.originalDiagramNote.label})
                      </button>

                      <button
                        type="button"
                        className="pub-text-link"
                        onClick={() =>
                          handleCitationClick({
                            sourceId: scaffold.originalDiagramNote.sourceId,
                            pdfPage: scaffold.originalDiagramNote.pdfPage,
                            label: scaffold.originalDiagramNote.label,
                          })
                        }
                      >
                        Open in PDF drawer ↗
                      </button>
                    </div>

                    {showInlineDiagram && (
                      <div style={{ marginTop: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', maxHeight: 540 }}>
                        <PdfSourceViewer
                          sources={sources}
                          sourceId={scaffold.originalDiagramNote.sourceId}
                          pdfPage={scaffold.originalDiagramNote.pdfPage}
                          rotation={
                            state.activeViewer.sourceId === scaffold.originalDiagramNote.sourceId &&
                            state.activeViewer.pdfPage === scaffold.originalDiagramNote.pdfPage
                              ? state.activeViewer.rotation
                              : 0
                          }
                          highlightLabel={scaffold.originalDiagramNote.label}
                          onChangeSource={onViewerSourceChange}
                          onChangePage={onViewerPageChange}
                          onRotate={onViewerRotate}
                        />
                      </div>
                    )}
                  </div>
                )}
              </section>

              <hr className="pub-divider" />

              {/* BEAT 3: HOW TO SOLVE IT, STEP BY STEP */}
              <section className="pub-prose pub-chapter-section">
                <h2 className="pub-h2">How to solve it, one step at a time</h2>

                {scaffold && (
                  <p className="pub-p">
                    <strong>Where to look first:</strong> {scaffold.howToSpotNumbers}
                  </p>
                )}

                <div className="pub-rule-quote mono">{topic.quick.keyFormulaOrRule}</div>

                <ol className="pub-numbered-steps">
                  {topic.standard.classMethod.map((step, idx) => (
                    <li key={idx}>
                      <span className="pub-step-num mono">{idx + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                {scaffold && (
                  <>
                    <button
                      type="button"
                      className="pub-disclosure-btn"
                      onClick={() => setShowWhyWorks((v) => !v)}
                      aria-expanded={showWhyWorks}
                    >
                      {showWhyWorks ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      Why does this method work?
                    </button>
                    {showWhyWorks && (
                      <div className="pub-disclosure-body">
                        <p style={{ margin: 0 }}>{scaffold.whyMethodWorks}</p>
                      </div>
                    )}
                  </>
                )}
              </section>

              <hr className="pub-divider" />

              {/* BEAT 4: WORKED EXAMPLE FROM COURSE DATA */}
              <section className="pub-prose pub-chapter-section">
                <div className="pub-figure-eyebrow">Worked Example · Course Data</div>
                <h2 className="pub-h2" style={{ marginTop: 4 }}>{topic.standard.workedExample.title}</h2>
                <p className="subtle" style={{ fontSize: 14, margin: '0 0 22px', lineHeight: 1.6 }}>
                  Given: {topic.standard.workedExample.given}
                </p>

                <div className="pub-worked-flow">
                  {topic.standard.workedExample.steps.map((s, idx) => (
                    <div key={idx} className="pub-worked-step">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        <strong style={{ fontSize: 15 }}>{s.step}</strong>
                        {s.citation && (
                          <button
                            type="button"
                            className="pub-text-link"
                            style={{ fontSize: 12 }}
                            onClick={() => handleCitationClick(s.citation!)}
                          >
                            {s.citation.label} ↗
                          </button>
                        )}
                      </div>
                      <p className="pub-p" style={{ margin: 0, fontSize: 15 }}>
                        {s.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pub-verdict ok" style={{ marginTop: 18 }}>
                  <CheckCircle2 size={16} />
                  <span>
                    <strong>Result:</strong> <span className="mono">{topic.standard.workedExample.result}</span>
                  </span>
                </div>

                {/* Quiet secondary disclosures (Explain why · Deeper intuition · Course sources) */}
                <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <ExplainWhyBox
                    topicId={topic.id}
                    compactButton
                    onOpenCitation={(sourceId, pdfPage, label) => handleCitationClick({ sourceId, pdfPage, label })}
                  />

                  <button
                    type="button"
                    className="pub-disclosure-btn"
                    onClick={() => setShowDeepNotes((v) => !v)}
                    aria-expanded={showDeepNotes}
                  >
                    {showDeepNotes ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    Go deeper: edge cases &amp; exam checklist
                  </button>

                  {showDeepNotes && (
                    <div className="pub-disclosure-body">
                      <ul className="pub-list" style={{ marginBottom: 14 }}>
                        {topic.deep.deepNotes.map((n, idx) => (
                          <li key={idx}>{n}</li>
                        ))}
                      </ul>
                      {topic.deep.edgeCases.map((ec, idx) => (
                        <div key={idx} style={{ marginBottom: 10 }}>
                          <strong style={{ fontSize: 14 }}>{ec.caseTitle}:</strong>{' '}
                          <span className="muted" style={{ fontSize: 14 }}>{ec.explanation}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className="pub-disclosure-btn"
                    onClick={() => setShowSourcesList((v) => !v)}
                    aria-expanded={showSourcesList}
                  >
                    {showSourcesList ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    Course citations ({topic.citations.length} original PDF pages)
                  </button>

                  {showSourcesList && (
                    <div className="pub-disclosure-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {topic.citations.map((cit) => (
                        <button
                          key={`${cit.sourceId}-${cit.pdfPage}-${cit.label}`}
                          type="button"
                          className="citation-btn"
                          onClick={() => handleCitationClick(cit)}
                        >
                          <BookOpen size={12} />
                          {cit.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <hr className="pub-divider" />

              {/* BEAT 5: MISTAKES TO WATCH OUT FOR */}
              <section className="pub-prose pub-chapter-section">
                <h2 className="pub-h2">Mistakes you’re most likely to make</h2>
                <div className="pub-traps-list">
                  {topic.standard.commonTraps.map((tr, idx) => (
                    <div key={idx} className="pub-trap-note">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        <strong style={{ fontSize: 14.8, color: 'var(--text)' }}>{tr.trap}</strong>
                        {tr.citation && (
                          <button
                            type="button"
                            className="pub-text-link"
                            style={{ fontSize: 12 }}
                            onClick={() => handleCitationClick(tr.citation!)}
                          >
                            {tr.citation.label} ↗
                          </button>
                        )}
                      </div>
                      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--ok)' }}>Fix:</strong> {tr.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <hr className="pub-divider" />

              {/* BEAT 6: SINGLE-FOCUS INDEPENDENT CHECK */}
              <section className="pub-prose pub-chapter-section">
                <div className="pub-check-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className="pub-figure-eyebrow" style={{ margin: 0 }}>Check your understanding</span>
                    {state.completedQuickChecks[topic.id] && (
                      <span className="label-tag ok">Completed</span>
                    )}
                  </div>

                  <p style={{ fontSize: 16.5, fontWeight: 550, margin: '0 0 18px', lineHeight: 1.55 }}>
                    {topic.quickCheck.prompt}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                    {topic.quickCheck.options.map((opt, idx) => {
                      const chosen = currentChoice === idx;
                      let cls = 'pub-choice-btn';
                      if (isChecked && idx === topic.quickCheck.correctIndex) cls += ' correct';
                      else if (isChecked && chosen && !isCorrectChoice) cls += ' wrong';
                      else if (chosen) cls += ' chosen';

                      return (
                        <button
                          key={idx}
                          type="button"
                          className={cls}
                          onClick={() => {
                            setSelectedChoice((prev) => ({ ...prev, [topic.id]: idx }));
                            setCheckedChoice((prev) => ({ ...prev, [topic.id]: false }));
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={currentChoice === undefined}
                      onClick={handleCheckQuickQuestion}
                    >
                      Check answer
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => onStartDrill(topic.id)}>
                      <Target size={14} />
                      Practice more variations
                    </button>
                  </div>

                  {isChecked && (
                    <div className={`pub-verdict ${isCorrectChoice ? 'ok' : 'err'}`} style={{ marginTop: 16 }}>
                      {isCorrectChoice ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      <div>
                        <strong>{isCorrectChoice ? 'Correct!' : 'Not quite — here is why:'}</strong>{' '}
                        {topic.quickCheck.explanation}{' '}
                        <button
                          type="button"
                          className="pub-text-link"
                          style={{ display: 'inline', marginLeft: 4 }}
                          onClick={() => handleCitationClick(topic.quickCheck.citation)}
                        >
                          Verify in {topic.quickCheck.citation.label} ↗
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* SERENE CHAPTER CONTINUITY FOOTER */}
          <footer className="pub-prose pub-chapter-footer">
            <button
              type="button"
              className="pub-nav-chapter"
              onClick={() => handleSelectTopicAndSync(prevTopic.id)}
            >
              <span className="pub-nav-dir">
                <ArrowLeft size={13} /> Previous chapter
              </span>
              <span className="pub-nav-name">{prevTopic.title}</span>
            </button>

            <button
              type="button"
              className="pub-nav-chapter right"
              onClick={() => handleSelectTopicAndSync(nextTopic.id)}
            >
              <span className="pub-nav-dir">
                Next chapter <ArrowRight size={13} />
              </span>
              <span className="pub-nav-name">{nextTopic.title}</span>
            </button>
          </footer>
        </article>

        {/* Pinned Right-Side PDF Source Pane (Desktop) */}
        {isPinnedOpen && (
          <aside className="learn-pane learn-pdf-pane learn-pdf-resizable" aria-label="Pinned source PDF viewer">
            <div
              className="pdf-resize-handle"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize PDF viewer width"
              title="Drag to resize PDF drawer"
              onMouseDown={() => {
                resizingRef.current = true;
                document.body.style.cursor = 'col-resize';
              }}
            />
            <PdfSourceViewer
              sources={sources}
              sourceId={state.activeViewer.sourceId}
              pdfPage={state.activeViewer.pdfPage}
              rotation={state.activeViewer.rotation}
              highlightLabel={state.activeViewer.highlightLabel}
              onChangeSource={onViewerSourceChange}
              onChangePage={onViewerPageChange}
              onRotate={onViewerRotate}
              headerActions={
                <>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={togglePinDrawer}
                    title="Unpin PDF drawer"
                    aria-label="Unpin PDF drawer"
                  >
                    <PinOff size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setPdfDrawerOpen(false)}
                    title="Close PDF drawer"
                    aria-label="Close PDF drawer"
                  >
                    <X size={15} />
                  </button>
                </>
              }
            />
          </aside>
        )}
      </div>

      {/* Unpinned Slide-Over Right PDF Drawer (preserves exact reading scroll position!) */}
      {isOverlayOpen && (
        <div
          className={`pdf-overlay-drawer ${focusMode ? 'focus-top' : ''}`}
          style={{ width: drawerPrefs.width }}
          role="dialog"
          aria-label="Original course PDF drawer"
        >
          <div
            className="pdf-resize-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize PDF drawer width"
            title="Drag to resize PDF drawer"
            onMouseDown={() => {
              resizingRef.current = true;
              document.body.style.cursor = 'col-resize';
            }}
          />
          <PdfSourceViewer
            sources={sources}
            sourceId={state.activeViewer.sourceId}
            pdfPage={state.activeViewer.pdfPage}
            rotation={state.activeViewer.rotation}
            highlightLabel={state.activeViewer.highlightLabel}
            onChangeSource={onViewerSourceChange}
            onChangePage={onViewerPageChange}
            onRotate={onViewerRotate}
            headerActions={
              <>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={togglePinDrawer}
                  title="Pin PDF side-by-side"
                  aria-label="Pin PDF side-by-side"
                >
                  <Pin size={15} />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setPdfDrawerOpen(false)}
                  title="Close PDF drawer"
                  aria-label="Close PDF drawer"
                >
                  <X size={15} />
                </button>
              </>
            }
          />
        </div>
      )}
    </div>
  );
};
