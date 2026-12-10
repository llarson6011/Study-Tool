import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, FileText, Lightbulb, Pin, PinOff, RotateCcw, Sparkles, X } from 'lucide-react';
import type { MultiCourseState, CourseSourceRef, WorkspaceId } from '../../types/courses';
import type { NavTab } from '../../types';
import { ACTIVE_WORKSPACES, gradeCourseExamQuestion } from '../../data/courseRegistry';
import { CourseVisualLab } from '../CourseVisualLabs';
import { PdfSourceViewer } from '../PdfSourceViewer';
import { TOPIC_PHOTO } from '../../design/imagery';
import { WsId, distractors, getBank, gradeTyped, maskMeaning, shuffle } from '../../learn/bank';
import { LearnMem, reachCriterion, readMem, readSession, recordAnswer, writeMem, writeSession } from '../../learn/memory';
import {
  DIM_LABEL,
  Kind,
  Outcome,
  Ref,
  Scope,
  ScopeKind,
  SessionState,
  answer as applyAnswer,
  estimateCounts,
  listLectures,
  listUnits,
  memKey,
  newSession,
  nextRef,
  refTopic,
  sessionSummary,
  topicStatus,
} from '../../learn/session';
import { GuidedRunner, GuidedStart } from './GuidedSession';
import { GEOG104_TECTONICS_PATH } from '../../learn/paths/geog104Tectonics';

/* ═══════════════════════════════════════════════════════════════════
   Study: the default StudyForge experience.
   One adaptive session (Learn → Recall → Apply → Retain) over the real
   course data, with the visual lessons one keypress away.
   ═══════════════════════════════════════════════════════════════════ */

interface Props {
  mcState: MultiCourseState;
  onSetActiveWorkspace: (ws: WorkspaceId) => void;
  onRecordAttempt: (wsId: WsId, topicId: string, outcome: { correct: boolean; assisted?: boolean; mistakeNote?: string }) => void;
  onOpenLesson: (wsId: WsId, topicId: string) => void;
  onOpenTab: (wsId: WorkspaceId, tab: NavTab) => void;
}

const LENGTHS = [10, 15, 20, 30, 45, 60];
const PREFS_KEY = 'study-forge-study-prefs-v1';
interface Prefs {
  minutes: number;
  testFirst: boolean;
}
const readPrefs = (): Prefs => {
  try {
    return { minutes: 20, testFirst: false, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') };
  } catch {
    return { minutes: 20, testFirst: false };
  }
};

const daysUntil = (iso: string) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`).getTime();
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((d - t.getTime()) / 86400000);
};

export const StudyView: React.FC<Props> = ({ mcState, onSetActiveWorkspace, onRecordAttempt, onOpenLesson, onOpenTab }) => {
  const wsId: WsId = mcState.activeWorkspaceId === 'geog178-exam2' ? 'geog178-exam2' : 'geog104-lec3';
  const [mem, setMem] = useState<LearnMem>(() => readMem());
  const [session, setSession] = useState<SessionState | null>(() => {
    const s = readSession<SessionState>();
    return s && s.v === 1 && !s.done ? s : null;
  });
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState<SessionState | null>(null);
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [guidedOn, setGuidedOn] = useState(false);
  const [classic, setClassic] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, [prefs]);

  useEffect(() => {
    writeSession(session && !session.done ? session : null);
  }, [session]);

  const start = (scope: Scope, ws: WsId = wsId) => {
    const m = readMem();
    setMem(m);
    const s = nextRef(newSession(ws, scope, prefs.minutes, m, mcState.workspaces[ws]));
    setFinished(null);
    if (s.done) {
      setSession(null);
      setFinished(s);
      return;
    }
    setSession(s);
    setRunning(true);
    window.scrollTo({ top: 0 });
  };

  const end = (s: SessionState) => {
    const m = readMem();
    m.sessions = [
      ...m.sessions,
      {
        id: s.id,
        wsId: s.wsId,
        label: s.label,
        startedAt: s.startedAt,
        endedAt: Date.now(),
        answered: s.history.length,
        correct: s.history.filter((h) => h.ok).length,
      },
    ].slice(-60);
    writeMem(m);
    setMem(m);
    setSession(null);
    setRunning(false);
    setFinished(s);
    window.scrollTo({ top: 0 });
  };

  if (guidedOn) {
    return <GuidedRunner path={GEOG104_TECTONICS_PATH} onExit={() => setGuidedOn(false)} />;
  }

  if (running && session) {
    return (
      <SessionRunner
        key={session.id}
        initial={session}
        testFirst={prefs.testFirst}
        onChange={(s) => setSession(s)}
        onEnd={end}
        onPause={() => setRunning(false)}
        onRecordAttempt={onRecordAttempt}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (finished) {
    return (
      <SessionSummary
        s={finished}
        mem={mem}
        onAgainWeak={() => start({ kind: 'weak' }, finished.wsId)}
        onAnother={() => start({ kind: 'recommended' }, finished.wsId)}
        onHome={() => setFinished(null)}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  return (
    <StudyHome
      wsId={wsId}
      mcState={mcState}
      mem={mem}
      prefs={prefs}
      setPrefs={setPrefs}
      saved={session}
      onResume={() => {
        if (session && session.wsId !== wsId) onSetActiveWorkspace(session.wsId);
        setRunning(true);
      }}
      onDiscard={() => setSession(null)}
      onStart={start}
      onSwitch={(w) => onSetActiveWorkspace(w)}
      onOpenLesson={onOpenLesson}
      onOpenTab={onOpenTab}
      guided={
        wsId === 'geog104-lec3' && !classic ? (
          <GuidedStart path={GEOG104_TECTONICS_PATH} onStart={() => setGuidedOn(true)} onClassic={() => setClassic(true)} />
        ) : null
      }
      onGuided={wsId === 'geog104-lec3' && classic ? () => setClassic(false) : undefined}
    />
  );
};

/* ═══════════════════════════════ Start screen ═══════════════════════════════ */

const scopeLabelShort = (k: ScopeKind, v: string, meta: (typeof ACTIVE_WORKSPACES)[WsId], units: { value: string; label: string }[]) =>
  k === 'weak'
    ? 'your weakest spots'
    : k === 'exam'
      ? 'the whole exam'
      : k === 'terms'
        ? 'terms only'
        : k === 'unit'
          ? units.find((u) => u.value === v)?.label ?? 'one unit'
          : k === 'lecture'
            ? `the ${v} lecture`
            : k === 'topic'
              ? meta.topics.find((t) => t.id === v)?.shortTitle ?? 'one topic'
              : 'recommended';

const StudyHome: React.FC<{
  wsId: WsId;
  mcState: MultiCourseState;
  mem: LearnMem;
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  saved: SessionState | null;
  onResume: () => void;
  onDiscard: () => void;
  onStart: (scope: Scope) => void;
  onSwitch: (w: WsId) => void;
  onOpenLesson: (wsId: WsId, topicId: string) => void;
  onOpenTab: (wsId: WorkspaceId, tab: NavTab) => void;
  guided?: React.ReactNode;
  onGuided?: () => void;
}> = ({ wsId, mcState, mem, prefs, setPrefs, saved, onResume, onDiscard, onStart, onSwitch, onOpenLesson, onOpenTab, guided, onGuided }) => {
  const meta = ACTIVE_WORKSPACES[wsId];
  const progress = mcState.workspaces[wsId];
  const [scopeKind, setScopeKind] = useState<ScopeKind>('recommended');
  const [scopeVal, setScopeVal] = useState<string>('');
  const units = useMemo(() => listUnits(wsId), [wsId]);
  const lectures = useMemo(() => listLectures(wsId), [wsId]);
  useEffect(() => {
    setScopeKind('recommended');
    setScopeVal('');
  }, [wsId]);

  const [showOptions, setShowOptions] = useState(false);
  const scope: Scope = { kind: scopeKind, value: scopeVal || undefined };
  const needsValue = ['unit', 'lecture', 'topic'].includes(scopeKind) && !scopeVal;
  const est = useMemo(() => (needsValue ? null : estimateCounts(wsId, scope, mem, progress)), [wsId, scopeKind, scopeVal, mem, progress]);
  const examDays = daysUntil(progress.examDate || meta.defaultExamDate);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, button')) return;
      if (guided) return;
      if (e.key === 'Enter' && saved && saved.wsId === wsId) {
        e.preventDefault();
        onResume();
      } else if (e.key === 'Enter' && !needsValue) {
        e.preventDefault();
        onStart(scope);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const statuses = meta.topics.map((t) => ({ t, st: topicStatus(t.id, mem) }));
  const totalTerms = statuses.reduce((n, x) => n + x.st.terms, 0);
  const recalled = statuses.reduce((n, x) => n + x.st.recalled, 0);
  const retained = statuses.reduce((n, x) => n + x.st.retained, 0);
  const dueAll = statuses.reduce((n, x) => n + x.st.due, 0);

  const otherWs: WsId = wsId === 'geog104-lec3' ? 'geog178-exam2' : 'geog104-lec3';
  const otherSaved = saved && saved.wsId !== wsId;

  return (
    <div className="sh">
      <div className="sh-course" role="tablist" aria-label="Course">
        {(['geog104-lec3', 'geog178-exam2'] as WsId[]).map((w) => {
          const m = ACTIVE_WORKSPACES[w];
          const d = daysUntil(mcState.workspaces[w].examDate || m.defaultExamDate);
          return (
            <button key={w} role="tab" aria-selected={w === wsId} className={`sh-course-btn ${w === wsId ? 'on' : ''}`} onClick={() => onSwitch(w)}>
              <strong>{m.courseCode}</strong>
              <span>{d === null ? 'Exam date not set' : d < 0 ? 'Exam passed' : d === 0 ? 'Exam today' : `Exam in ${d} day${d === 1 ? '' : 's'}`}</span>
            </button>
          );
        })}
      </div>

      {guided}
      {!guided && (() => {
        const resumeHere = saved && saved.wsId === wsId;
        const plan =
          est && est.items > 0
            ? [
                est.reviews ? `${est.reviews} quick review${est.reviews === 1 ? '' : 's'} first` : '',
                est.newTerms ? (recalled === 0 ? 'small groups of new terms, each with its slide' : 'then a few new terms') : 'then practice on what you know',
              ]
                .filter(Boolean)
                .join(', ')
            : '';
        return (
          <section className="sh-start">
            <h1 className="sh-title">
              {resumeHere ? 'Pick up where you left off.' : recalled === 0 ? `Let’s start ${meta.courseCode}.` : 'Ready for today’s session?'}
            </h1>
            <p className="sh-sub">
              {resumeHere
                ? `Your ${saved!.minutes}-minute session is saved${saved!.history.length ? ` with ${saved!.history.length} answered` : ''}.`
                : est && est.items > 0
                  ? `${prefs.minutes} minutes${scopeKind === 'recommended' ? '' : ` · ${scopeLabelShort(scopeKind, scopeVal, meta, units)}`}: ${plan}. You can stop any time and your place is saved.`
                  : scopeKind === 'weak'
                    ? 'No weak spots recorded yet. Do a regular session first.'
                    : 'Nothing left to study in this selection right now.'}
            </p>
            <div className="sh-go">
              {resumeHere ? (
                <>
                  <button type="button" className="sx-btn big" onClick={onResume} autoFocus>
                    Continue <ArrowRight size={18} />
                  </button>
                  <button type="button" className="sx-link" onClick={onDiscard}>
                    Start a new session instead
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="sx-btn big" disabled={needsValue || !est || est.items === 0} onClick={() => onStart(scope)}>
                    Start <ArrowRight size={18} />
                  </button>
                  <button type="button" className="sx-link" aria-expanded={showOptions} onClick={() => setShowOptions((v) => !v)}>
                    {showOptions ? 'Hide options' : 'Change length or focus'}
                  </button>
                </>
              )}
            </div>
            {!resumeHere && showOptions && (
              <div className="sh-options-wrap">
        <div className="sh-options">
          <div className="sh-row">
            <span className="sh-label">Focus</span>
            <div className="sh-chips" role="radiogroup" aria-label="Focus">
              {(
                [
                  ['recommended', 'Recommended'],
                  ['weak', 'Weakest'],
                  ['exam', 'Whole exam'],
                  ['terms', 'Terms only'],
                  ['unit', 'Unit'],
                  ['lecture', 'Lecture'],
                  ['topic', 'Topic'],
                ] as [ScopeKind, string][]
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={scopeKind === k}
                  className={`sx-chip ${scopeKind === k ? 'on' : ''}`}
                  onClick={() => {
                    setScopeKind(k);
                    setScopeVal(k === 'unit' ? units[0]?.value ?? '' : k === 'lecture' ? lectures[lectures.length - 1] ?? '' : k === 'topic' ? meta.topics[0].id : '');
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          {scopeKind === 'unit' && (
            <div className="sh-row">
              <span className="sh-label">Unit</span>
              <select className="sx-select" value={scopeVal} onChange={(e) => setScopeVal(e.target.value)}>
                {units.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          {scopeKind === 'lecture' && (
            <div className="sh-row">
              <span className="sh-label">Lecture</span>
              <select className="sx-select" value={scopeVal} onChange={(e) => setScopeVal(e.target.value)}>
                {lectures.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          )}
          {scopeKind === 'topic' && (
            <div className="sh-row">
              <span className="sh-label">Topic</span>
              <select className="sx-select" value={scopeVal} onChange={(e) => setScopeVal(e.target.value)}>
                {meta.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="sh-row">
            <span className="sh-label">Length</span>
            <div className="sh-chips" role="radiogroup" aria-label="Session length">
              {LENGTHS.map((m) => (
                <button key={m} type="button" role="radio" aria-checked={prefs.minutes === m} className={`sx-chip ${prefs.minutes === m ? 'on' : ''}`} onClick={() => setPrefs({ ...prefs, minutes: m })}>
                  {m} min
                </button>
              ))}
            </div>
          </div>
          <label className="sh-row sh-toggle">
            <input type="checkbox" checked={prefs.testFirst} onChange={(e) => setPrefs({ ...prefs, testFirst: e.target.checked })} />
            <span>
              <strong>Test me first.</strong> Skip the introductions and go straight to questions. Anything you miss is taught then.
            </span>
          </label>
        </div>

              </div>
            )}
            {otherSaved && <p className="sx-note">You also have an unfinished session in {ACTIVE_WORKSPACES[otherWs].courseCode}.</p>}
          </section>
        );
      })()}

      {onGuided && (
        <p className="sx-note">
          <button type="button" className="sx-link small" onClick={onGuided}>
            Back to step-by-step plate tectonics
          </button>
        </p>
      )}
      {!guided && <details className="sh-map">
        <summary>
          <span className="sh-map-sum">
            <strong>Your progress</strong>
            <span>
              {recalled} of {totalTerms} terms learned{retained ? `, ${retained} of them on two different days` : ''}
              {dueAll ? ` · ${dueAll} due for review` : ''}
            </span>
          </span>
          <span className="sh-map-more">By topic</span>
        </summary>
        <p className="sx-note">A term counts as learned when you recall it from memory, and as solid once you’ve done that on two different days.</p>
        <ol className="sh-topics">
          {statuses.map(({ t, st }) => (
            <li key={t.id} className="sh-topic">
              <div className="sh-topic-main">
                <button type="button" className="sh-topic-t" onClick={() => onStart({ kind: 'topic', value: t.id })} title="Study this topic now">
                  {t.title}
                </button>
                <span className="sh-topic-m">
                  {t.unitTitle} · {t.examYield === 'High' ? 'High exam yield' : 'Medium yield'}
                  {st.due ? ` · ${st.due} due` : ''}
                </span>
              </div>
              <div className="sh-bar" aria-label={`${st.recalled} of ${st.terms} terms recalled, ${st.seen} seen`}>
                <span className="r" style={{ width: `${(st.retained / st.terms) * 100}%` }} />
                <span className="c" style={{ width: `${((st.recalled - st.retained) / st.terms) * 100}%` }} />
                <span className="s" style={{ width: `${((st.seen - st.recalled) / st.terms) * 100}%` }} />
              </div>
              <span className="sh-topic-n">
                {st.recalled}/{st.terms} terms
              </span>
              <span className="sh-topic-n">
                {st.understanding.ok}/{st.understanding.total} concepts
              </span>
              <span className="sh-topic-n">{st.application.ok ? 'Applied ✓' : 'Not applied'}</span>
              <button type="button" className="sx-link small" onClick={() => onOpenLesson(wsId, t.id)}>
                Lesson
              </button>
            </li>
          ))}
        </ol>
        <p className="sh-legend">
          <span className="r" /> solid (2+ days) <span className="c" /> learned once <span className="s" /> seen, still learning
        </p>
      </details>}

      <footer className="sh-foot">
        <button type="button" className="sx-link" onClick={() => onOpenTab('geog104-lab2', 'home')}>
          Archived: Lab Exam 2
        </button>
      </footer>
    </div>
  );
};

/* ═══════════════════════════════ Session ═══════════════════════════════ */

type Phase = 'ask' | 'feedback';
interface Feedback {
  ok: boolean;
  title: string;
  body?: React.ReactNode;
  citation?: CourseSourceRef;
  override?: boolean; // typed answer marked wrong: offer "I was right"
  basis?: string;
}

const SessionRunner: React.FC<{
  initial: SessionState;
  testFirst: boolean;
  onChange: (s: SessionState) => void;
  onEnd: (s: SessionState) => void;
  onPause: () => void;
  onRecordAttempt: Props['onRecordAttempt'];
  onOpenLesson: Props['onOpenLesson'];
}> = ({ initial, testFirst, onChange, onEnd, onPause, onRecordAttempt, onOpenLesson }) => {
  const [s, setS] = useState(initial);
  const [phase, setPhase] = useState<Phase>('ask');
  const [fb, setFb] = useState<Feedback | null>(null);
  const [pendingOutcome, setPendingOutcome] = useState<Outcome | null>(null);
  const [explainOpen, setExplainOpen] = useState(false);
  const [sheet, setSheet] = useState<CourseSourceRef | null>(null);
  const [sheetPinned, setSheetPinned] = useState(false);
  const [rot, setRot] = useState<0 | 90 | 180 | 270>(0);
  const [assisted, setAssisted] = useState(false);
  const bank = getBank();
  const ref = s.current!;
  const topicId = ref ? refTopic(ref) : '';
  const topic = bank.topics[topicId];
  const meta = ACTIVE_WORKSPACES[s.wsId];
  const examDate = meta.defaultExamDate;

  useEffect(() => onChange(s), [s]);

  // "Test me first": introductions are skipped automatically
  useEffect(() => {
    if (ref?.kind === 'learn' && testFirst) commit({ ok: true, label: 'intro skipped', skipped: true });
  }, [ref?.kind, ref?.id, testFirst]);

  const committed = useRef(-1);
  const commit = (out: Outcome) => {
    // one answer per step, however many events fire (Enter on a focused button + window key)
    if (committed.current === s.step) return;
    committed.current = s.step;
    const { s: ns, reached, recorded } = applyAnswer(s, out);
    if (recorded.length || reached.length) {
      const m = readMem();
      recorded.forEach((r) => recordAnswer(m, r.key, r.ok, { recog: r.recog }));
      reached.forEach((k) => {
        const missed = bank.terms[k] ? !!ns.terms[k]?.missed : ns.history.some((h) => memKey(h.ref) === k && !h.ok);
        reachCriterion(m, k, missed, examDate);
      });
      writeMem(m);
    }
    // the older mastery store still hears about concept-level work
    if (['concept', 'apply', 'exam', 'myth'].includes(ref.kind)) {
      onRecordAttempt(s.wsId, topicId, {
        correct: out.ok,
        assisted,
        mistakeNote: out.ok ? undefined : `Missed in study session: ${topic?.shortTitle ?? topicId}`,
      });
    }
    const next = nextRef(ns);
    setPhase('ask');
    setFb(null);
    setPendingOutcome(null);
    setAssisted(false);
    setExplainOpen(false);
    if (next.done) {
      setS(next);
      onEnd(next);
    } else setS(next);
  };

  /** Show feedback; the answer is committed when the learner continues. */
  const reveal = (out: Outcome, f: Feedback, autoAdvance = false) => {
    setPendingOutcome(out);
    setFb(f);
    setPhase('feedback');
    if (autoAdvance) {
      const step = s.step;
      window.setTimeout(() => setAutoStep(step), 850);
    }
  };
  const [autoStep, setAutoStep] = useState(-1);
  useEffect(() => {
    if (autoStep === s.step && phase === 'feedback' && pendingOutcome?.ok && !explainOpen && !sheet) commit(pendingOutcome);
  }, [autoStep]);

  const cont = () => pendingOutcome && commit(pendingOutcome);

  // keys shared by every activity
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = !!(e.target as HTMLElement).closest('input, textarea, select');
      if (e.key === 'Escape') {
        if (explainOpen) setExplainOpen(false);
        else if (sheet && !sheetPinned) setSheet(null);
        return;
      }
      if (typing) return;
      if ((e.key === 'e' || e.key === 'E') && topic) {
        e.preventDefault();
        setExplainOpen((o) => !o);
      }
      if ((e.key === 's' || e.key === 'S') && (fb?.citation || topic?.citations[0])) {
        e.preventDefault();
        setSheet((cur) => (cur ? null : fb?.citation ?? topic!.citations[0]));
      }
      if (e.key === 'Enter' && phase === 'feedback' && !(e.target as HTMLElement).closest('button')) {
        e.preventDefault();
        cont();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!ref) return null;

  const answered = s.history.length;
  const pct = Math.min(100, Math.round((s.spentSec / (s.minutes * 60)) * 100));
  const minsLeft = Math.max(0, Math.round((s.minutes * 60 - s.spentSec) / 60));

  const activity = (() => {
    const common = { key: `${ref.kind}-${ref.id}-${ref.seed}`, refItem: ref, phase, onReveal: reveal, onCommit: commit };
    switch (ref.kind) {
      case 'learn':
        return testFirst ? null : <LearnCard {...common} onExplain={() => setExplainOpen(true)} onSource={(c) => setSheet(c)} />;
      case 'mc-t2d':
      case 'mc-d2t':
        return <TermMc {...common} />;
      case 'write':
        return <TermWrite {...common} />;
      case 'flash':
        return <TermFlash {...common} />;
      case 'concept':
        return <ConceptMc {...common} />;
      case 'myth':
        return <MythTf {...common} />;
      case 'exam':
        return <ExamQ {...common} onAssist={() => setAssisted(true)} />;
      case 'apply':
        return <ApplyQ {...common} onAssist={() => setAssisted(true)} />;
      case 'assign':
        return <AssignQ {...common} />;
    }
  })();

  const stageLabel: Record<Kind, string> = {
    learn: 'New terms',
    'mc-t2d': 'Quick check',
    'mc-d2t': 'Quick check',
    write: 'From memory',
    flash: 'From memory',
    concept: 'Concept',
    myth: 'True or false',
    exam: 'Exam-style question',
    apply: 'Explain it',
    assign: 'Assignment question',
  };

  return (
    <div className={`sx ${sheet && sheetPinned ? 'with-pinned' : ''}`}>
      <header className="sx-top">
        <button type="button" className="sx-icon" onClick={onPause} title="Pause and go back (your place is saved)" aria-label="Pause session">
          <X size={18} />
        </button>
        <div className="sx-top-mid">
          <div className="sx-top-label">
            <span>{s.label}</span>
            <span className="sx-dim">
              {answered} answered · about {minsLeft} min left
            </span>
          </div>
          <div className="sx-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
        <button type="button" className="sx-link small" onClick={() => onEnd(s)}>
          End session
        </button>
      </header>

      <main className="sx-stage">
        <div className="sx-meta">
          <span className="sx-stage-tag">{stageLabel[ref.kind]}{ref.review ? ' · review' : ''}</span>
          {topic && <span className="sx-dim">{topic.shortTitle}</span>}
        </div>
        {activity}

        {phase === 'feedback' && fb && (
          <div className={`sx-fb ${fb.ok ? 'ok' : 'err'}`} role="status" aria-live="polite">
            <div className="sx-fb-head">
              <span className="sx-fb-icon">{fb.ok ? <Check size={16} /> : <X size={16} />}</span>
              <strong>{fb.title}</strong>
            </div>
            {fb.body && <div className="sx-fb-body">{fb.body}</div>}
            {fb.basis && <p className="sx-basis">Grading basis: {fb.basis}</p>}
            <div className="sx-fb-actions">
              <button type="button" className="sx-btn" onClick={cont} autoFocus>
                Continue <ArrowRight size={16} />
              </button>
              {fb.override && (
                <button
                  type="button"
                  className="sx-link"
                  onClick={() => pendingOutcome && commit({ ...pendingOutcome, ok: true, label: `${pendingOutcome.label} (marked correct)` })}
                >
                  I was right, count it
                </button>
              )}
              {topic && (
                <button type="button" className="sx-link" onClick={() => setExplainOpen(true)}>
                  <Sparkles size={15} /> Explain visually <kbd>E</kbd>
                </button>
              )}
              {(fb.citation || topic?.citations[0]) && (
                <button type="button" className="sx-link" onClick={() => setSheet(fb.citation ?? topic!.citations[0])}>
                  <FileText size={15} /> {(fb.citation ?? topic!.citations[0]).printedLabel}
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="sx-keys" aria-hidden="true">
        {phase === 'ask' ? keyHint(ref.kind) : 'Enter continue'} · E explain visually · S original source · Esc close
      </footer>

      {explainOpen && topic && (
        <ExplainPanel
          topicId={topic.id}
          onClose={() => setExplainOpen(false)}
          onSource={(c) => setSheet(c)}
          onOpenLesson={() => {
            onPause();
            onOpenLesson(s.wsId, topic.id);
          }}
        />
      )}

      {sheet && (
        <>
          {!sheetPinned && <div className="fl-sheet-scrim" onClick={() => setSheet(null)} />}
          <aside className={`fl-sheet ${sheetPinned ? 'pinned' : ''}`} role="dialog" aria-label="Original source">
            <PdfSourceViewer
              sources={meta.sources}
              sourceId={sheet.sourceId}
              pdfPage={sheet.pdfPage}
              rotation={rot}
              highlightLabel={sheet.printedLabel}
              onChangeSource={(sid, pg) => setSheet({ ...sheet, sourceId: sid, pdfPage: pg ?? 1 })}
              onChangePage={(p) => setSheet({ ...sheet, pdfPage: p })}
              onRotate={() => setRot((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
              headerActions={
                <>
                  <button type="button" className="btn-ghost" onClick={() => setSheetPinned((p) => !p)} title={sheetPinned ? 'Unpin' : 'Pin beside the question'}>
                    {sheetPinned ? <PinOff size={15} /> : <Pin size={15} />}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setSheet(null)} title="Close (Esc)">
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

const keyHint = (k: Kind) =>
  k === 'learn'
    ? 'Enter start practising'
    : k === 'write' || k === 'apply' || k === 'assign'
      ? 'Enter check'
      : k === 'flash'
        ? 'Space flip · 1 not yet · 2 knew it'
        : k === 'myth'
          ? 'T true · F false'
          : '1–4 answer · 0 don’t know';

interface ActProps {
  refItem: Ref;
  phase: Phase;
  onReveal: (out: Outcome, f: Feedback, autoAdvance?: boolean) => void;
  onCommit: (out: Outcome) => void;
}

/* ───────────── Learn: introduce a small group ───────────── */
const LearnCard: React.FC<ActProps & { onExplain: () => void; onSource: (c: CourseSourceRef) => void }> = ({ refItem, onCommit, onExplain, onSource }) => {
  const b = getBank();
  const [topicId, list] = refItem.id.split('|');
  const keys = list.split(',');
  const topic = b.topics[topicId];
  const firstGroup = b.termsByTopic[topicId]?.[0] === keys[0];
  const slide = topic.originalSlides[0];
  const photo = TOPIC_PHOTO[topicId];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, button')) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onCommit({ ok: true, label: 'learn' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <article className="sx-card learn">
      <div className="sx-learn-grid">
        <div>
          <h2 className="sx-h">{topic.title}</h2>
          {firstGroup && <p className="sx-rule">{topic.coreRuleOrTakeaway}</p>}
          <dl className="sx-terms">
            {keys.map((k) => (
              <div key={k}>
                <dt>{b.terms[k].term}</dt>
                <dd>{b.terms[k].meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
        {(slide || photo) && (
          <figure className="sx-fig">
            {slide ? (
              <button type="button" className="sx-fig-btn" onClick={() => onSource({ sourceId: slide.sourceId, pdfPage: slide.pdfPage, printedLabel: `${slide.lectureDate} · Slide ${slide.printedSlideNumber ?? '?'} (PDF p. ${slide.pdfPage})` })}>
                <img src={slide.imageUrl} alt={slide.title} />
              </button>
            ) : (
              <img src={photo!.src} alt={photo!.alt} style={{ objectPosition: photo!.focus }} />
            )}
            <figcaption>
              {slide ? (
                <>
                  <strong>{slide.title}.</strong> {slide.observedCaption}
                </>
              ) : (
                <>
                  {photo!.caption} · {photo!.credit}
                </>
              )}
            </figcaption>
          </figure>
        )}
      </div>
      <div className="sx-actions">
        <button type="button" className="sx-btn" onClick={() => onCommit({ ok: true, label: 'learn' })} autoFocus>
          Start practising <ArrowRight size={16} />
        </button>
        <button type="button" className="sx-link" onClick={onExplain}>
          <Sparkles size={15} /> See it explained visually
        </button>
        <button type="button" className="sx-link" onClick={() => onSource(topic.citations[0])}>
          <FileText size={15} /> Source
        </button>
      </div>
    </article>
  );
};

/* ───────────── generic multiple choice ───────────── */
const McBody: React.FC<{
  phase: Phase;
  options: string[];
  correct: number;
  onPick: (i: number | null) => void;
  picked: number | null;
}> = ({ phase, options, correct, onPick, picked }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'ask' || (e.target as HTMLElement).closest('input, textarea, select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onPick(n - 1);
      if (e.key === '0' || e.key === '?') onPick(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="sx-options">
      {options.map((o, i) => {
        const st = phase === 'feedback' ? (i === correct ? 'right' : i === picked ? 'wrong' : 'dim') : '';
        return (
          <button key={i} type="button" className={`sx-opt ${st}`} disabled={phase === 'feedback'} onClick={() => onPick(i)}>
            <span className="sx-opt-k">{i + 1}</span>
            <span>{o}</span>
          </button>
        );
      })}
      {phase === 'ask' && (
        <button type="button" className="sx-link dk" onClick={() => onPick(null)}>
          Don’t know <kbd>0</kbd>
        </button>
      )}
    </div>
  );
};

const TermMc: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const b = getBank();
  const card = b.terms[refItem.id];
  const t2d = refItem.kind === 'mc-t2d';
  const opts = useMemo(() => shuffle([card, ...distractors(card, refItem.seed)], refItem.seed), [refItem.seed]);
  const correct = opts.findIndex((o) => o.key === card.key);
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (i: number | null) => {
    setPicked(i);
    const ok = i === correct;
    onReveal(
      { ok, label: card.term },
      {
        ok,
        title: ok ? 'Correct' : t2d ? (i === null ? 'The answer is highlighted' : 'Not quite') : i === null ? `It’s “${card.term}”` : `Not quite. It’s “${card.term}”`,
        body: (
          <p>
            <strong>{card.term}</strong>: {card.meaning}
            {card.parent !== card.term && <span className="sx-dim"> (part of “{card.parent}”)</span>}
            {!ok && i !== null && (
              <>
                <br />
                <span className="sx-dim">
                  You picked {t2d ? 'the meaning of' : ''} “{opts[i].term}”{t2d ? '' : `: ${opts[i].meaning}`}
                </span>
              </>
            )}
          </p>
        ),
        citation: card.citation,
      },
      ok,
    );
  };
  return (
    <article className="sx-card">
      <p className="sx-ask">{t2d ? 'Which definition matches this term?' : 'Which term matches this definition?'}</p>
      <h2 className={t2d ? 'sx-q term' : 'sx-q'}>{t2d ? card.term : maskMeaning(card.meaning, card.mask)}</h2>
      <McBody phase={phase} options={opts.map((o) => (t2d ? o.meaning : o.term))} correct={correct} onPick={pick} picked={picked} />
    </article>
  );
};

/* ───────────── typed recall ───────────── */
const TermWrite: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const card = getBank().terms[refItem.id];
  const [val, setVal] = useState('');
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => inp.current?.focus(), []);
  const check = (giveUp = false) => {
    const g = giveUp ? 'wrong' : gradeTyped(card, val);
    const ok = g !== 'wrong';
    onReveal(
      { ok, label: card.term },
      {
        ok,
        title: g === 'exact' ? 'Correct' : g === 'close' ? `Correct. Exact spelling: “${card.term}”` : giveUp ? `It’s “${card.term}”` : `Not quite. It’s “${card.term}”`,
        body: (
          <p>
            {!ok && val.trim() && (
              <>
                You wrote “{val.trim()}”.
                <br />
              </>
            )}
            <strong>{card.term}</strong>: {card.meaning}
          </p>
        ),
        citation: card.citation,
        override: !ok && !!val.trim(),
      },
      g === 'exact',
    );
  };
  return (
    <article className="sx-card">
      <p className="sx-ask">Type the term for this definition</p>
      <h2 className="sx-q">{maskMeaning(card.meaning, card.mask)}</h2>
      <div className="sx-write">
        <input
          ref={inp}
          className="sx-input"
          value={val}
          disabled={phase === 'feedback'}
          placeholder="Type your answer"
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && phase === 'ask') {
              e.preventDefault();
              e.stopPropagation();
              if (val.trim()) check();
            }
          }}
          aria-label="Your answer"
          autoComplete="off"
          spellCheck={false}
        />
        {phase === 'ask' && (
          <div className="sx-actions">
            <button type="button" className="sx-btn" disabled={!val.trim()} onClick={() => check()}>
              Check
            </button>
            <button type="button" className="sx-link" onClick={() => check(true)}>
              Don’t know
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

/* ───────────── flashcard with self-rating (for list-type terms) ───────────── */
const TermFlash: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const card = getBank().terms[refItem.id];
  const [flipped, setFlipped] = useState(false);
  const rate = (ok: boolean) =>
    onReveal(
      { ok, label: card.term },
      { ok, title: ok ? 'Good. It comes back on a later day to make it stick.' : 'It will come back later in this session.', citation: card.citation },
      ok,
    );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'ask' || (e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped(true);
      }
      if (flipped && e.key === '1') rate(false);
      if (flipped && e.key === '2') rate(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <article className="sx-card">
      <p className="sx-ask">Say or write what this means, then flip the card</p>
      <button type="button" className={`sx-flash ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(true)} disabled={flipped}>
        <span className="sx-flash-term">{card.term}</span>
        {flipped ? <span className="sx-flash-def">{card.meaning}</span> : <span className="sx-dim">Space or click to flip</span>}
      </button>
      {flipped && phase === 'ask' && (
        <div className="sx-actions">
          <button type="button" className="sx-btn ghost" onClick={() => rate(false)}>
            Not yet <kbd>1</kbd>
          </button>
          <button type="button" className="sx-btn" onClick={() => rate(true)}>
            I knew it <kbd>2</kbd>
          </button>
          <span className="sx-note">Self-assessed</span>
        </div>
      )}
    </article>
  );
};

/* ───────────── concept check (topic guided check) ───────────── */
const ConceptMc: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const t = getBank().topics[refItem.id];
  const gc = t.guidedCheck;
  const order = useMemo(() => shuffle(gc.options.map((_, i) => i), refItem.seed), [refItem.seed]);
  const correct = order.indexOf(gc.correctIndex);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <article className="sx-card">
      <p className="sx-ask">Concept check</p>
      <h2 className="sx-q">{gc.prompt}</h2>
      <McBody
        phase={phase}
        options={order.map((i) => gc.options[i])}
        correct={correct}
        picked={picked}
        onPick={(i) => {
          setPicked(i);
          const ok = i === correct;
          onReveal({ ok, label: gc.prompt }, { ok, title: ok ? 'Correct' : 'Not quite', body: <p>{gc.explanation}</p>, citation: gc.citation });
        }}
      />
    </article>
  );
};

/* ───────────── misconception true/false ───────────── */
const MythTf: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const [topicId, idx] = refItem.id.split('#');
  const t = getBank().topics[topicId];
  const m = t.misconceptions[Number(idx)];
  const [picked, setPicked] = useState<boolean | null>(null);
  const pick = (v: boolean) => {
    if (phase !== 'ask') return;
    setPicked(v);
    const ok = v === false;
    onReveal({ ok, label: m.myth }, { ok, title: ok ? 'Right, that’s a misconception' : 'That’s a common misconception', body: <p>{m.reality}</p>, citation: m.citation ?? t.citations[0] });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.key === 't' || e.key === 'T' || e.key === '1') pick(true);
      if (e.key === 'f' || e.key === 'F' || e.key === '2') pick(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <article className="sx-card">
      <p className="sx-ask">True or false?</p>
      <h2 className="sx-q">{m.myth}</h2>
      <div className="sx-tf">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            className={`sx-opt ${phase === 'feedback' ? (v === false ? 'right' : picked === v ? 'wrong' : 'dim') : ''}`}
            disabled={phase === 'feedback'}
            onClick={() => pick(v)}
          >
            <span className="sx-opt-k">{v ? 'T' : 'F'}</span>
            <span>{v ? 'True' : 'False'}</span>
          </button>
        ))}
      </div>
    </article>
  );
};

/* ───────────── exam questions (all formats) ───────────── */
const ExamQ: React.FC<ActProps & { onAssist: () => void }> = ({ refItem, phase, onReveal, onAssist }) => {
  const q = getBank().exam[refItem.id];
  const [hints, setHints] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [matches, setMatches] = useState<Record<string, string>>({});
  const order = useMemo(() => shuffle((q.options ?? []).map((_, i) => i), refItem.seed), [refItem.seed]);
  const rights = useMemo(() => shuffle((q.matchingPairs ?? []).map((p) => p.right), refItem.seed), [refItem.seed]);

  const explain = (
    <>
      <p>
        <strong>Answer:</strong> {q.modelAnswer}
      </p>
      {q.walkthroughSteps.length > 0 && (
        <ol className="sx-steps">
          {q.walkthroughSteps.map((st, i) => (
            <li key={i}>{st}</li>
          ))}
        </ol>
      )}
      <p className="sx-dim">{q.whyItMatters}</p>
    </>
  );
  const finish = (raw: string, giveUp = false) => {
    const g = gradeCourseExamQuestion(q, giveUp ? '' : raw);
    const ok = g.correct;
    onReveal(
      { ok, label: q.prompt },
      {
        ok,
        title: ok ? (hints ? 'Correct, with a hint' : 'Correct') : g.partial ? 'Partly right' : 'Not quite',
        body: (
          <>
            {q.format !== 'mc' && q.format !== 'visual-id' && <p>{g.feedback}</p>}
            {explain}
          </>
        ),
        citation: q.citation,
        basis: g.basis,
      },
    );
  };
  const isChoice = q.format === 'mc' || q.format === 'visual-id';
  return (
    <article className="sx-card">
      <p className="sx-ask">
        {q.format === 'visual-id' ? 'Visual identification' : q.format === 'matching' ? 'Match them' : q.format === 'calculation' ? 'Calculation' : isChoice ? 'Exam-style question' : 'Explain in your own words'} · {q.points} pt
      </p>
      <h2 className="sx-q">{q.prompt}</h2>
      {q.slideEvidence && (
        <figure className="sx-fig exam">
          <img src={q.slideEvidence.imageUrl} alt="Lecture slide for this question" />
          {phase === 'feedback' && (
            <figcaption>
              <strong>{q.slideEvidence.title}.</strong> {q.slideEvidence.observedCaption}
            </figcaption>
          )}
        </figure>
      )}
      {isChoice && (
        <McBody
          phase={phase}
          options={order.map((i) => q.options![i])}
          correct={order.indexOf(q.correctOptionIndex ?? 0)}
          picked={picked}
          onPick={(i) => {
            setPicked(i);
            finish(i === null ? '' : String(order[i]), i === null);
          }}
        />
      )}
      {q.format === 'matching' && q.matchingPairs && (
        <div className="sx-match">
          {q.matchingPairs.map((p, i) => {
            const chosen = matches[String(i)] ?? '';
            const st = phase === 'feedback' ? (chosen === p.right ? 'right' : 'wrong') : '';
            return (
              <label key={i} className={`sx-match-row ${st}`}>
                <span>{p.left}</span>
                <select className="sx-select" value={chosen} disabled={phase === 'feedback'} onChange={(e) => setMatches({ ...matches, [String(i)]: e.target.value })}>
                  <option value="">Choose…</option>
                  {rights.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      )}
      {(q.format === 'calculation' || q.format === 'written' || q.format === 'short-answer') &&
        (q.format === 'calculation' ? (
          <input className="sx-input mono" inputMode="decimal" value={text} disabled={phase === 'feedback'} placeholder="Your answer" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && phase === 'ask' && text.trim() && (e.stopPropagation(), finish(text))} />
        ) : (
          <textarea className="sx-input" rows={4} value={text} disabled={phase === 'feedback'} placeholder="Write your answer" onChange={(e) => setText(e.target.value)} />
        ))}
      {phase === 'ask' && !isChoice && (
        <div className="sx-actions">
          <button
            type="button"
            className="sx-btn"
            disabled={q.format === 'matching' ? Object.keys(matches).length < (q.matchingPairs?.length ?? 0) : !text.trim()}
            onClick={() => finish(q.format === 'matching' ? JSON.stringify(matches) : text)}
          >
            Check
          </button>
          <button type="button" className="sx-link" onClick={() => finish('', true)}>
            Don’t know, show me
          </button>
        </div>
      )}
      {phase === 'ask' && (
        <div className="sx-hints">
          {hints < 2 && (
            <button
              type="button"
              className="sx-link small"
              onClick={() => {
                setHints((h) => h + 1);
                onAssist();
              }}
            >
              <Lightbulb size={14} /> {hints === 0 ? 'Hint (counts as assisted)' : 'Another hint'}
            </button>
          )}
          {hints >= 1 && <p className="sx-hint">{q.hint1}</p>}
          {hints >= 2 && <p className="sx-hint">{q.hint2}</p>}
        </div>
      )}
    </article>
  );
};

/* ───────────── apply: topic independent practice ───────────── */
const ApplyQ: React.FC<ActProps & { onAssist: () => void }> = ({ refItem, phase, onReveal, onAssist }) => {
  const t = getBank().topics[refItem.id];
  const ip = t.independentPractice;
  const [val, setVal] = useState('');
  const [hint, setHint] = useState(false);
  const check = (giveUp = false) => {
    const raw = giveUp ? '' : val.trim();
    let ok = false;
    let note = '';
    if (raw && ip.type === 'calculation' && ip.numericExpected) {
      const m = raw.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
      const num = m ? parseFloat(m[0]) : NaN;
      ok = !Number.isNaN(num) && Math.abs(num - ip.numericExpected.value) <= ip.numericExpected.tolerance;
      note = ok ? '' : `Expected ${ip.numericExpected.value}${ip.numericExpected.unitHint ?? ''}.`;
    } else if (raw && ip.acceptedKeywords?.length) {
      const low = raw.toLowerCase();
      const hits = ip.acceptedKeywords.filter((g) => g.some((kw) => low.includes(kw.toLowerCase()))).length;
      ok = hits / ip.acceptedKeywords.length >= 0.75;
      note = `You covered ${hits} of ${ip.acceptedKeywords.length} key ideas (${ip.rubricNote}).`;
    }
    onReveal(
      { ok, label: ip.prompt },
      {
        ok,
        title: ok ? (hint ? 'Correct, with a hint' : 'Correct, on your own') : raw ? 'Not there yet' : 'Here’s a model answer',
        body: (
          <>
            {note && <p>{note}</p>}
            <p>
              <strong>Model answer:</strong> {ip.modelAnswer}
            </p>
          </>
        ),
        citation: ip.citation,
        basis: ip.type === 'calculation' ? 'Verified Course Key' : 'Source-Grounded Rubric (AI-Judged)',
      },
    );
  };
  return (
    <article className="sx-card">
      <p className="sx-ask">{ip.type === 'calculation' ? 'Calculate' : 'Explain in your own words'}</p>
      <h2 className="sx-q">{ip.prompt}</h2>
      {ip.type === 'calculation' ? (
        <input className="sx-input mono" inputMode="decimal" value={val} placeholder={ip.placeholder} disabled={phase === 'feedback'} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && phase === 'ask' && val.trim() && (e.stopPropagation(), check())} />
      ) : (
        <textarea className="sx-input" rows={4} value={val} placeholder={ip.placeholder} disabled={phase === 'feedback'} onChange={(e) => setVal(e.target.value)} />
      )}
      {phase === 'ask' && (
        <>
          <div className="sx-actions">
            <button type="button" className="sx-btn" disabled={!val.trim()} onClick={() => check()}>
              Check
            </button>
            <button type="button" className="sx-link" onClick={() => check(true)}>
              Don’t know, show me
            </button>
            {!hint && (
              <button
                type="button"
                className="sx-link small"
                onClick={() => {
                  setHint(true);
                  onAssist();
                }}
              >
                <Lightbulb size={14} /> Hint (counts as assisted)
              </button>
            )}
          </div>
          {hint && <p className="sx-hint">{ip.hint}</p>}
        </>
      )}
    </article>
  );
};

/* ───────────── verified assignment question (self-checked) ───────────── */
const AssignQ: React.FC<ActProps> = ({ refItem, phase, onReveal }) => {
  const q = getBank().assignments[refItem.id];
  const [val, setVal] = useState('');
  const [shown, setShown] = useState(false);
  const rate = (ok: boolean) =>
    onReveal(
      { ok, label: q.conceptGroup },
      { ok, title: ok ? 'Good' : 'It will come back later', basis: 'Self-assessed against the verified answer', citation: q.citation },
      ok,
    );
  return (
    <article className="sx-card">
      <p className="sx-ask">
        Assignment #{q.assignmentNumber} question, as written · {q.conceptGroup}
      </p>
      <h2 className="sx-q">{q.originalWording}</h2>
      {!shown ? (
        <>
          <textarea className="sx-input" rows={3} value={val} placeholder="Answer from memory (optional), then reveal" onChange={(e) => setVal(e.target.value)} />
          <div className="sx-actions">
            <button type="button" className="sx-btn" onClick={() => setShown(true)}>
              Reveal the verified answer
            </button>
          </div>
        </>
      ) : (
        <div className="sx-reveal">
          <p>
            <strong>Verified answer:</strong> {q.verifiedAnswer}
          </p>
          <p className="sx-dim">{q.explanation}</p>
          {phase === 'ask' && (
            <div className="sx-actions">
              <button type="button" className="sx-btn ghost" onClick={() => rate(false)}>
                I missed parts
              </button>
              <button type="button" className="sx-btn" onClick={() => rate(true)}>
                I had it
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

/* ═══════════════════════════════ Explain panel ═══════════════════════════════ */
const ExplainPanel: React.FC<{ topicId: string; onClose: () => void; onSource: (c: CourseSourceRef) => void; onOpenLesson: () => void }> = ({
  topicId,
  onClose,
  onSource,
  onOpenLesson,
}) => {
  const t = getBank().topics[topicId];
  const [showMore, setShowMore] = useState(false);
  return (
    <div className="sx-explain" role="dialog" aria-label={`Explanation: ${t.title}`}>
      <div className="sx-explain-inner">
        <header className="sx-explain-head">
          <div>
            <p className="sx-eyebrow">Explain visually · your place in the session is kept</p>
            <h2>{t.title}</h2>
          </div>
          <button type="button" className="sx-btn" onClick={onClose}>
            Back to practice <kbd>Esc</kbd>
          </button>
        </header>
        <div className="sx-explain-grid">
          <div className="sx-explain-text">
            <p className="sx-rule">{t.coreRuleOrTakeaway}</p>
            {t.structuredExplanation.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {t.deepNotes.length > 0 && (
              <>
                <button type="button" className="sx-link small" onClick={() => setShowMore((v) => !v)}>
                  {showMore ? 'Hide extra notes' : 'Go deeper'}
                </button>
                {showMore && (
                  <ul>
                    {t.deepNotes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                )}
              </>
            )}
            <div className="sx-explain-src">
              {t.citations.map((c) => (
                <button key={`${c.sourceId}-${c.pdfPage}-${c.printedLabel}`} type="button" className="fl-cite" onClick={() => onSource(c)}>
                  {c.printedLabel}
                </button>
              ))}
            </div>
            <button type="button" className="sx-link" onClick={onOpenLesson}>
              <BookOpen size={15} /> Open the full visual lesson
            </button>
          </div>
          <div className="sx-explain-visual">
            <p className="sx-dim">{t.visualSpotGuide}</p>
            <div className="fl-lab">
              <CourseVisualLab visualLabId={t.visualLabId} />
            </div>
            {t.originalSlides.map((sl) => (
              <figure key={sl.id} className="sx-fig small">
                <button type="button" className="sx-fig-btn" onClick={() => onSource({ sourceId: sl.sourceId, pdfPage: sl.pdfPage, printedLabel: `${sl.lectureDate} · Slide ${sl.printedSlideNumber ?? '?'} (PDF p. ${sl.pdfPage})` })}>
                  <img src={sl.imageUrl} alt={sl.title} loading="lazy" />
                </button>
                <figcaption>
                  <strong>{sl.title}.</strong> {sl.observedCaption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════ Summary ═══════════════════════════════ */
const SessionSummary: React.FC<{
  s: SessionState;
  mem: LearnMem;
  onAgainWeak: () => void;
  onAnother: () => void;
  onHome: () => void;
  onOpenLesson: Props['onOpenLesson'];
}> = ({ s, mem, onAgainWeak, onAnother, onHome, onOpenLesson }) => {
  const sum = sessionSummary(s, mem);
  const mins = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
  const empty = sum.answered === 0;
  const b = getBank();
  return (
    <div className="sm">
      <p className="sx-eyebrow">{s.label}</p>
      <h1 className="sh-title">{empty ? 'Nothing to study in this selection right now.' : `Session done: ${sum.answered} answers in about ${mins} min.`}</h1>
      {!empty && (
        <>
          <section className="sm-dims">
            {(Object.keys(sum.byDim) as (keyof typeof sum.byDim)[]).map((d) => {
              const v = sum.byDim[d]!;
              return (
                <div key={d} className="sm-dim">
                  <span>{DIM_LABEL[d]}</span>
                  <div className="sh-bar">
                    <span className="r" style={{ width: `${(v.ok / v.total) * 100}%` }} />
                  </div>
                  <strong>
                    {v.ok}/{v.total}
                  </strong>
                </div>
              );
            })}
          </section>
          <section className="sm-cols">
            <div>
              <h2>What you demonstrated</h2>
              {sum.clean.length + sum.corrected.length === 0 ? (
                <p className="sx-dim">No terms reached recall from memory this time.</p>
              ) : (
                <>
                  {sum.clean.length > 0 && (
                    <p>
                      <strong>Recalled on the first try ({sum.clean.length}):</strong> {sum.clean.join(', ')}
                    </p>
                  )}
                  {sum.corrected.length > 0 && (
                    <p>
                      <strong>Recalled after correction ({sum.corrected.length}):</strong> {sum.corrected.join(', ')}
                    </p>
                  )}
                </>
              )}
              <p className="sx-note">These come back on later days. A term counts as retained only after you recall it on two separate days.</p>
            </div>
            <div>
              <h2>Still weak</h2>
              {sum.stillWeak.length === 0 && sum.unfinished.length === 0 ? (
                <p className="sx-dim">Everything you missed was corrected before the end.</p>
              ) : (
                <ul className="sm-list">
                  {sum.stillWeak.map((h) => (
                    <li key={memKey(h.ref)}>
                      <span>{h.label}</span>
                      {b.topics[h.topicId] && (
                        <button type="button" className="sx-link small" onClick={() => onOpenLesson(s.wsId, h.topicId)}>
                          Lesson
                        </button>
                      )}
                    </li>
                  ))}
                  {sum.unfinished
                    .filter((t) => !sum.stillWeak.some((h) => h.label === t))
                    .map((t) => (
                      <li key={t}>
                        <span>{t}</span> <span className="sx-dim">not finished</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <div>
              <h2>Not studied yet</h2>
              {sum.notStudied.length === 0 ? (
                <p className="sx-dim">You have started every topic in this course.</p>
              ) : (
                <ul className="sm-list">
                  {sum.notStudied.map((t) => (
                    <li key={t.id}>{t.title}</li>
                  ))}
                </ul>
              )}
              <p className="sx-note">{sum.dueTomorrow} items due for review by this time tomorrow.</p>
            </div>
          </section>
        </>
      )}
      <div className="sx-actions">
        {sum.stillWeak.length > 0 && (
          <button type="button" className="sx-btn" onClick={onAgainWeak}>
            <RotateCcw size={16} /> Drill what’s still weak
          </button>
        )}
        <button type="button" className={`sx-btn ${sum.stillWeak.length ? 'ghost' : ''}`} onClick={onAnother}>
          Another recommended session <ArrowRight size={16} />
        </button>
        <button type="button" className="sx-link" onClick={onHome}>
          Back to start
        </button>
      </div>
    </div>
  );
};
