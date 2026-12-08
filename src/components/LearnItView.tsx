import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  List,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  X,
} from 'lucide-react';
import type { ExplanationDepth, SourceCitation, SourceDocument, StudyForgeState } from '../types';
import { getTopicById, TOPIC_LESSONS } from '../data/topics';
import { PdfSourceViewer } from './PdfSourceViewer';
import { LessonVisualLab } from './LessonVisualLab';
import { ExplainWhyBox } from './ExplainWhyBox';

interface LearnItViewProps {
  state: StudyForgeState;
  sources: SourceDocument[];
  onSelectTopic: (topicId: string) => void;
  onSetDepth: (depth: ExplanationDepth) => void;
  onOpenCitation: (sourceId: string, pdfPage: number, label: string) => void;
  onViewerSourceChange: (sourceId: string, page?: number) => void;
  onViewerPageChange: (page: number) => void;
  onViewerRotate: () => void;
  onQuickCheckResult: (topicId: string, passed: boolean) => void;
  onStartDrill: (topicId: string) => void;
}

interface LessonPhotoMeta {
  src: string;
  caption: string;
  spotNote: string;
}

const TOPIC_PHOTOS: Record<string, LessonPhotoMeta> = {
  'koppen-classification': {
    src: '/images/lab6-climate-biomes.jpg',
    caption: 'Boreal forest & alpine treeline · Lab 6',
    spotNote: 'Look where trees stop climbing the slope: when every month stays below 10°C, you cross into Polar Tundra (ET)—always tested FIRST on the flowchart.',
  },
  'climate-biomes': {
    src: '/images/lab6-climate-biomes.jpg',
    caption: 'Mountain precipitation & biome transition · Lab 6',
    spotNote: 'Notice dense conifer forest on moist windward slopes—precipitation always requires TWO conditions: moist air masses + a lifting mechanism.',
  },
  'soil-horizons-color': {
    src: '/images/lab7-soil-morphology.jpg',
    caption: 'Natural soil profile horizons · Lab 7',
    spotNote: 'Scan top-to-bottom: dark humus-rich A horizon (low Value) → pale leached E horizon (eluviation loss) → warm iron-rich B horizon (high Chroma).',
  },
  'soil-texture-consistence': {
    src: '/images/lab7-soil-morphology.jpg',
    caption: 'Textural layers & clay cohesion · Lab 7',
    spotNote: 'Subsurface clay accumulation in the B horizon boosts porosity, plasticity, and rupture resistance—while coarser sandy layers drain fastest.',
  },
  'aerial-photo-interpretation': {
    src: '/images/lab8-aerial-geomorphology.jpg',
    caption: 'Entrenched canyon & directional shadows · Lab 8',
    spotNote: 'Compare sunlit vs. shaded canyon walls: shadows fall opposite the sun (Northern Hemisphere mid-morning SE sun → NW shadows).',
  },
  'geologic-time-hazards': {
    src: '/images/lab8-aerial-geomorphology.jpg',
    caption: 'Exposed sedimentary strata in canyon walls · Lab 8',
    spotNote: 'Trace the horizontal rock beds from bottom (oldest) to top (youngest)—Superposition in action. Anything cutting across them is younger.',
  },
  'stream-discharge': {
    src: '/images/hero-braided-river.jpg',
    caption: 'Channel geometry & flow velocity · Lab 9',
    spotNote: 'Watch where active water threads pinch narrower: at constant discharge Q = w · d · v, shrinking cross-sectional area forces velocity v upward.',
  },
  'fluvial-landforms': {
    src: '/images/lab9-fluvial.jpg',
    caption: 'Meandering river, point bars & oxbow lake · Lab 9',
    spotNote: 'Spot the light sandy point bar on the inside bend, the eroding outer cutbank, and the darker still oxbow lake left behind on the floodplain.',
  },
  'flood-frequency': {
    src: '/images/lab9-fluvial.jpg',
    caption: 'Alluvial floodplain built by recurring floods · Lab 9',
    spotNote: 'A broad flat floodplain records repeated overbank flows—statistically, the mean annual flood has a recurrence interval (RI) of 2.33 years.',
  },
  'slope-gradient-knickpoints': {
    src: '/images/hero-braided-river.jpg',
    caption: 'Valley gradient & longitudinal profile · Lab 5 & Nov 24',
    spotNote: 'Follow the slope down-valley: rise and run must share identical units before computing % slope = (rise/run)×100 or ° slope = invtan(rise/run).',
  },
};

type LessonStep = 0 | 1 | 2 | 3;

const STEP_LABELS: { id: LessonStep; label: string }[] = [
  { id: 0, label: '1. Visual & Idea' },
  { id: 1, label: '2. Method & Example' },
  { id: 2, label: '3. Watch Your Traps' },
  { id: 3, label: '4. Quick Check' },
];

export const LearnItView: React.FC<LearnItViewProps> = ({
  state,
  sources,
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
  const nextTopic = TOPIC_LESSONS[(topicIndex + 1) % TOPIC_LESSONS.length];

  const [selectedChoice, setSelectedChoice] = useState<Record<string, number>>({});
  const [checkedChoice, setCheckedChoice] = useState<Record<string, boolean>>({});
  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'topics' | 'source'>('none');
  const [activeStep, setActiveStep] = useState<LessonStep>(0);
  const [showAllSections, setShowAllSections] = useState(false);
  const [showPhotoSpot, setShowPhotoSpot] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  // Reset step & photo spot cleanly when switching topics
  useEffect(() => {
    setActiveStep(0);
    setShowPhotoSpot(false);
  }, [topic.id]);

  const photo = TOPIC_PHOTOS[topic.id] ?? TOPIC_PHOTOS['koppen-classification'];

  const handleCitationClick = (cit: SourceCitation) => {
    onOpenCitation(cit.sourceId, cit.pdfPage, cit.label);
    setFocusMode(false); // Always reveal right PDF pane when clicking a citation
    if (window.innerWidth <= 1080) {
      setMobileDrawer('source');
    }
  };

  const handleSelectTopicAndSync = (topicId: string) => {
    onSelectTopic(topicId);
    const next = getTopicById(topicId);
    if (next?.citations[0]) {
      onOpenCitation(next.citations[0].sourceId, next.citations[0].pdfPage, next.citations[0].label);
    }
    setMobileDrawer('none');
  };

  const currentChoice = selectedChoice[topic.id];
  const isChecked = Boolean(checkedChoice[topic.id]);
  const isCorrectChoice = currentChoice === topic.quickCheck.correctIndex;

  const handleCheckQuickQuestion = () => {
    if (currentChoice === undefined) return;
    setCheckedChoice((prev) => ({ ...prev, [topic.id]: true }));
    onQuickCheckResult(topic.id, currentChoice === topic.quickCheck.correctIndex);
  };

  const renderTopicList = () => (
    <div>
      <p className="eyebrow" style={{ padding: '0 10px', marginBottom: 10 }}>
        GEOG 104 · {TOPIC_LESSONS.length} Topics
      </p>
      {TOPIC_LESSONS.map((t) => {
        const isActive = t.id === topic.id;
        const passed = state.completedQuickChecks[t.id] === true;
        const bucket = state.missedBucket[t.id];
        return (
          <button
            key={t.id}
            type="button"
            className={`topic-list-btn ${isActive ? 'active' : ''}`}
            onClick={() => handleSelectTopicAndSync(t.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 13.5, fontWeight: isActive ? 650 : 500, color: isActive ? 'var(--text)' : 'var(--text-secondary)' }}>
                {t.shortTitle}
              </span>
              {bucket && !bucket.mastered ? (
                <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-ink)' }}>
                  {bucket.misses}m
                </span>
              ) : passed ? (
                <CheckCircle2 size={14} style={{ color: 'var(--ok)', flexShrink: 0 }} />
              ) : null}
            </div>
            <span className="subtle" style={{ fontSize: 11.5 }}>
              {t.labLabel} · {t.estimatedMinutes} min
            </span>
          </button>
        );
      })}
    </div>
  );

  const showStep = (step: LessonStep) => showAllSections || activeStep === step;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Mobile compact controls: collapsed topic drawer + one-tap Source opener */}
      <div className="learn-mobile-bar">
        <button type="button" className="btn-secondary" style={{ padding: '7px 11px', fontSize: 13 }} onClick={() => setMobileDrawer('topics')}>
          <List size={15} />
          Topics ({topic.shortTitle})
        </button>
        <button type="button" className="btn-primary" style={{ padding: '7px 12px', fontSize: 13, minHeight: 34 }} onClick={() => setMobileDrawer('source')}>
          <FileText size={15} />
          View source
        </button>
      </div>

      <div className={`learn-shell ${focusMode ? 'focus-mode' : ''}`}>
        {/* Left Pane: Topics */}
        <aside className="learn-pane learn-topics-pane" aria-label="Study topics">
          {renderTopicList()}
        </aside>

        {/* Middle Pane: Visual-First Chunked Lesson */}
        <main className="learn-pane learn-content-pane">
          <div className="learn-inner">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, marginBottom: 14 }}>
              <div>
                <p className="course-kicker" style={{ marginBottom: 4 }}>{topic.labLabel} · Learn It</p>
                <h1 className="page-title">{topic.title}</h1>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div className="depth-control" role="group" aria-label="Explanation depth">
                  {(['quick', 'standard', 'deep'] as ExplanationDepth[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`depth-btn ${state.explanationDepth === mode ? 'active' : ''}`}
                      onClick={() => onSetDepth(mode)}
                    >
                      {mode[0].toUpperCase() + mode.slice(1)}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setFocusMode((f) => !f)}
                  title={focusMode ? 'Show original PDF split view' : 'Expand visual lesson (hide PDF until citation clicked)'}
                >
                  {focusMode ? <PanelRightOpen size={15} /> : <PanelRightClose size={15} />}
                  <span style={{ fontSize: 12.5 }}>{focusMode ? 'Show PDF' : 'Focus'}</span>
                </button>
              </div>
            </div>

            <p className="muted" style={{ margin: '0 0 14px', maxWidth: '64ch' }}>
              {topic.summary}
            </p>

            {/* Compact Source Citations */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 20 }}>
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

            {/* QUICK MODE — Visual Lab + Crisp Cheat Sheet */}
            {state.explanationDepth === 'quick' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <LessonVisualLab topicId={topic.id} />

                <div className="card-subtle" style={{ borderColor: 'var(--accent-border)' }}>
                  <p className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 6 }}>Core Rule / Formula</p>
                  <div className="mono" style={{ fontSize: 13.5, lineHeight: 1.55 }}>{topic.quick.keyFormulaOrRule}</div>
                </div>

                <section className="card">
                  <h2 className="section-title" style={{ marginBottom: 14, fontSize: 18 }}>Key takeaways</h2>
                  <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {topic.quick.bullets.map((b, i) => (
                      <li key={i} style={{ color: 'var(--text-secondary)' }}>{b}</li>
                    ))}
                  </ul>
                  <div style={{ marginTop: 16 }}>
                    <button type="button" className="citation-btn" onClick={() => handleCitationClick(topic.quick.primaryCitation)}>
                      <FileText size={12} />
                      Open {topic.quick.primaryCitation.label}
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* STANDARD & DEEP — Chunked 4-Step Editorial Visual Flow */}
            {state.explanationDepth !== 'quick' && (
              <div>
                {/* Stepper Bar (Hick's Law + Progressive Disclosure) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                  <div className="lesson-steps-bar" style={{ flex: 1, margin: 0 }} role="tablist" aria-label="Lesson sections">
                    {STEP_LABELS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        role="tab"
                        aria-selected={!showAllSections && activeStep === st.id}
                        className={`lesson-step-tab ${!showAllSections && activeStep === st.id ? 'active' : ''}`}
                        onClick={() => {
                          setShowAllSections(false);
                          setActiveStep(st.id);
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}
                    onClick={() => setShowAllSections((v) => !v)}
                  >
                    {showAllSections ? 'Step-by-step' : 'Show all'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                  {/* STEP 1: Visual Field Photo + Plain-English Idea + Interactive Lab */}
                  {showStep(0) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                      {/* Large Editorial Field Photo with "Show what to look for" overlay */}
                      <figure className="lesson-figure">
                        <img src={photo.src} alt={photo.caption} className="lesson-figure-img" />
                        {showPhotoSpot && (
                          <div className="lesson-spot" role="note">
                            <strong style={{ color: '#c0e0cb', display: 'block', marginBottom: 3, fontSize: 12 }}>
                              What to look for
                            </strong>
                            {photo.spotNote}
                          </div>
                        )}
                        <figcaption className="lesson-figure-bar">
                          <span>{photo.caption}</span>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '6px 12px', minHeight: 32, fontSize: 12.5 }}
                            aria-pressed={showPhotoSpot}
                            onClick={() => setShowPhotoSpot((v) => !v)}
                          >
                            {showPhotoSpot ? <EyeOff size={13} /> : <Eye size={13} />}
                            {showPhotoSpot ? 'Hide photo guidance' : 'Show what to look for'}
                          </button>
                        </figcaption>
                      </figure>

                      {/* Plain-English Idea */}
                      <section className="card">
                        <p className="eyebrow" style={{ color: 'var(--accent-ink)' }}>What to notice · Plain-English Idea</p>
                        <p style={{ margin: '0 0 14px', fontSize: 15.5, color: 'var(--text)', maxWidth: '62ch' }}>
                          {topic.standard.simpleIntro}
                        </p>
                        <div className="card-subtle" style={{ borderColor: 'var(--accent-border)' }}>
                          <span className="eyebrow" style={{ marginBottom: 4, display: 'block' }}>Core Rule</span>
                          <span className="mono" style={{ fontSize: 13 }}>{topic.quick.keyFormulaOrRule}</span>
                        </div>
                      </section>

                      {/* Hands-On Interactive Visual Sandbox */}
                      <LessonVisualLab topicId={topic.id} />

                      {!showAllSections && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button type="button" className="btn-primary" onClick={() => setActiveStep(1)}>
                            Next: Method &amp; Worked Example
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 2: Class Method & Worked Example */}
                  {showStep(1) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                      <section className="card">
                        <p className="eyebrow">Class &amp; Lab Method</p>
                        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 11, maxWidth: '64ch' }}>
                          {topic.standard.classMethod.map((step, idx) => (
                            <li key={idx} style={{ color: 'var(--text-secondary)' }}>{step}</li>
                          ))}
                        </ol>
                      </section>

                      <section className="card">
                        <p className="eyebrow">Worked Example</p>
                        <h2 className="section-title" style={{ marginBottom: 6, fontSize: 19 }}>{topic.standard.workedExample.title}</h2>
                        <p className="subtle" style={{ fontSize: 13.5, margin: '0 0 16px' }}>
                          Given: {topic.standard.workedExample.given}
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {topic.standard.workedExample.steps.map((s, idx) => (
                            <div key={idx} className="card-subtle">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                                <strong style={{ fontSize: 14 }}>{s.step}</strong>
                                {s.citation && (
                                  <button type="button" className="citation-btn" onClick={() => handleCitationClick(s.citation!)}>
                                    {s.citation.label}
                                  </button>
                                )}
                              </div>
                              <div className="muted" style={{ fontSize: 13.5 }}>{s.detail}</div>
                            </div>
                          ))}
                        </div>

                        <div
                          style={{
                            marginTop: 16,
                            padding: '12px 15px',
                            borderRadius: 10,
                            background: 'var(--accent-soft)',
                            border: '1px solid var(--accent-border)',
                            fontSize: 14,
                          }}
                        >
                          <strong style={{ color: 'var(--accent-ink)' }}>Result: </strong>
                          <span>{topic.standard.workedExample.result}</span>
                        </div>
                      </section>

                      {!showAllSections && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                          <button type="button" className="btn-secondary" onClick={() => setActiveStep(0)}>
                            ← Back to Visual
                          </button>
                          <button type="button" className="btn-primary" onClick={() => setActiveStep(2)}>
                            Next: Watch Your Traps
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 3: Common & Personal Graded-Lab Traps + Deep Dive */}
                  {showStep(2) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                      <section className="card">
                        <p className="eyebrow" style={{ color: 'var(--warn)' }}>Common Traps &amp; Your Graded-Lab Watchouts</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                          {topic.standard.commonTraps.map((ct, idx) => {
                            const isPersonal = ct.trap.startsWith('Your Graded');
                            return (
                              <div
                                key={idx}
                                className={isPersonal ? 'card-subtle' : undefined}
                                style={{
                                  borderColor: isPersonal ? 'var(--warn-border)' : undefined,
                                  paddingBottom: !isPersonal && idx < topic.standard.commonTraps.length - 1 ? 14 : isPersonal ? 14 : 0,
                                  borderBottom: !isPersonal && idx < topic.standard.commonTraps.length - 1 ? '1px solid var(--border)' : undefined,
                                }}
                              >
                                <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 5, color: isPersonal ? 'var(--warn)' : 'var(--text)' }}>
                                  {ct.trap}
                                </div>
                                <div className="muted" style={{ fontSize: 13.5, marginBottom: ct.citation ? 10 : 0, maxWidth: '64ch' }}>
                                  {ct.fix}
                                </div>
                                {ct.citation && (
                                  <button type="button" className="citation-btn" onClick={() => handleCitationClick(ct.citation!)}>
                                    <FileText size={11} />
                                    {ct.citation.label}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      {state.explanationDepth === 'deep' && (
                        <section className="card">
                          <p className="eyebrow">Deep Dive · Edge Cases &amp; Exam Checklist</p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                            {topic.deep.deepNotes.map((note, idx) => (
                              <p key={idx} className="muted" style={{ margin: 0, fontSize: 13.5 }}>{note}</p>
                            ))}
                          </div>

                          {topic.deep.edgeCases.map((ec, idx) => (
                            <div key={idx} className="card-subtle" style={{ marginBottom: 10 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                                <strong style={{ fontSize: 13.5 }}>{ec.caseTitle}</strong>
                                {ec.citation && (
                                  <button type="button" className="citation-btn" onClick={() => handleCitationClick(ec.citation!)}>
                                    {ec.citation.label}
                                  </button>
                                )}
                              </div>
                              <div className="muted" style={{ fontSize: 13.5 }}>{ec.explanation}</div>
                            </div>
                          ))}

                          <p className="eyebrow" style={{ marginTop: 16 }}>Exam Execution Checklist</p>
                          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                            {topic.deep.decisionChecklist.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ol>
                        </section>
                      )}

                      {!showAllSections && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                          <button type="button" className="btn-secondary" onClick={() => setActiveStep(1)}>
                            ← Back to Example
                          </button>
                          <button type="button" className="btn-primary" onClick={() => setActiveStep(3)}>
                            Next: Quick Check
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Check Question (always visible in Quick mode or Step 4 / Show All) */}
            {(state.explanationDepth === 'quick' || showStep(3)) && (
              <section className="card" style={{ marginTop: 22 }}>
                <p className="eyebrow" style={{ color: 'var(--accent-ink)' }}>
                  <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                  Check Your Understanding
                </p>
                <p style={{ margin: '0 0 16px', fontSize: 15.5, fontWeight: 550 }}>{topic.quickCheck.prompt}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 18 }}>
                  {topic.quickCheck.options.map((opt, idx) => {
                    const chosen = currentChoice === idx;
                    let borderColor = chosen ? 'var(--accent-ink)' : 'var(--border-strong)';
                    let bg = chosen ? 'var(--accent-soft)' : 'var(--surface-2)';
                    if (isChecked) {
                      if (idx === topic.quickCheck.correctIndex) {
                        borderColor = 'var(--ok-border)';
                        bg = 'var(--ok-soft)';
                      } else if (chosen) {
                        borderColor = 'var(--err-border)';
                        bg = 'var(--err-soft)';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedChoice((prev) => ({ ...prev, [topic.id]: idx }));
                          setCheckedChoice((prev) => ({ ...prev, [topic.id]: false }));
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '12px 15px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          background: bg,
                          fontSize: 14,
                          transition: 'border-color 120ms ease, background 120ms ease',
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {!isChecked ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    {state.explanationDepth !== 'quick' && !showAllSections ? (
                      <button type="button" className="btn-secondary" onClick={() => setActiveStep(2)}>
                        ← Back to Traps
                      </button>
                    ) : <span />}
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={currentChoice === undefined}
                      onClick={handleCheckQuickQuestion}
                    >
                      Check answer
                    </button>
                  </div>
                ) : (
                  <div className={`notice ${isCorrectChoice ? 'ok' : 'warn'}`}>
                    {isCorrectChoice ? (
                      <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    )}
                    <div style={{ flex: 1 }}>
                      <strong>{isCorrectChoice ? 'Nice work — locked in.' : 'Good catch to fix now — queued in Missed Bucket.'}</strong>
                      <div style={{ marginTop: 5, color: 'var(--text)' }}>{topic.quickCheck.explanation}</div>
                      <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <button type="button" className="citation-btn" onClick={() => handleCitationClick(topic.quickCheck.citation)}>
                          {topic.quickCheck.citation.label}
                        </button>
                        {!isCorrectChoice ? (
                          <button type="button" className="btn-primary" style={{ padding: '7px 13px', minHeight: 34, fontSize: 13 }} onClick={() => onStartDrill(topic.id)}>
                            Drill this topic
                          </button>
                        ) : (
                          <button type="button" className="btn-primary" style={{ padding: '7px 13px', minHeight: 34, fontSize: 13 }} onClick={() => handleSelectTopicAndSync(nextTopic.id)}>
                            Next: {nextTopic.shortTitle} →
                          </button>
                        )}
                      </div>
                      <ExplainWhyBox
                        key={`qc-${topic.id}`}
                        topicId={topic.id}
                        onOpenCitation={(sid, pg, lbl) => handleCitationClick({ sourceId: sid, pdfPage: pg, label: lbl })}
                        compactButton
                      />
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        </main>

        {/* Right Pane: Original Slide / PDF Viewer (hidden cleanly in Focus Mode, auto-opens on citation click) */}
        {!focusMode && (
          <aside className="learn-pane learn-source-pane" aria-label="Original source viewer">
            <PdfSourceViewer
              sources={sources}
              sourceId={state.activeViewer.sourceId}
              pdfPage={state.activeViewer.pdfPage}
              rotation={state.activeViewer.rotation}
              highlightLabel={state.activeViewer.highlightLabel}
              onChangeSource={onViewerSourceChange}
              onChangePage={onViewerPageChange}
              onRotate={onViewerRotate}
            />
          </aside>
        )}
      </div>

      {/* Mobile Drawer for Topics or Source Viewer */}
      {mobileDrawer !== 'none' && (
        <div className="drawer-backdrop" onClick={() => setMobileDrawer('none')}>
          <div className="drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <strong>{mobileDrawer === 'topics' ? 'Select Topic' : 'Original Source'}</strong>
              <button type="button" className="btn-ghost" onClick={() => setMobileDrawer('none')} aria-label="Close drawer">
                <X size={18} />
              </button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: mobileDrawer === 'topics' ? 14 : 0 }}>
              {mobileDrawer === 'topics' ? (
                renderTopicList()
              ) : (
                <PdfSourceViewer
                  sources={sources}
                  sourceId={state.activeViewer.sourceId}
                  pdfPage={state.activeViewer.pdfPage}
                  rotation={state.activeViewer.rotation}
                  highlightLabel={state.activeViewer.highlightLabel}
                  onChangeSource={onViewerSourceChange}
                  onChangePage={onViewerPageChange}
                  onRotate={onViewerRotate}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
