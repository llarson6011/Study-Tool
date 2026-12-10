import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  X,
} from 'lucide-react';
import type { ExplanationDepth } from '../../types';
import type { ConceptMasteryLevel, CourseSourceRef, WorkspaceProgressState } from '../../types/courses';
import type { ActiveWorkspaceMeta } from '../../data/courseRegistry';
import { CourseVisualLab } from '../CourseVisualLabs';
import { PdfSourceViewer } from '../PdfSourceViewer';
import { TOPIC_PHOTO } from '../../design/imagery';
import { COMPOSITION_LABEL, Composition, TOPIC_COMPOSITION, readForgeUi, writeForgeUi } from '../../design/compositions';
import {
  ENSO_FLIPS,
  ENSO_REGIONS,
  EnsoMode,
  EnsoRegion,
  PacificMap,
  PacificSection,
  PacificSectionLabels,
  judgeUpwellingClick,
} from './PacificLens';

/**
 * Forge Learn It: one learning engine, three compositions (Atlas, Folio, Lens).
 * Every composition renders the same topic data, the same checks and practice, the same
 * source viewer and records to the same mastery store. Only the arrangement changes.
 */

const MASTERY_TEXT: Record<ConceptMasteryLevel, string> = {
  not_learned: 'Not started',
  recognized: 'Recognized, not yet explained',
  assisted: 'Solved with help',
  understood: 'Understood · building a streak',
  independent_mastery: 'Mastered on your own',
};

type SecId = 'open' | 'visual' | 'how' | 'lecture' | 'check' | 'example' | 'myths' | 'practice';
const SEC_LABEL: Record<SecId, string> = {
  open: 'Intro',
  visual: 'Explore',
  how: 'Explanation',
  lecture: 'Lecture',
  check: 'Check',
  example: 'Example',
  myths: 'Pitfalls',
  practice: 'Practice',
};
const DEPTH_LABEL: Record<ExplanationDepth, { name: string; blurb: string }> = {
  quick: { name: 'Quick review', blurb: 'Rule, key points, check and practice' },
  standard: { name: 'Standard', blurb: 'The full visual lesson' },
  deep: { name: 'Deep', blurb: 'Everything, with extra notes open' },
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
  const mastery = conceptProg?.mastery ?? 'not_learned';
  const photo = TOPIC_PHOTO[topic.id] ?? null;
  const nextPhoto = nextTopic ? TOPIC_PHOTO[nextTopic.id] ?? null : null;
  const isQuick = depth === 'quick';
  const isEnso = topic.visualLabId === 'g178-oceans-enso';

  const defaultLayout: Composition = TOPIC_COMPOSITION[topic.id] ?? (photo ? 'atlas' : 'folio');
  const [layout, setLayout] = useState<Composition>(() => readForgeUi().topics[topic.id]?.layout ?? defaultLayout);
  const [returning, setReturning] = useState<boolean>(() => !!readForgeUi().topics[topic.id]?.visited);
  const [resumeNote, setResumeNote] = useState<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [showDeep, setShowDeep] = useState(depth === 'deep');
  const [activeSec, setActiveSec] = useState<SecId>('open');

  const [guidedChoice, setGuidedChoice] = useState<number | null>(null);
  const [guidedChecked, setGuidedChecked] = useState(false);
  const [indepInput, setIndepInput] = useState('');
  const [indepHint, setIndepHint] = useState(false);
  const [indepResult, setIndepResult] = useState<{ correct: boolean; feedback: string } | null>(null);

  // Lens (El Niño) canvas state
  const [ensoMode, setEnsoMode] = useState<EnsoMode>('normal');
  const [ensoRegion, setEnsoRegion] = useState<EnsoRegion>('peru');
  const [mapTask, setMapTask] = useState<null | { tries: number; mark: { x: number; y: number; showAnswer: boolean; ok: boolean } | null; verdict: 'right' | 'west' | 'open' | null }>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetPinned, setSheetPinned] = useState(false);
  const [viewerDocId, setViewerDocId] = useState(topic.citations[0]?.sourceId ?? meta.sources[0]?.id ?? '');
  const [viewerPage, setViewerPage] = useState(topic.citations[0]?.pdfPage ?? 1);
  const [viewerLabel, setViewerLabel] = useState<string | undefined>(topic.citations[0]?.printedLabel);
  const [viewerRot, setViewerRot] = useState<0 | 90 | 180 | 270>(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const restoring = useRef(false);

  const sections = useMemo<SecId[]>(() => {
    if (isQuick) return ['open', 'visual', 'how', 'check', 'practice'];
    const s: SecId[] = ['open', 'visual', 'how'];
    if (topic.originalSlides.length) s.push('lecture');
    s.push('check', 'example', 'myths', 'practice');
    return s;
  }, [isQuick, topic.id]);

  // Per-topic reset + resume
  useEffect(() => {
    const ui = readForgeUi();
    const saved = ui.topics[topic.id];
    setLayout(saved?.layout ?? defaultLayout);
    setReturning(!!saved?.visited);
    setGuidedChoice(null);
    setGuidedChecked(false);
    setIndepInput('');
    setIndepHint(false);
    setIndepResult(null);
    setShowDeep(depth === 'deep');
    setMenuOpen(false);
    setViewOpen(false);
    setMapTask(null);
    setEnsoMode('normal');
    setEnsoRegion('peru');
    setActiveSec('open');
    setResumeNote(null);
    if (topic.citations[0]) {
      setViewerDocId(topic.citations[0].sourceId);
      setViewerPage(topic.citations[0].pdfPage);
      setViewerLabel(topic.citations[0].printedLabel);
    }
    writeForgeUi((s) => {
      s.lastTopic[meta.id] = topic.id;
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const resumeSec = saved?.sec as SecId | undefined;
    if (saved?.visited && resumeSec && resumeSec !== 'open') {
      restoring.current = true;
      window.setTimeout(() => {
        const el = rootRef.current?.querySelector<HTMLElement>(`[data-sec="${resumeSec}"]`);
        if (el) {
          window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 118, behavior: 'instant' as ScrollBehavior });
          setResumeNote(SEC_LABEL[resumeSec]);
        }
        window.setTimeout(() => (restoring.current = false), 400);
      }, 80);
    }
    const t = window.setTimeout(() => writeForgeUi((s) => {
      s.topics[topic.id] = { ...s.topics[topic.id], visited: true };
    }), 5000);
    return () => window.clearTimeout(t);
  }, [topic.id]);

  // Bar transparency over full-bleed Atlas photo
  const fullPhoto = layout === 'atlas' && !!photo && !returning && !focusMode;
  useEffect(() => {
    document.body.dataset.photoTop = fullPhoto ? '1' : '0';
    window.dispatchEvent(new Event('scroll'));
    return () => {
      document.body.dataset.photoTop = '0';
    };
  }, [fullPhoto]);

  // Section tracking → rail + resume memory
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-sec]'));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActiveSec(vis[0].target.getAttribute('data-sec') as SecId);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [topic.id, sections, layout, returning]);

  useEffect(() => {
    if (restoring.current) return;
    const t = window.setTimeout(
      () =>
        writeForgeUi((s) => {
          s.topics[topic.id] = { ...s.topics[topic.id], sec: activeSec, at: Date.now(), ...(activeSec !== 'open' ? { visited: true } : {}) };
        }),
      600,
    );
    return () => window.clearTimeout(t);
  }, [activeSec, topic.id]);

  // Keys: Esc closes sheet; [ and ] move between concepts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt.closest('input, textarea, select')) return;
      if (e.key === 'Escape') {
        if (sheetOpen && !sheetPinned) setSheetOpen(false);
        setMenuOpen(false);
        setViewOpen(false);
      }
      if (e.key === '[' && prevTopic) onSelectTopic(prevTopic.id);
      if (e.key === ']' && nextTopic) onSelectTopic(nextTopic.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen, sheetPinned, prevTopic, nextTopic]);

  const chooseLayout = (c: Composition) => {
    setLayout(c);
    writeForgeUi((s) => {
      s.topics[topic.id] = { ...s.topics[topic.id], layout: c === defaultLayout ? undefined : c };
    });
  };

  const goSec = (id: SecId) => {
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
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

  // Same grading logic as the original Learn view (unchanged behaviour)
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

  const cite = (c: CourseSourceRef, key?: string) => (
    <button key={key} type="button" className="fl-cite" onClick={() => openCitation(c)}>
      {c.printedLabel}
    </button>
  );
  const kicker = `${topic.unitTitle} · ${topic.chapterLabel} · ${topic.estimatedMinutes} min${topic.examYield === 'High' ? ' · High exam yield' : ''}`;
  const masteryLine = (
    <span className="fl-mastery">
      <span className={`fl-mdot m-${mastery}`} />
      {MASTERY_TEXT[mastery]}
    </span>
  );
  const lab = (
    <div className="fl-lab">
      <CourseVisualLab visualLabId={topic.visualLabId} />
    </div>
  );
  const sourceList = (
    <ul className="fl-cites">
      {topic.citations.map((c) => (
        <li key={`${c.sourceId}-${c.pdfPage}-${c.printedLabel}`}>{cite(c)}</li>
      ))}
    </ul>
  );

  /* ════════════════ Shared section blocks (identical in every composition) ════════════════ */

  const termsBlock = (
    <div className="fl-terms-wrap">
      <p className="fl-eyebrow">Terms to know first</p>
      <dl className="fl-terms2">
        {topic.symbolsAndTerms.map((item) => (
          <div key={item.term}>
            <dt>{item.term}</dt>
            <dd>{item.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  const explanationBody = (
    <>
      <p className="fl-rule">{topic.coreRuleOrTakeaway}</p>
      {isQuick ? (
        <ul className="fl-bullets">
          {topic.quickBullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      ) : (
        <>
          {topic.structuredExplanation.map((para, i) => (
            <p key={i} className="fl-p">
              {para}
            </p>
          ))}
          {topic.deepNotes.length > 0 && (
            <div className="fl-deep">
              <button type="button" className="fl-link" onClick={() => setShowDeep((v) => !v)} aria-expanded={showDeep}>
                {showDeep ? 'Hide the extra notes' : `Go deeper: ${topic.deepNotes.length} more ${topic.deepNotes.length === 1 ? 'note' : 'notes'}`}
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
        </>
      )}
    </>
  );

  const slideFigs = (cols: boolean) => (
    <div className={`fl-slides-row ${cols ? `n${Math.min(topic.originalSlides.length, 3)}` : 'stack'}`}>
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
              {sl.inferredTeachingIntent && <span className="fl-note">Inferred context: {sl.inferredTeachingIntent}</span>}
              {cite(ref)}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );

  const checkBlock = (
    <>
      <div className="fl-check-q">
        <p className="fl-eyebrow">Check yourself · optional</p>
        <p className="fl-q">{topic.guidedCheck.prompt}</p>
      </div>
      <div className="fl-choices" role="radiogroup" aria-label="Answer choices">
        {topic.guidedCheck.options.map((opt, i) => {
          const st =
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
              className={`fl-choice ${st}`}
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
          {!guidedChecked && <span className="fl-note">Optional. Nothing is locked.</span>}
        </div>
        {guidedChecked && (
          <div className={`fl-verdict ${guidedOk ? 'ok' : 'err'}`} aria-live="polite">
            <strong>{guidedOk ? 'Right.' : 'Not quite.'}</strong> {topic.guidedCheck.explanation} {cite(topic.guidedCheck.citation)}
          </div>
        )}
      </div>
    </>
  );

  const workedBlock = (
    <>
      <div className="fl-worked-head">
        <p className="fl-eyebrow">Worked example</p>
        <h2 className="fl-h2">{topic.workedExample.title}</h2>
        <p className="fl-context">{topic.workedExample.context}</p>
      </div>
      <div>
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
      </div>
    </>
  );

  const mythsBlock = (
    <>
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
              {m.reality} {m.citation && cite(m.citation)}
            </p>
          </div>
        ))}
      </div>
    </>
  );

  const practiceBlock = (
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
              Grading basis: {gradingBasis} · {cite(topic.independentPractice.citation)}
            </span>
          </div>
        )}
      </div>
    </section>
  );

  const missingBlock =
    topic.missingNotices && topic.missingNotices.length > 0 ? (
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
                ({n.supplementalResource.note})
              </>
            )}
          </p>
        ))}
      </aside>
    ) : null;

  /* ════════════════ Openings (where compositions differ) ════════════════ */

  const heroActions = (light: boolean) => (
    <div className="fl-hero-actions">
      <button type="button" className={`fl-btn ${light ? 'light' : ''}`} onClick={() => goSec('how')}>
        Start reading <ArrowDown size={15} />
      </button>
      {masteryLine}
    </div>
  );

  const atlasOpening =
    photo && !returning ? (
      <header className="fl-hero" data-sec="open">
        <img className="fl-hero-img" src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} />
        <div className="fl-hero-scrim" />
        <div className="fl-hero-body">
          <p className="fl-kicker">{kicker}</p>
          <h1 className={`fl-title ${topic.title.length > 46 ? 'long' : ''}`}>{topic.title}</h1>
          <p className="fl-lead">{topic.whatToUnderstand}</p>
          {heroActions(true)}
        </div>
        <a className="fl-credit" href={photo.sourcePage} target="_blank" rel="noreferrer">
          {photo.caption} · {photo.credit}
        </a>
      </header>
    ) : photo ? (
      <header className="fl-band" data-sec="open">
        <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} />
        <div className="fl-band-body">
          <p className="fl-kicker">{kicker}</p>
          <h1 className="fl-band-title">{topic.title}</h1>
          <div className="fl-band-actions">
            {masteryLine}
            <button type="button" className="fl-link light" onClick={() => setReturning(false)}>
              Show the full introduction
            </button>
          </div>
        </div>
        <a className="fl-credit" href={photo.sourcePage} target="_blank" rel="noreferrer">
          {photo.credit}
        </a>
      </header>
    ) : (
      <header className="fl-hero diagram" data-sec="open">
        <div className="fl-hero-body">
          <p className="fl-kicker">{kicker}</p>
          <h1 className={`fl-title ${topic.title.length > 46 ? 'long' : ''}`}>{topic.title}</h1>
          <p className="fl-lead">{topic.whatToUnderstand}</p>
          {heroActions(false)}
        </div>
        <div className="fl-hero-figure" data-sec="visual">
          <p className="fl-visual-guide small">{topic.visualSpotGuide}</p>
          {lab}
        </div>
      </header>
    );

  const folioOpening = (
    <header className="fo-open" data-sec="open">
      <div className="fo-open-main">
        <p className="fl-kicker">{kicker}</p>
        <h1 className={`fo-title ${topic.title.length > 46 ? 'long' : ''}`}>{topic.title}</h1>
        <p className="fo-lead">{topic.whatToUnderstand}</p>
        <div className="fl-hero-actions">{masteryLine}</div>
      </div>
      {photo ? (
        <figure className="fo-open-photo">
          <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} />
          <figcaption>
            <a href={photo.sourcePage} target="_blank" rel="noreferrer">
              {photo.caption} · {photo.credit}
            </a>
          </figcaption>
        </figure>
      ) : (
        topic.originalSlides[0] && (
          <figure className="fo-open-photo slide">
            <img src={topic.originalSlides[0].imageUrl} alt={topic.originalSlides[0].title} />
            <figcaption>
              {topic.originalSlides[0].lectureDate} · Slide {topic.originalSlides[0].printedSlideNumber ?? '?'} (PDF p. {topic.originalSlides[0].pdfPage})
            </figcaption>
          </figure>
        )
      )}
    </header>
  );

  const mapAnswer = (pt: { x: number; y: number }) => {
    if (!mapTask || mapTask.verdict === 'right') return;
    const verdict = judgeUpwellingClick(pt.x, pt.y);
    setMapTask({
      tries: mapTask.tries + 1,
      verdict,
      mark: { x: pt.x, y: pt.y, ok: verdict === 'right', showAnswer: verdict !== 'west' },
    });
  };

  const lensOpening = (
    <section className="ln" data-sec="open" aria-label="Interactive canvas">
      <aside className="ln-panel">
        <p className="fl-kicker">{kicker}</p>
        <h1 className="ln-title">{topic.title}</h1>
        {isEnso ? (
          mapTask ? (
            <div className="ln-task">
              <p className="fl-eyebrow">Find it on the map · optional, not scored</p>
              <p className="fl-q">El Niño is on. Click the place where cold, nutrient-rich upwelling shuts down and the fishery collapses.</p>
              {mapTask.verdict === null && <p className="ln-hint">Click anywhere on the map.</p>}
              {mapTask.verdict === 'right' && (
                <div className="fl-verdict ok" aria-live="polite">
                  <strong>Yes, the Peru coast.</strong> {ENSO_REGIONS.peru.nino}{' '}
                  {mapTask.tries === 1 ? 'First try.' : `Found in ${mapTask.tries} tries.`}
                </div>
              )}
              {mapTask.verdict === 'west' && (
                <div className="fl-verdict err" aria-live="polite">
                  <strong>That’s the western Pacific.</strong> {ENSO_REGIONS.pool.nino} Upwelling happens where winds push water away from a coast. Look east.
                </div>
              )}
              {mapTask.verdict === 'open' && (
                <div className="fl-verdict err" aria-live="polite">
                  <strong>Close, but out in the open ocean.</strong> Upwelling happens right along the coast, where the trade winds push surface water offshore. The dashed outline marks the area.
                </div>
              )}
              <div className="fl-check-actions">
                <button type="button" className="fl-btn" onClick={() => setMapTask(null)}>
                  Back to exploring
                </button>
                <button type="button" className="fl-link" onClick={() => goSec('check')}>
                  Scored check below <ArrowDown size={14} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="ln-lead">{topic.coreRuleOrTakeaway}</p>
              <div className="fl-seg big" role="group" aria-label="Pacific state">
                {(['normal', 'nino', 'nina'] as EnsoMode[]).map((m) => (
                  <button key={m} type="button" aria-pressed={ensoMode === m} onClick={() => setEnsoMode(m)}>
                    {m === 'normal' ? 'Normal' : m === 'nino' ? 'El Niño' : 'La Niña'}
                  </button>
                ))}
              </div>
              <div className="ln-here" aria-live="polite">
                <h3>
                  {ENSO_REGIONS[ensoRegion].name}
                  {ensoMode !== 'normal' ? ` · ${ensoMode === 'nino' ? 'El Niño' : 'La Niña'}` : ''}
                </h3>
                <p>{ENSO_REGIONS[ensoRegion][ensoMode]}</p>
                <p className="ln-hint">Click another place on the map, or switch the state.</p>
              </div>
              {ensoMode === 'nino' && (
                <div className="ln-flips">
                  <p className="fl-eyebrow">What flips in El Niño</p>
                  <ol>
                    {ENSO_FLIPS.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ol>
                </div>
              )}
              <div className="ln-actions">
                <button
                  type="button"
                  className="fl-btn"
                  onClick={() => {
                    setEnsoMode('nino');
                    setMapTask({ tries: 0, mark: null, verdict: null });
                  }}
                >
                  Find it on the map
                </button>
                <button type="button" className="fl-link" onClick={() => goSec('how')}>
                  Read the explanation <ArrowDown size={14} />
                </button>
              </div>
            </>
          )
        ) : (
          <>
            <p className="ln-lead">{topic.whatToUnderstand}</p>
            <p className="ln-guide">{topic.visualSpotGuide}</p>
            <div className="ln-actions">
              <button type="button" className="fl-link" onClick={() => goSec('how')}>
                Read the explanation <ArrowDown size={14} />
              </button>
            </div>
          </>
        )}
        <div className="ln-sources">
          <p className="fl-eyebrow">Sources</p>
          {sourceList}
        </div>
      </aside>
      <div className="ln-stage" data-sec="visual">
        {isEnso ? (
          <>
            <div className="ln-map">
              <PacificMap
                mode={ensoMode}
                region={ensoRegion}
                onRegion={setEnsoRegion}
                onMapClick={mapTask ? mapAnswer : undefined}
                mark={mapTask?.mark ?? null}
              />
              <span className="ln-credit">Land: Natural Earth (public domain). Temperatures and winds are schematic.</span>
            </div>
            <div className="ln-xs">
              <PacificSection mode={ensoMode} />
              <PacificSectionLabels mode={ensoMode} />
            </div>
          </>
        ) : (
          <div className="ln-lab">{lab}</div>
        )}
      </div>
    </section>
  );

  /* ════════════════ Bodies ════════════════ */

  // Atlas body: wide bands
  const atlasBody = (
    <>
      {!isQuick && (
        <section className="fl-intro">
          <p className="fl-intro-text">{topic.simpleIntro}</p>
          {termsBlock}
        </section>
      )}
      {photo && (
        <section className={`fl-visual ${['g104-glaciers', 'g104-plate-boundaries'].includes(topic.visualLabId) ? 'canvas' : ''}`} data-sec="visual" aria-label="Interactive visual">
          <div className="fl-visual-head">
            <p className="fl-eyebrow">Explore</p>
            <p className="fl-visual-guide">{topic.visualSpotGuide}</p>
          </div>
          {lab}
        </section>
      )}
      <section className="fl-essay" data-sec="how">
        <div className="fl-essay-main">
          <h2 className="fl-h2">{isQuick ? 'The essentials' : 'How it works'}</h2>
          {explanationBody}
        </div>
        <aside className="fl-margin" aria-label="Sources for this section">
          <p className="fl-eyebrow">Where this comes from</p>
          {sourceList}
        </aside>
      </section>
      {!isQuick && topic.originalSlides.length > 0 && (
        <section className="fl-slides" data-sec="lecture" aria-label="Original lecture slides">
          <div className="fl-slides-head">
            <p className="fl-eyebrow">From lecture</p>
            <h2 className="fl-h2">What the slides show</h2>
          </div>
          {slideFigs(true)}
        </section>
      )}
      <section className="fl-check" data-sec="check" aria-label="Optional check">
        {checkBlock}
      </section>
      {!isQuick && (
        <>
          <section className="fl-worked" data-sec="example">
            {workedBlock}
          </section>
          <section className="fl-myths" data-sec="myths">
            {mythsBlock}
          </section>
        </>
      )}
      {practiceBlock}
    </>
  );

  // Folio + Lens body: essay rows (main column + margin)
  const essayBody = (
    <div className="fo">
      {!isQuick && (
        <section className="fo-row">
          <div className="fo-main">
            <p className="fo-intro">{topic.simpleIntro}</p>
          </div>
          <aside className="fo-side">{termsBlock}</aside>
        </section>
      )}
      {layout === 'folio' && (
        <section className="fo-row fo-figure" data-sec="visual" aria-label="Interactive figure">
          <div className="fo-wide">
            <p className="fl-eyebrow">Figure · interactive</p>
            <p className="fl-visual-guide">{topic.visualSpotGuide}</p>
            {lab}
          </div>
        </section>
      )}
      <section className="fo-row" data-sec="how">
        <div className="fo-main">
          <h2 className="fl-h2">{isQuick ? 'The essentials' : 'How it works'}</h2>
          {explanationBody}
        </div>
        <aside className="fo-side sticky">
          <p className="fl-eyebrow">Where this comes from</p>
          {sourceList}
          <p className="fl-note fl-small">Opens the original PDF at that page.</p>
        </aside>
      </section>
      {!isQuick && topic.originalSlides.length > 0 && (
        <section className="fo-row" data-sec="lecture" aria-label="Original lecture slides">
          <div className="fo-main">
            <p className="fl-eyebrow">From lecture</p>
            <h2 className="fl-h2">What the slides show</h2>
            {slideFigs(false)}
          </div>
        </section>
      )}
      <section className="fo-row fo-check" data-sec="check" aria-label="Optional check">
        <div className="fo-main">{checkBlock}</div>
      </section>
      {!isQuick && (
        <>
          <section className="fo-row fo-worked" data-sec="example">
            <div className="fo-main">{workedBlock}</div>
          </section>
          <section className="fo-row" data-sec="myths">
            <div className="fo-main">{mythsBlock}</div>
          </section>
        </>
      )}
      {practiceBlock}
    </div>
  );

  return (
    <div className={`fl comp-${layout} ${sheetOpen && sheetPinned ? 'with-pinned' : ''}`} ref={rootRef}>
      {/* ───────── Lesson rail ───────── */}
      <div className="fl-rail no-print" role="navigation" aria-label="Lesson">
        <div className="fl-rail-left">
          <button
            type="button"
            className="fl-step-btn"
            disabled={!prevTopic}
            onClick={() => prevTopic && onSelectTopic(prevTopic.id)}
            title={prevTopic ? `Previous concept: ${prevTopic.title}  [` : 'First concept'}
            aria-label="Previous concept"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="fl-step-btn"
            disabled={!nextTopic}
            onClick={() => nextTopic && onSelectTopic(nextTopic.id)}
            title={nextTopic ? `Next concept: ${nextTopic.title}  ]` : 'Last concept'}
            aria-label="Next concept"
          >
            <ChevronRight size={16} />
          </button>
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
                <p className="fl-menu-head">
                  {meta.courseCode} · {meta.examTitle}
                </p>
                {meta.topics.map((t, i) => {
                  const p = progress.concepts[t.id];
                  const ph = TOPIC_PHOTO[t.id];
                  const comp = readForgeUi().topics[t.id]?.layout ?? TOPIC_COMPOSITION[t.id] ?? 'atlas';
                  const needs = p && p.misses > 0 && p.mastery !== 'independent_mastery';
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
                          {COMPOSITION_LABEL[comp].name} · {t.estimatedMinutes} min · {MASTERY_TEXT[p?.mastery ?? 'not_learned']}
                          {needs ? ' · needs review' : ''}
                        </span>
                      </span>
                    </button>
                  );
                })}
                <p className="fl-menu-foot">
                  Tip: press <kbd>[</kbd> and <kbd>]</kbd> to move between concepts.
                </p>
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
          <div className="fl-view">
            <button type="button" className="fl-rail-btn" aria-haspopup="dialog" aria-expanded={viewOpen} onClick={() => setViewOpen((o) => !o)}>
              {COMPOSITION_LABEL[layout].name} · {DEPTH_LABEL[depth].name} <ChevronDown size={13} />
            </button>
            {viewOpen && (
              <>
                <div className="forge-backdrop" onClick={() => setViewOpen(false)} />
                <div className="fl-view-pop" role="dialog" aria-label="Lesson view">
                  <p className="fl-eyebrow">Layout</p>
                  {(['atlas', 'folio', 'lens'] as Composition[]).map((c) => (
                    <button key={c} type="button" className={`fl-opt ${layout === c ? 'on' : ''}`} aria-pressed={layout === c} onClick={() => chooseLayout(c)}>
                      <strong>
                        {COMPOSITION_LABEL[c].name}
                        {c === defaultLayout ? ' · suggested' : ''}
                      </strong>
                      <span>{COMPOSITION_LABEL[c].blurb}</span>
                    </button>
                  ))}
                  <p className="fl-eyebrow" style={{ marginTop: 12 }}>
                    Depth
                  </p>
                  {(['quick', 'standard', 'deep'] as ExplanationDepth[]).map((d) => (
                    <button key={d} type="button" className={`fl-opt ${depth === d ? 'on' : ''}`} aria-pressed={depth === d} onClick={() => onSetDepth(d)}>
                      <strong>{DEPTH_LABEL[d].name}</strong>
                      <span>{DEPTH_LABEL[d].blurb}</span>
                    </button>
                  ))}
                  <p className="fl-note fl-small" style={{ marginTop: 10 }}>
                    Same content, checks and progress in every layout.
                  </p>
                </div>
              </>
            )}
          </div>
          <button type="button" className={`fl-rail-btn ${sheetOpen ? 'on' : ''}`} onClick={() => setSheetOpen((o) => !o)}>
            Sources
          </button>
          <button type="button" className="fl-rail-btn accent" onClick={() => goSec('practice')}>
            Practice
          </button>
          <button type="button" className="fl-rail-btn icon" onClick={onToggleFocusMode} title={focusMode ? 'Exit focus (Esc)' : 'Focus mode'} aria-label={focusMode ? 'Exit focus mode' : 'Focus mode'}>
            {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {resumeNote && (
        <div className="fl-resume" role="status">
          <span>Picked up where you left off: {resumeNote}.</span>
          <button
            type="button"
            className="fl-link"
            onClick={() => {
              setResumeNote(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Back to the top
          </button>
          <button type="button" className="fl-x" aria-label="Dismiss" onClick={() => setResumeNote(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {layout === 'atlas' && atlasOpening}
      {layout === 'folio' && folioOpening}
      {layout === 'lens' && lensOpening}
      {missingBlock}
      {layout === 'atlas' ? atlasBody : essayBody}

      {/* ───────── Bridge to the next concept ───────── */}
      <nav className="fl-next" aria-label="Next and previous concepts">
        {nextTopic ? (
          <button type="button" className={`fl-next-plate ${nextPhoto ? 'photo' : ''}`} onClick={() => onSelectTopic(nextTopic.id)}>
            {nextPhoto && <img src={nextPhoto.src} alt="" style={{ objectPosition: nextPhoto.focus }} loading="lazy" />}
            <span className="fl-next-body">
              <span className="fl-eyebrow">Next concept · {COMPOSITION_LABEL[TOPIC_COMPOSITION[nextTopic.id] ?? 'atlas'].name}</span>
              <span className="fl-next-title">{nextTopic.title}</span>
              <span className="fl-next-sub">
                {nextTopic.chapterLabel} · {nextTopic.estimatedMinutes} min <ArrowRight size={16} />
              </span>
            </span>
          </button>
        ) : (
          <div className="fl-next-end">
            <p className="fl-eyebrow">That was the last concept</p>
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
                  <button type="button" className="btn-ghost" onClick={() => setSheetPinned((p) => !p)} title={sheetPinned ? 'Unpin' : 'Pin beside the lesson'}>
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
