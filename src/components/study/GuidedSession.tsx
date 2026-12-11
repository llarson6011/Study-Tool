import React, { useEffect, useMemo, useRef, useState } from 'react';
import { questionSrc } from '../../learn/paths/hiddenVariants';
import { ArrowRight, Check, X } from 'lucide-react';
import type { LearningPath, PathQuestion, PathVisual } from '../../learn/paths/types';
import {
  GuidedSession,
  GuidedStore,
  PathIndex,
  Step,
  apply,
  indexPath,
  newSession,
  readStore,
  savedSession,
  activatePath,
  sessionSummary,
  stepConcept,
  writeStore,
} from '../../learn/paths/engine';

/* ═══════════════════════════════════════════════════════════════════
   Guided session: one thing on screen at a time.
   Question or idea · picture · answer · next · a thin progress line.
   ═══════════════════════════════════════════════════════════════════ */

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const lev = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

/** 'exact' | 'close' (small typo, counted right) | 'wrong' */
export function gradeTerm(raw: string, term: string, also: string[] = []): 'exact' | 'close' | 'wrong' {
  const a = norm(raw).replace(/\bthe\b/g, '').replace(/\s+/g, ' ').trim();
  if (!a) return 'wrong';
  const forms = [term, ...also].map((f) => norm(f));
  const sing = (x: string) => x.replace(/s\b/g, '');
  if (forms.some((f) => f === a || sing(f) === sing(a))) return 'exact';
  for (const f of forms) {
    const tol = f.length >= 10 ? 2 : f.length >= 5 ? 1 : 0;
    if (tol && lev(sing(a), sing(f)) <= tol) return 'close';
  }
  return 'wrong';
}

function matchIdeas(text: string, groups: string[][]) {
  const t = ` ${norm(text)} `;
  return groups.map((g) => g.some((w) => t.includes(norm(w)) || t.includes(` ${norm(w)}`)));
}

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Bold the **taught terms** in a teaching sentence. */
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <React.Fragment key={i}>{p}</React.Fragment>))}
  </>
);

/* ───────────── pictures ───────────── */
const LayersSvg: React.FC = () => (
  <svg viewBox="0 0 420 300" className="gs-svg" role="img" aria-label="Cut-away of Earth: thin crust, thick mantle, metal core">
    <defs>
      <clipPath id="gs-half">
        <rect x="0" y="0" width="210" height="300" />
      </clipPath>
    </defs>
    <circle cx="210" cy="150" r="132" fill="#8b6a4f" />
    <circle cx="210" cy="150" r="126" fill="#d9773b" />
    <circle cx="210" cy="150" r="64" fill="#e8c34a" />
    <g clipPath="url(#gs-half)">
      <circle cx="210" cy="150" r="132" fill="#6f8fa8" />
      <circle cx="210" cy="150" r="128" fill="#8fae8b" opacity="0.9" />
    </g>
    <g fontFamily="inherit" fontSize="14" fill="currentColor">
      <line x1="338" y1="70" x2="372" y2="44" stroke="currentColor" />
      <text x="300" y="36">Crust (very thin)</text>
      <line x1="300" y1="190" x2="372" y2="236" stroke="currentColor" />
      <text x="334" y="254">Mantle</text>
      <line x1="230" y1="150" x2="372" y2="150" stroke="currentColor" />
      <text x="378" y="155">Core</text>
      <text x="40" y="290" fontSize="12" opacity="0.7">Not to scale. Outside view on the left half.</text>
    </g>
  </svg>
);

export const PathFigure: React.FC<{ v: PathVisual; showLook?: boolean; compact?: boolean }> = ({ v, showLook = true, compact }) => {
  const [big, setBig] = useState(false);
  return (
    <figure className={`gs-fig ${compact ? 'compact' : ''}`}>
      {v.src.startsWith('svg:') ? (
        <LayersSvg />
      ) : (
        <button type="button" className="gs-fig-btn" onClick={() => setBig(true)} title="Show larger">
          <img src={v.src} alt={v.alt} />
        </button>
      )}
      <figcaption>
        {showLook && v.look && <span className="gs-look">{v.look}</span>}
        <span className="gs-cite">{v.cite}</span>
      </figcaption>
      {big && (
        <div className="gs-zoom" role="dialog" aria-label="Larger picture" onClick={() => setBig(false)}>
          <img src={v.src} alt={v.alt} />
          <span>Click anywhere to close</span>
        </div>
      )}
    </figure>
  );
};

/* ───────────── runner ───────────── */
type Fb = {
  ok: boolean;
  title: string;
  answer?: string;
  why?: string;
  simpler?: string;
  visual?: PathVisual;
  override?: boolean;
  basis?: string;
};

interface Props {
  path: LearningPath;
  onExit: () => void;
}

export const GuidedRunner: React.FC<Props> = ({ path, onExit }) => {
  const ix = useMemo(() => indexPath(path), [path]);
  const [store, setStore] = useState<GuidedStore>(() => {
    const st = activatePath(readStore(), path.id);
    if (st.session && st.session.pathId === path.id && !st.session.done && st.session.current) {
      writeStore(st);
      return st;
    }
    const s = newSession(ix, st);
    const next = { ...st, session: s };
    writeStore(next);
    return next;
  });
  const s = store.session!;
  const [fb, setFb] = useState<Fb | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [explainShown, setExplainShown] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const committed = useRef(-1);

  const commit = (ok: boolean, extra: { skipTeach?: boolean } = {}) => {
    if (committed.current === s.step) return;
    committed.current = s.step;
    const out = apply(ix, store, s, { ok, ...extra });
    const next: GuidedStore = { ...out.store, session: out.s.done ? null : out.s };
    writeStore(next);
    setStore({ ...next, session: out.s });
    setFb(null);
    setPick(null);
    setTyped('');
    setExplainShown(false);
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  // per-step derived content (options are shuffled once per step)
  const cur = s.current;
  const view = useMemo(() => buildView(ix, store, cur), [s.step, s.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const progress = useMemo(() => {
    const terms = Object.keys(ix.term);
    const qs = Object.keys(ix.question);
    const learned = terms.filter((t) => (store.terms[t]?.stage ?? 0) >= 3).length;
    const ok = qs.filter((q) => (store.qs[q]?.right ?? 0) > 0).length;
    return (learned + ok) / (terms.length + qs.length);
  }, [store, ix]);

  const conceptId = cur ? stepConcept(ix, cur) : undefined;
  const concept = conceptId ? ix.concept[conceptId] : undefined;

  /* answer handlers */
  const answerMc = (i: number) => {
    if (fb || !view || (view.kind !== 'mc' && view.kind !== 'q-mc' && view.kind !== 'q-tf')) return;
    setPick(i);
    const ok = i === view.correct;
    if (view.kind === 'mc') {
      const t = ix.term[(cur as Extract<Step, { k: 'mc' }>).t];
      setFb(
        ok
          ? { ok, title: 'Correct', visual: concept?.visual }
          : {
              ok,
              title: 'Not quite',
              answer: `${t.term}: ${t.def}`,
              simpler: concept?.simpler,
              visual: concept?.visual,
            },
      );
    } else {
      const q = view.q;
      setFb({
        ok,
        title: ok ? 'Correct' : 'Not quite',
        answer: ok ? undefined : view.options[view.correct],
        why: q.kind !== 'explain' ? q.why : undefined,
        simpler: ok ? undefined : concept?.simpler,
        visual: q.visual ?? concept?.visual,
        basis: `Practice question written from the ${concept?.source ?? 'lecture slides'}`,
      });
    }
  };

  const checkWrite = (giveUp = false) => {
    if (fb || !view || view.kind !== 'write') return;
    const t = view.term;
    const g = giveUp ? 'wrong' : gradeTerm(typed, t.term, t.also);
    setFb(
      g === 'wrong'
        ? {
            ok: false,
            title: giveUp ? 'Here it is' : 'Not quite',
            answer: t.term,
            simpler: concept?.simpler,
            visual: concept?.visual,
            override: !giveUp && typed.trim().length > 0,
          }
        : { ok: true, title: g === 'close' ? `Correct (check the spelling: ${t.term})` : 'Correct', visual: concept?.visual },
    );
  };

  // No auto-continue: feedback (answer, explanation, visual) stays until the learner presses Continue or Enter.

  /* keyboard */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const inField = !!el.closest('input, textarea');
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
        return;
      }
      if (!view) return;
      if (fb) {
        if (e.key === 'Enter' && !el.closest('button')) {
          e.preventDefault();
          if (view.kind !== 'q-explain') commit(fb.ok);
        }
        return;
      }
      if (inField) return;
      if ((view.kind === 'mc' || view.kind === 'q-mc') && /^[1-9]$/.test(e.key)) {
        const i = Number(e.key) - 1;
        if (i < view.options.length) answerMc(i);
      } else if (view.kind === 'q-tf' && /^[12tfTF]$/.test(e.key)) {
        answerMc(/[1tT]/.test(e.key) ? 0 : 1);
      } else if ((view.kind === 'teach' || view.kind === 'checkpoint') && e.key === 'Enter' && !el.closest('button')) {
        e.preventDefault();
        commit(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* ───────── done ───────── */
  if (!cur || s.done) {
    const sum = sessionSummary(ix, store, s);
    return (
      <div className="gs">
        <TopBar progress={progress} label="Finished" onExit={onExit} />
        <div className="gs-main" ref={mainRef}>
          <div className="gs-card">
            <p className="gs-kicker">{path.title}</p>
            <h2 className="gs-h">You’ve worked through the whole path.</h2>
            <p className="gs-p">
              You can recall {sum.progress.learnedTerms} of {sum.progress.terms} terms from memory and have answered {sum.progress.okQs} of {sum.progress.qs} questions correctly.
              Come back tomorrow: terms you learned today return for a quick check, spaced further apart each time you get them right.
            </p>
            <ul className="gs-ideas">
              {(
                [
                  ['visual', 'Picture questions (slides and diagrams)'],
                  ['understanding', 'Understanding checks'],
                  ['application', 'Applying and explaining'],
                ] as const
              ).map(([d, l]) => {
                const all = Object.values(ix.question).filter((q) => q.dim === d);
                const ok = all.filter((q) => (store.qs[q.id]?.right ?? 0) > 0).length;
                return (
                  <li key={d}>
                    {l}: {ok} of {all.length}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <footer className="gs-foot">
          <button type="button" className="sx-btn big" onClick={onExit} autoFocus>
            Done
          </button>
        </footer>
      </div>
    );
  }

  const label = concept ? `Part ${concept.part} · ${concept.title}` : cur.k === 'checkpoint' ? 'Round complete' : 'Review';

  /* ───────── checkpoint ───────── */
  if (view?.kind === 'checkpoint') {
    const thisRound = s.learnedThisSession.slice(s.roundFrom ?? 0).map((t) => ix.term[t]?.term).filter(Boolean);
    const shaky = [...new Set(s.history.filter((h) => !h.ok && (h.s.k === 'mc' || h.s.k === 'write')).map((h) => (h.s as { t: string }).t))]
      .filter((t) => (store.terms[t]?.stage ?? 0) < 3)
      .map((t) => ix.term[t]?.term);
    const nextIdx = ix.path.concepts.findIndex((c) => !store.taught[c.id]);
    const upNext = nextIdx >= 0 ? ix.path.concepts.slice(nextIdx, nextIdx + 2).map((c) => c.title) : [];
    return (
      <div className="gs">
        <TopBar progress={progress} label={label} onExit={onExit} />
        <div className="gs-main" ref={mainRef}>
          <div className="gs-card">
            <p className="gs-kicker">Nice work</p>
            <h2 className="gs-h">{thisRound.length ? 'You can now recall these from memory:' : 'Round complete.'}</h2>
            {thisRound.length > 0 && (
              <ul className="gs-learned">
                {thisRound.map((t) => (
                  <li key={t}>
                    <Check size={16} /> {t}
                  </li>
                ))}
              </ul>
            )}
            {shaky.length > 0 && <p className="gs-p gs-muted">Still settling in, and coming back later: {shaky.join(', ')}.</p>}
            <p className="gs-p gs-muted">
              {upNext.length ? `Up next: ${upNext.join(', then ')}.` : 'Next: a final pass over anything that isn’t solid yet.'} Your place is saved if you stop here.
            </p>
          </div>
        </div>
        <footer className="gs-foot">
          <button type="button" className="sx-link" onClick={onExit}>
            Stop for now
          </button>
          <button type="button" className="sx-btn big" onClick={() => commit(true)} autoFocus>
            Keep going <ArrowRight size={18} />
          </button>
        </footer>
      </div>
    );
  }

  /* ───────── teach ───────── */
  if (view?.kind === 'teach') {
    const c = view.c;
    const again = view.again;
    const v = again ? c.simplerVisual ?? c.visual : c.visual;
    return (
      <div className="gs">
        <TopBar progress={progress} label={label} onExit={onExit} />
        <div className="gs-main" ref={mainRef}>
          <div className="gs-card teach">
            <p className="gs-kicker">{again ? 'Let’s try this another way' : `New idea · Part ${c.part}`}</p>
            <h2 className="gs-h">{c.title}</h2>
            {again ? (
              <p className="gs-p">{c.simpler}</p>
            ) : (
              c.teach.map((p, i) => (
                <p key={i} className="gs-p">
                  <Rich text={p} />
                </p>
              ))
            )}
            {c.terms.length > 0 && (
              <dl className="gs-terms">
                {c.terms.map((t) => (
                  <div key={t.id}>
                    <dt>{t.term}</dt>
                    <dd>{t.def}</dd>
                  </div>
                ))}
              </dl>
            )}
            {v && <PathFigure v={v} />}
            <p className="gs-source">Source: {c.source}</p>
          </div>
        </div>
        <footer className="gs-foot">
          {!again && !c.terms.some((t) => (store.terms[t.id]?.right ?? 0) + (store.terms[t.id]?.wrong ?? 0) > 0) && (
            <button type="button" className="sx-link" onClick={() => commit(true, { skipTeach: true })}>
              I know this already
            </button>
          )}
          <button type="button" className="sx-btn big" onClick={() => commit(true)} autoFocus>
            {again ? 'Try again' : 'Got it'} <ArrowRight size={18} />
          </button>
        </footer>
      </div>
    );
  }

  if (!view) return null;

  /* ───────── questions ───────── */
  const kicker =
    view.kind === 'mc'
      ? view.dir === 'd2t'
        ? 'Which term is this?'
        : 'What does this term mean?'
      : view.kind === 'write'
        ? view.review
          ? 'From memory · review'
          : 'From memory'
        : view.kind === 'q-explain'
          ? 'Explain it'
          : view.q.dim === 'visual'
            ? 'Look at the picture'
            : view.q.dim === 'application'
              ? 'Use what you know'
              : 'Check your understanding';

  return (
    <div className="gs">
      <TopBar progress={progress} label={label} onExit={onExit} />
      <div className="gs-main" ref={mainRef}>
        <div className="gs-card">
          <p className="gs-kicker">{kicker}</p>

          {view.kind === 'mc' && <h2 className={`gs-q ${view.dir === 't2d' ? 'term' : ''}`}>{view.prompt}</h2>}
          {view.kind === 'write' && (
            <>
              <h2 className="gs-q">{view.term.def}</h2>
              <p className="gs-hint">Type the term.</p>
            </>
          )}
          {(view.kind === 'q-mc' || view.kind === 'q-tf' || view.kind === 'q-explain') && (
            <>
              {view.kind === 'q-tf' && <p className="gs-hint">True or false?</p>}
              <h2 className="gs-q">{view.q.prompt}</h2>
              {view.q.visual && (
                <PathFigure
                  v={{ ...view.q.visual, src: questionSrc(view.q.visual.src), alt: 'Lecture picture for this question (labels that give the answer are covered)' }}
                  showLook={false}
                />
              )}
            </>
          )}

          {(view.kind === 'mc' || view.kind === 'q-mc' || view.kind === 'q-tf') && (
            <div className={`gs-opts ${view.kind === 'q-tf' ? 'tf' : ''}`} role="group" aria-label="Answers">
              {view.options.map((o, i) => {
                const state = fb ? (i === view.correct ? 'right' : i === pick ? 'wrong' : 'dim') : '';
                return (
                  <button key={i} type="button" className={`gs-opt ${state}`} disabled={!!fb} onClick={() => answerMc(i)}>
                    <span className="gs-opt-k">{view.kind === 'q-tf' ? (i === 0 ? 'T' : 'F') : i + 1}</span>
                    <span>{o}</span>
                  </button>
                );
              })}
            </div>
          )}

          {view.kind === 'write' && (
            <form
              className="gs-write"
              onSubmit={(e) => {
                e.preventDefault();
                if (fb) commit(fb.ok);
                else checkWrite();
              }}
            >
              <input
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                readOnly={!!fb}
                aria-label="Your answer"
                placeholder="Type your answer"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className={fb ? (fb.ok ? 'right' : 'wrong') : ''}
              />
              {!fb && (
                <div className="gs-write-row">
                  <button type="button" className="sx-link" onClick={() => checkWrite(true)}>
                    I don’t know
                  </button>
                  <button type="submit" className="sx-btn" disabled={!typed.trim()}>
                    Check
                  </button>
                </div>
              )}
            </form>
          )}

          {view.kind === 'q-explain' && (
            <div className="gs-write">
              <textarea
                autoFocus
                rows={4}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                readOnly={explainShown}
                placeholder="Write it in your own words"
                aria-label="Your explanation"
              />
              {!explainShown && (
                <div className="gs-write-row">
                  <button type="button" className="sx-link" onClick={() => setExplainShown(true)}>
                    Show me the answer
                  </button>
                  <button type="button" className="sx-btn" disabled={!typed.trim()} onClick={() => setExplainShown(true)}>
                    Check
                  </button>
                </div>
              )}
              {explainShown && (
                <ExplainCheck q={view.q as Extract<PathQuestion, { kind: 'explain' }>} text={typed} source={concept?.source} onRate={(ok) => commit(ok)} />
              )}
            </div>
          )}

          {fb && (
            <div className={`gs-fb ${fb.ok ? 'ok' : 'no'}`} role="status">
              <p className="gs-fb-t">
                {fb.ok ? <Check size={18} /> : <X size={18} />} {fb.title}
              </p>
              {fb.answer && (
                <p className="gs-fb-a">
                  <span>Answer:</span> {fb.answer}
                </p>
              )}
              {fb.why && <p className="gs-fb-why">{fb.why}</p>}
              {fb.simpler && (
                <p className="gs-fb-simple">
                  <span>Another way to think about it:</span> {fb.simpler}
                </p>
              )}
              {fb.visual && <PathFigure v={fb.visual} compact />}
              {fb.basis && <p className="gs-source">{fb.basis}</p>}
            </div>
          )}
        </div>
      </div>
      {fb && view.kind !== 'q-explain' && (
        <footer className="gs-foot">
          {fb.override && (
            <button type="button" className="sx-link" onClick={() => commit(true)}>
              I was right
            </button>
          )}
          <button type="button" className="sx-btn big" onClick={() => commit(fb.ok)} autoFocus>
            Continue <ArrowRight size={18} />
          </button>
        </footer>
      )}
    </div>
  );
};

const TopBar: React.FC<{ progress: number; label: string; onExit: () => void }> = ({ progress, label, onExit }) => (
  <header className="gs-top">
    <button type="button" className="gs-exit" onClick={onExit} aria-label="Save and exit" title="Save and exit (Esc)">
      <X size={20} />
    </button>
    <span className="gs-label">{label}</span>
    <div className="gs-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Path progress">
      <span style={{ width: `${Math.max(2, progress * 100)}%` }} />
    </div>
  </header>
);

const ExplainCheck: React.FC<{ q: Extract<PathQuestion, { kind: 'explain' }>; text: string; source?: string; onRate: (ok: boolean) => void }> = ({ q, text, source, onRate }) => {
  const hits = matchIdeas(text, q.keywords);
  const n = hits.filter(Boolean).length;
  return (
    <div className="gs-fb neutral">
      <p className="gs-fb-t">Compare with a model answer</p>
      <p className="gs-fb-why">{q.model}</p>
      <p className="gs-hint">The main ideas:</p>
      <ul className="gs-ideas">
        {q.ideas.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      {text.trim() && (
        <p className="gs-hint">
          Your answer mentions {n} of {q.keywords.length} key words StudyForge looks for. That is only a rough guide, so judge for yourself:
        </p>
      )}
      <p className="gs-source">Self-checked. Model answer written from the {source ?? 'lecture slides'}</p>
      <div className="gs-write-row">
        <button type="button" className="sx-btn ghost" onClick={() => onRate(false)}>
          Not yet
        </button>
        <button type="button" className="sx-btn" onClick={() => onRate(true)} autoFocus>
          I had the main ideas
        </button>
      </div>
    </div>
  );
};

/* ───────────── view model ───────────── */
type View =
  | { kind: 'teach'; c: PathIndex['concept'][string]; again?: boolean }
  | { kind: 'checkpoint' }
  | { kind: 'mc'; dir: 'd2t' | 't2d'; prompt: string; options: string[]; correct: number }
  | { kind: 'write'; term: PathIndex['term'][string]; review?: boolean }
  | { kind: 'q-mc'; q: PathQuestion; options: string[]; correct: number }
  | { kind: 'q-tf'; q: PathQuestion; options: string[]; correct: number }
  | { kind: 'q-explain'; q: PathQuestion };

function buildView(ix: PathIndex, store: GuidedStore, cur: Step | null): View | null {
  if (!cur) return null;
  switch (cur.k) {
    case 'checkpoint':
      return { kind: 'checkpoint' };
    case 'teach':
      return { kind: 'teach', c: ix.concept[cur.c], again: cur.again };
    case 'write':
      return { kind: 'write', term: ix.term[cur.t], review: cur.review };
    case 'mc': {
      const t = ix.term[cur.t];
      // distractors: only terms already taught, nearest in the path first
      const pool = Object.values(ix.term).filter((x) => x.id !== t.id && (store.terms[x.id]?.stage ?? 0) >= 1 && norm(x.def) !== norm(t.def));
      const ranked = shuffle(pool).sort((a, b) => Math.abs(a.idx - t.idx) - Math.abs(b.idx - t.idx));
      const picks = [t, ...ranked.slice(0, 3)];
      const order = shuffle(picks);
      return {
        kind: 'mc',
        dir: cur.dir,
        prompt: cur.dir === 'd2t' ? t.def : t.term,
        options: order.map((x) => (cur.dir === 'd2t' ? x.term : x.def)),
        correct: order.indexOf(t),
      };
    }
    case 'q': {
      const q = ix.question[cur.q];
      if (q.kind === 'explain') return { kind: 'q-explain', q };
      if (q.kind === 'tf') return { kind: 'q-tf', q, options: ['True', 'False'], correct: q.answer ? 0 : 1 };
      const idx = shuffle(q.options.map((_, i) => i));
      return { kind: 'q-mc', q, options: idx.map((i) => q.options[i]), correct: idx.indexOf(q.answer) };
    }
  }
}

/* ───────────── entry card on the Study home ───────────── */
function pathStatus(path: LearningPath, store: GuidedStore) {
  const ix = indexPath(path);
  const saved = !!savedSession(store, path.id);
  const taught = path.concepts.filter((c) => store.taught[c.id]).length;
  const terms = Object.keys(ix.term);
  const learned = terms.filter((t) => (store.terms[t]?.stage ?? 0) >= 3).length;
  const nextC = path.concepts.find((c) => !store.taught[c.id]);
  const due = terms.filter((t) => {
    const m = store.terms[t];
    return m && m.stage >= 3 && (m.due ?? Infinity) <= Date.now();
  }).length;
  return { ix, saved, taught, learned, terms: terms.length, nextC, due };
}

export const GuidedStart: React.FC<{
  paths: LearningPath[];
  courseLabel: string;
  onStart: (p: LearningPath) => void;
  onClassic: () => void;
}> = ({ paths, courseLabel, onStart, onClassic }) => {
  const store = readStore();
  const stats = paths.map((p) => ({ p, ...pathStatus(p, store) }));
  // The suggested topic: the one in progress, else the first not finished, else the first.
  const cur = stats.find((x) => x.saved) ?? stats.find((x) => x.nextC) ?? stats[0];
  const { p: path, saved, taught, learned, nextC, due } = cur;
  const total = cur.terms;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, button')) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onStart(path);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const title = saved ? 'Pick up where you left off.' : taught === 0 ? `Learn ${/^[A-Z][a-z]/.test(path.short) ? path.short[0].toLowerCase() + path.short.slice(1) : path.short} from the beginning.` : nextC ? 'Ready for the next step?' : 'Keep it fresh.';
  const sub = saved
    ? `${path.short}: you’re in “${nextC?.title ?? 'review'}”. Everything is saved.`
    : taught === 0
      ? 'No background needed. You’ll learn one small idea at a time, see the lecture slide for it, and answer a few quick questions before moving on. About 10 minutes per round, and your place is always saved.'
      : nextC
        ? `${path.short}: ${learned} of ${total} terms learned.${due ? ` ${due} to review first, then` : ' Next:'} ${nextC.title}.`
        : `${path.short}: ${learned} of ${total} terms learned.${due ? ` ${due} are due for a quick review.` : ' Nothing is due right now; a practice round is still useful.'}`;
  return (
    <section className="sh-start">
      <h1 className="sh-title">{title}</h1>
      <p className="sh-sub">{sub}</p>
      <div className="sh-go">
        <button type="button" className="sx-btn big" onClick={() => onStart(path)} autoFocus>
          {saved ? 'Continue' : 'Start'} <ArrowRight size={18} />
        </button>
      </div>
      {stats.length > 1 && (
        <ul className="gs-topics" aria-label="Topics">
          {stats.map((x) => (
            <li key={x.p.id}>
              <button type="button" className={x.p.id === path.id ? 'on' : ''} onClick={() => onStart(x.p)}>
                <span className="gs-topic-name">{x.p.short}</span>
                <span className="gs-topic-meta">
                  {x.saved ? 'In progress · ' : ''}
                  {x.learned} of {x.terms} terms{x.due ? ` · ${x.due} due` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="sx-link" onClick={onClassic}>
        Mixed review of all {courseLabel} topics instead
      </button>
    </section>
  );
};
