import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, Lightbulb, Maximize2, Minimize2, Pin, PinOff, X } from 'lucide-react';
import type { ExplanationDepth } from '../../types';
import type { ConceptMasteryLevel, CourseSourceRef, WorkspaceProgressState } from '../../types/courses';
import type { ActiveWorkspaceMeta } from '../../data/courseRegistry';
import { CourseVisualLab } from '../CourseVisualLabs';
import { PdfSourceViewer } from '../PdfSourceViewer';
import { TOPIC_PHOTO, VISUAL_LAYOUT } from '../../design/imagery';

/**
 * Forge Learn It — the Dec 2026 redesign.
 * Direction: "Atlas" (photo-led field guide) as the base, with the "Folio" essay + margin
 * for explanation, and a full-bleed canvas band for map-like visuals ("Lens").
 * All academic content comes unchanged from the course data; this file only composes it.
 */

const MASTERY_TEXT: Record<ConceptMasteryLevel, string> = {
  not_learned: 'Not started',
  recognized: 'Recognized, not yet explained',
  assisted: 'Solved with help',
  understood: 'Understood · building a streak',
  independent_mastery: 'Mastered independently',
};

interface Props {
  meta: ActiveWorkspaceMeta;
  progress: WorkspaceProgressState;
  selectedTopicId: string;
  depth: ExplanationDepth;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onSelectTopic: (topicId: string) => void;
  onSetDepth: (d: ExplanationDepth) => void;
  onRecordAttempt: (topicId: string, outcome: { correct: boolean; assisted?: boolean; mistakeNote?: string }) => void;
  onOpenExam: () => void;
}

type SecId = 'open' | 'visual' | 'how' | 'lecture' | 'check' | 'example' | 'myths' | 'practice';
const SEC_LABEL: Record<SecId, string> = {
  open: 'Start',
  visual: 'Explore',
  how: 'How it works',
  lecture: 'From lecture',
  check: 'Check',
  example: 'Worked example',
  myths: 'Misconceptions',
  practice: 'Practice',
};

export const ForgeLearnView: React.FC<Props> = ({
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
  const prevTopic = idx > 0 ? meta.topics[idx - 1] : null;
  const nextTopic = idx < meta.topics.length - 1 ? meta.topics[idx + 1] : null;
  const conceptProg = progress.concepts[topic.id];
  const photo = TOPIC_PHOTO[topic.id] ?? null;
  const nextPhoto = nextTopic ? TOPIC_PHOTO[nextTopic.id] ?? null : null;
  const layout = VISUAL_LAYOUT[topic.visualLabId] ?? 'figure';
  const isQuick = depth === 'quick';

  const [menuOpen, setMenuOpen] = useState(false);
  const [showDeep, setShowDeep] = useState(depth === 'deep');
  const [activeSec, setActiveSec] = useState<SecId>('open');

  const [guidedChoice, setGuidedChoice] = useState<number | null>(null);
  const [guidedChecked, setGuidedChecked] = useState(false);
  const [indepInput, setIndepInput] = useState('');
  const [indepHint, setIndepHint] = useState(false);
  const [indepResult, setIndepResult] = useState<{ correct: boolean; feedback: string } | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetPinned, setSheetPinned] = useState(false);
  const [viewerDocId, setViewerDocId] = useState(topic.citations[0]?.sourceId ?? meta.sources[0]?.id ?? '');
  const [viewerPage, setViewerPage] = useState(topic.citations[0]?.pdfPage ?? 1);
  const [viewerLabel, setViewerLabel] = useState<string | undefined>(topic.citations[0]?.printedLabel);
  const [viewerRot, setViewerRot] = useState<0 | 90 | 180 | 270>(0);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const sections = useMemo<SecId[]>(() => {
    if (isQuick) return ['open', 'visual', 'check', 'practice'];
    const s: SecId[] = ['open', 'visual', 'how'];
    if (topic.originalSlides.length) s.push('lecture');
    s.push('check', 'example', 'myths', 'practice');
    return s;
  }, [isQuick, topic.id]);

  // Reset per topic
  useEffect(() => {
    setGuidedChoice(null);
    setGuidedChecked(false);
    setIndepInput('');
    setIndepHint(false);
    setIndepResult(null);
    setShowDeep(depth === 'deep');
    setMenuOpen(false);
    setActiveSec('open');
    if (topic.citations[0]) {
      setViewerDocId(topic.citations[0].sourceId);
      setViewerPage(topic.citations[0].pdfPage);
      setViewerLabel(topic.citations[0].printedLabel);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [topic.id]);

  // Tell the shell whether the page opens on a photograph (bar turns transparent over it)
  useEffect(() => {
    document.body.dataset.photoTop = photo && !focusMode ? '1' : '0';
    window.dispatchEvent(new Event('scroll'));
    return () => {
      document.body.dataset.photoTop = '0';
    };
  }, [photo, focusMode]);

  // Section tracking for the lesson rail
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-sec]'));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActiveSec(vis[0].target.getAttribute('data-sec') as SecId);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [topic.id, sections]);

  // Esc closes the source sheet
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sheetPinned) setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen, sheetPinned]);

  const goSec = (id: SecId) => {
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  };

  const openCitation = (c: CourseSourceRef) => {
    setViewerDocId(c.sourceId);
    setViewerPage(c.pdfPage);
    setViewerLabel(c.printedLabel);
    setViewerRot(0);
    setSheetOpen(true);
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

  // Same grading logic as the previous Learn view (unchanged behaviour)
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
        ? ip.modelAnswer
        : `You entered "${raw}"; the expected value is ${ip.numericExpected.value}${ip.numericExpected.unitHint ?? ''}. ${ip.modelAnswer}`;
    } else if (ip.acceptedKeywords && ip.acceptedKeywords.length > 0) {
      const low = raw.toLowerCase();
      const hits = ip.acceptedKeywords.filter((g) => g.some((kw) => low.includes(kw.toLowerCase()))).length;
      ok = hits / ip.acceptedKeywords.length >= 0.75;
      feedback = ok
        ? `You covered ${hits} of ${ip.acceptedKeywords.length} key ideas. Model answer: ${ip.modelAnswer}`
        : `You covered ${hits} of ${ip.acceptedKeywords.length} key ideas (${ip.rubricNote}). Model answer: ${ip.modelAnswer}`;
    }
    setIndepResult({ correct: ok, feedback });
    onRecordAttempt(topic.id, {
      correct: ok,
      assisted: indepHint,
      mistakeNote: ok ? undefined : `Missed independent practice on ${topic.shortTitle}`,
    });
  };

  const guidedOk = guidedChecked && guidedChoice === topic.guidedCheck.correctIndex;
  const gradingBasis =
    topic.independentPractice.type === 'calculation' ? 'Verified Course Key' : 'Source-Grounded Rubric (AI-Judged)';

  const lab = (
    <div className="fl-lab">
      <CourseVisualLab visualLabId={topic.visualLabId} />
    </div>
  );

  const Cite: React.FC<{ c: CourseSourceRef }> = ({ c }) => (
    <button type="button" className="fl-cite" onClick={() => openCitation(c)}>
      {c.printedLabel}
    </button>
  );

  return (
    <div className={`fl ${sheetOpen && sheetPinned ? 'with-pinned' : ''}`} ref={rootRef}>
      {/* ───────── Lesson rail: topic switcher, section progress, depth, sources ───────── */}
      <div className="fl-rail no-print" role="navigation" aria-label="Lesson">
        <div className="fl-rail-left">
          <button
            type="button"
            className="fl-topics-btn"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="fl-topics-n">
              {idx + 1}/{meta.topics.length}
            </span>
            <span className="fl-topics-t">{topic.shortTitle}</span>
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="forge-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="fl-topics-menu" role="menu">
                {meta.topics.map((t, i) => {
                  const p = progress.concepts[t.id];
                  const ph = TOPIC_PHOTO[t.id];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitem"
                      className={`fl-topic-row ${t.id === topic.id ? 'on' : ''}`}
                      onClick={() => onSelectTopic(t.id)}
                    >
                      <span className="fl-topic-thumb" style={ph ? { backgroundImage: `url(${ph.src})` } : undefined}>
                        {!ph && <span>{i + 1}</span>}
                      </span>
                      <span className="fl-topic-txt">
                        <strong>{t.title}</strong>
                        <span>
                          {t.chapterLabel} · {t.estimatedMinutes} min · {MASTERY_TEXT[p?.mastery ?? 'not_learned']}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <ol className="fl-secs" aria-label="Sections">
          {sections.map((s) => (
            <li key={s}>
              <button
                type="button"
                className={`fl-sec ${activeSec === s ? 'on' : ''} ${sections.indexOf(s) < sections.indexOf(activeSec) ? 'past' : ''}`}
                onClick={() => goSec(s)}
                aria-current={activeSec === s ? 'step' : undefined}
              >
                <span className="fl-sec-dot" aria-hidden="true" />
                <span className="fl-sec-label">{SEC_LABEL[s]}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="fl-rail-right">
          <div className="fl-seg" role="group" aria-label="Depth">
            {(['quick', 'standard', 'deep'] as ExplanationDepth[]).map((d) => (
              <button key={d} type="button" aria-pressed={depth === d} onClick={() => onSetDepth(d)}>
                {d === 'quick' ? 'Quick' : d === 'standard' ? 'Standard' : 'Deep'}
              </button>
            ))}
          </div>
          <button type="button" className={`fl-rail-btn ${sheetOpen ? 'on' : ''}`} onClick={() => setSheetOpen((o) => !o)}>
            Sources
          </button>
          <button type="button" className="fl-rail-btn icon" onClick={onToggleFocusMode} title={focusMode ? 'Exit focus (Esc)' : 'Focus mode'}>
            {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* ───────── Opening ───────── */}
      {photo ? (
        <header className="fl-hero" data-sec="open">
          <img className="fl-hero-img" src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} />
          <div className="fl-hero-scrim" />
          <div className="fl-hero-body">
            <p className="fl-kicker">
              {topic.unitTitle} · {topic.chapterLabel} · {topic.estimatedMinutes} min
              {topic.examYield === 'High' ? ' · High exam yield' : ''}
            </p>
            <h1 className={`fl-title ${topic.title.length > 46 ? 'long' : ''}`}>{topic.title}</h1>
            <p className="fl-lead">{topic.whatToUnderstand}</p>
            <div className="fl-hero-actions">
              <button type="button" className="fl-btn light" onClick={() => goSec(isQuick ? 'visual' : 'how')}>
                Start reading <ArrowDown size={15} />
              </button>
              <span className="fl-mastery">
                <span className={`fl-mdot m-${conceptProg?.mastery ?? 'not_learned'}`} />
                {MASTERY_TEXT[conceptProg?.mastery ?? 'not_learned']}
              </span>
            </div>
          </div>
          <a className="fl-credit" href={photo.sourcePage} target="_blank" rel="noreferrer">
            {photo.caption} · {photo.credit}
          </a>
        </header>
      ) : (
        <header className="fl-hero diagram" data-sec="open">
          <div className="fl-hero-body">
            <p className="fl-kicker">
              {topic.unitTitle} · {topic.chapterLabel} · {topic.estimatedMinutes} min
              {topic.examYield === 'High' ? ' · High exam yield' : ''}
            </p>
            <h1 className={`fl-title ${topic.title.length > 46 ? 'long' : ''}`}>{topic.title}</h1>
            <p className="fl-lead">{topic.whatToUnderstand}</p>
            <div className="fl-hero-actions">
              <button type="button" className="fl-btn" onClick={() => goSec(isQuick ? 'check' : 'how')}>
                Start reading <ArrowDown size={15} />
              </button>
              <span className="fl-mastery">
                <span className={`fl-mdot m-${conceptProg?.mastery ?? 'not_learned'}`} />
                {MASTERY_TEXT[conceptProg?.mastery ?? 'not_learned']}
              </span>
            </div>
          </div>
          <div className="fl-hero-figure" data-sec="visual">
            <p className="fl-eyebrow">Explore · {topic.visualSpotGuide}</p>
            {lab}
          </div>
        </header>
      )}

      {topic.missingNotices && topic.missingNotices.length > 0 && (
        <aside className="fl-missing" aria-label="Missing course materials">
          {topic.missingNotices.map((n) => (
            <p key={n.id}>
              <strong>{n.title}.</strong> {n.detail}
              {n.supplementalResource && (
                <>
                  {' '}
                  <a href={n.supplementalResource.url} target="_blank" rel="noreferrer">
                    Supplemental ({n.supplementalResource.org}): {n.supplementalResource.label}
                  </a>{' '}
                  <span className="fl-dim">({n.supplementalResource.note})</span>
                </>
              )}
            </p>
          ))}
        </aside>
      )}

      {/* ───────── Intro + key terms (photo topics only; diagram topics show the lab up top) ───────── */}
      {!isQuick && (
        <section className="fl-intro">
          <p className="fl-intro-text">{topic.simpleIntro}</p>
          <dl className="fl-terms">
            <dt className="fl-eyebrow" style={{ gridColumn: '1 / -1' }}>Terms to know first</dt>
            {topic.symbolsAndTerms.map((item) => (
              <React.Fragment key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.meaning}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      )}

      {/* ───────── The visual: canvas band (map-like) or figure band ───────── */}
      {photo && (
        <section className={`fl-visual ${layout}`} data-sec="visual" aria-label="Interactive visual">
          <div className="fl-visual-head">
            <p className="fl-eyebrow">Explore</p>
            <p className="fl-visual-guide">{topic.visualSpotGuide}</p>
          </div>
          {lab}
        </section>
      )}

      {isQuick ? (
        <section className="fl-essay quick">
          <div className="fl-essay-main">
            <p className="fl-rule">{topic.coreRuleOrTakeaway}</p>
            <ul className="fl-bullets">
              {topic.quickBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <>
          {/* ───────── How it works: essay with margin notes (Folio) ───────── */}
          <section className="fl-essay" data-sec="how">
            <div className="fl-essay-main">
              <h2 className="fl-h2">How it works</h2>
              <p className="fl-rule">{topic.coreRuleOrTakeaway}</p>
              {topic.structuredExplanation.map((para, i) => (
                <p key={i} className="fl-p">
                  {para}
                </p>
              ))}
              {topic.deepNotes.length > 0 && (
                <div className="fl-deep">
                  <button type="button" className="fl-link" onClick={() => setShowDeep((v) => !v)} aria-expanded={showDeep}>
                    {showDeep ? 'Hide' : 'Go deeper'}: {topic.deepNotes.length} more notes
                  </button>
                  {showDeep && (
                    <ul className="fl-bullets">
                      {topic.deepNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <aside className="fl-margin" aria-label="Sources for this section">
              <p className="fl-eyebrow">Where this comes from</p>
              <ul className="fl-cites">
                {topic.citations.map((c) => (
                  <li key={`${c.sourceId}-${c.pdfPage}-${c.printedLabel}`}>
                    <Cite c={c} />
                  </li>
                ))}
              </ul>
              <p className="fl-dim fl-small">Opens the original PDF at that page. Slide and printed page numbers are shown separately from the PDF page.</p>
            </aside>
          </section>

          {/* ───────── From lecture: the professor's slides, large ───────── */}
          {topic.originalSlides.length > 0 && (
            <section className="fl-slides" data-sec="lecture" aria-label="Original lecture slides">
              <div className="fl-slides-head">
                <p className="fl-eyebrow">From lecture</p>
                <h2 className="fl-h2">What the slides show</h2>
              </div>
              <div className={`fl-slides-row n${Math.min(topic.originalSlides.length, 3)}`}>
                {topic.originalSlides.map((sl) => {
                  const ref: CourseSourceRef = {
                    sourceId: sl.sourceId,
                    pdfPage: sl.pdfPage,
                    slideNumber: sl.printedSlideNumber ?? undefined,
                    printedLabel: `${sl.lectureDate} · Slide ${sl.printedSlideNumber ?? '?'} (PDF p. ${sl.pdfPage})`,
                  };
                  return (
                    <figure key={sl.id} className="fl-slide">
                      <button type="button" className="fl-slide-img" onClick={() => openCitation(ref)} aria-label={`Open ${sl.title} in the source PDF`}>
                        <img src={sl.imageUrl} alt={sl.title} loading="lazy" />
                      </button>
                      <figcaption>
                        <strong>{sl.title}</strong>
                        <span className="fl-obs">Observed: {sl.observedCaption}</span>
                        {sl.inferredTeachingIntent && <span className="fl-dim">Inferred context: {sl.inferredTeachingIntent}</span>}
                        <Cite c={ref} />
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* ───────── Optional check ───────── */}
      <section className="fl-check" data-sec="check" aria-label="Optional check">
        <div className="fl-check-q">
          <p className="fl-eyebrow">Check yourself · optional</p>
          <p className="fl-q">{topic.guidedCheck.prompt}</p>
        </div>
        <div className="fl-choices" role="radiogroup" aria-label="Answer choices">
          {topic.guidedCheck.options.map((opt, i) => {
            const state =
              guidedChecked && i === topic.guidedCheck.correctIndex
                ? 'right'
                : guidedChecked && guidedChoice === i
                  ? 'wrong'
                  : guidedChoice === i
                    ? 'chosen'
                    : '';
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={guidedChoice === i}
                className={`fl-choice ${state}`}
                onClick={() => {
                  setGuidedChoice(i);
                  setGuidedChecked(false);
                }}
              >
                <span className="fl-choice-k">{String.fromCharCode(65 + i)}</span>
                <span>{opt}</span>
              </button>
            );
          })}
          <div className="fl-check-actions">
            <button type="button" className="fl-btn" disabled={guidedChoice === null || guidedChecked} onClick={handleCheckGuided}>
              Check
            </button>
            {!guidedChecked && <span className="fl-dim fl-small">Skip it if you like. Nothing is locked.</span>}
          </div>
          {guidedChecked && (
            <div className={`fl-verdict ${guidedOk ? 'ok' : 'err'}`} aria-live="polite">
              <strong>{guidedOk ? 'Right.' : 'Not quite.'}</strong> {topic.guidedCheck.explanation} <Cite c={topic.guidedCheck.citation} />
            </div>
          )}
        </div>
      </section>

      {!isQuick && (
        <>
          {/* ───────── Worked example ───────── */}
          <section className="fl-worked" data-sec="example">
            <div className="fl-worked-head">
              <p className="fl-eyebrow">Worked example</p>
              <h2 className="fl-h2">{topic.workedExample.title}</h2>
              <p className="fl-dim">{topic.workedExample.context}</p>
            </div>
            <ol className="fl-steps">
              {topic.workedExample.steps.map((st, i) => (
                <li key={i}>
                  <span className="fl-step-n">{i + 1}</span>
                  <p>{st.replace(/^\s*(?:step\s*)?\d+[.):]\s*/i, '')}</p>
                </li>
              ))}
            </ol>
            <p className="fl-takeaway">
              <span className="fl-eyebrow">Takeaway</span>
              {topic.workedExample.takeaway}
            </p>
          </section>

          {/* ───────── Misconceptions ───────── */}
          <section className="fl-myths" data-sec="myths">
            <h2 className="fl-h2">Easy to get wrong</h2>
            <div className="fl-myth-list">
              {topic.misconceptions.map((m, i) => (
                <div key={i} className="fl-myth">
                  <p className="fl-myth-m">
                    <span className="fl-eyebrow">It’s tempting to think</span>
                    {m.myth}
                  </p>
                  <p className="fl-myth-r">
                    <span className="fl-eyebrow ok">Actually</span>
                    {m.reality} {m.citation && <Cite c={m.citation} />}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ───────── Independent practice ───────── */}
      <section className="fl-practice" data-sec="practice" aria-label="Practice on your own">
        <div className="fl-practice-inner">
          <div className="fl-practice-meta">
            <span>Practice on your own · counts toward mastery</span>
            <span>Independent streak {conceptProg?.independentStreak ?? 0} of 3</span>
          </div>
          <p className="fl-q big">{topic.independentPractice.prompt}</p>
          {topic.independentPractice.type === 'calculation' ? (
            <input
              type="text"
              inputMode="decimal"
              className="fl-input mono"
              placeholder={topic.independentPractice.placeholder}
              value={indepInput}
              onChange={(e) => {
                setIndepInput(e.target.value);
                setIndepResult(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleCheckIndependent()}
              aria-label="Your answer"
            />
          ) : (
            <textarea
              className="fl-input"
              rows={4}
              placeholder={topic.independentPractice.placeholder}
              value={indepInput}
              onChange={(e) => {
                setIndepInput(e.target.value);
                setIndepResult(null);
              }}
              aria-label="Your answer"
            />
          )}
          <div className="fl-check-actions">
            <button type="button" className="fl-btn" disabled={!indepInput.trim()} onClick={handleCheckIndependent}>
              Check my answer
            </button>
            <button type="button" className="fl-link" onClick={() => setIndepHint((h) => !h)}>
              <Lightbulb size={14} /> {indepHint ? 'Hide hint' : 'Show a hint (counts as assisted)'}
            </button>
            <button type="button" className="fl-link" onClick={onOpenExam}>
              Open the practice exam <ArrowRight size={14} />
            </button>
          </div>
          {indepHint && (
            <p className="fl-hint">
              <strong>Hint.</strong> {topic.independentPractice.hint}
            </p>
          )}
          {indepResult && (
            <div className={`fl-verdict ${indepResult.correct ? 'ok' : 'err'}`} aria-live="polite">
              <strong>
                {indepResult.correct
                  ? indepHint
                    ? 'Correct, with a hint. Try one without hints for independent credit.'
                    : 'Correct, on your own. +1 toward mastery.'
                  : 'Not there yet.'}
              </strong>{' '}
              {indepResult.feedback}
              <span className="fl-basis">
                Grading basis: {gradingBasis} · <Cite c={topic.independentPractice.citation} />
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ───────── Bridge to the next concept ───────── */}
      <nav className="fl-next" aria-label="Next and previous concepts">
        {nextTopic ? (
          <button type="button" className={`fl-next-plate ${nextPhoto ? 'photo' : ''}`} onClick={() => onSelectTopic(nextTopic.id)}>
            {nextPhoto && <img src={nextPhoto.src} alt="" style={{ objectPosition: nextPhoto.focus }} loading="lazy" />}
            <span className="fl-next-body">
              <span className="fl-eyebrow">Next concept</span>
              <span className="fl-next-title">{nextTopic.title}</span>
              <span className="fl-next-sub">
                {nextTopic.chapterLabel} · {nextTopic.estimatedMinutes} min <ArrowRight size={16} />
              </span>
            </span>
          </button>
        ) : (
          <div className="fl-next-end">
            <p className="fl-eyebrow">End of the course concepts</p>
            <p className="fl-next-title">Test the whole exam</p>
            <button type="button" className="fl-btn" onClick={onOpenExam}>
              Open the practice exam <ArrowRight size={15} />
            </button>
          </div>
        )}
        {prevTopic && (
          <button type="button" className="fl-prev" onClick={() => onSelectTopic(prevTopic.id)}>
            <ArrowLeft size={14} /> Previous: {prevTopic.title}
          </button>
        )}
      </nav>

      {/* ───────── Source sheet ───────── */}
      {sheetOpen && (
        <>
          {!sheetPinned && <div className="fl-sheet-scrim" onClick={() => setSheetOpen(false)} />}
          <aside className={`fl-sheet ${sheetPinned ? 'pinned' : ''}`} role="dialog" aria-label="Original source">
            <PdfSourceViewer
              sources={meta.sources}
              sourceId={viewerDocId}
              pdfPage={viewerPage}
              rotation={viewerRot}
              highlightLabel={viewerLabel}
              onChangeSource={(sid, pg) => {
                setViewerDocId(sid);
                setViewerPage(pg ?? 1);
              }}
              onChangePage={setViewerPage}
              onRotate={() => setViewerRot((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
              headerActions={
                <>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setSheetPinned((p) => !p)}
                    title={sheetPinned ? 'Unpin' : 'Pin beside the lesson'}
                  >
                    {sheetPinned ? <PinOff size={15} /> : <Pin size={15} />}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setSheetOpen(false)} title="Close (Esc)">
                    <X size={15} />
                  </button>
                </>
              }
            />
          </aside>
        </>
      )}
    </div>
  );
};
