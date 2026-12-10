/**
 * Guided path engine (Quizlet-Learn-style rounds over a beginner-first concept sequence).
 *
 * Each round introduces up to two new concepts:
 *   teach card → recognise each new term (multiple choice) → mixed practice:
 *   recall each term from memory (typed), picture and concept questions, and terms from earlier rounds.
 * A miss shows the answer, then the item comes back a few steps later. Two misses on one concept in a
 * round bring back its plainer explanation and picture before the next try.
 * A term counts as learned when it is recalled from memory; as solid once that happens on two days.
 *
 * All state is plain JSON in one localStorage key, separate from every other StudyForge key.
 */
import type { LearningPath, PathConcept, PathQuestion, PathTerm } from './types';

export const GUIDED_KEY = 'study-forge-guided-v1';

export type Step =
  | { k: 'teach'; c: string; again?: boolean }
  | { k: 'mc'; t: string; dir: 'd2t' | 't2d' }
  | { k: 'write'; t: string; testOut?: boolean; review?: boolean }
  | { k: 'q'; q: string; review?: boolean }
  | { k: 'checkpoint' };

export interface TermMem {
  stage: 0 | 1 | 2 | 3; // 0 new · 1 taught · 2 recognised · 3 recalled from memory
  right: number;
  wrong: number;
  days: string[]; // days on which it was recalled from memory
  due?: number;
  lastAt?: number;
  lastOk?: boolean;
}
export interface QMem {
  right: number;
  wrong: number;
  days: string[];
  due?: number;
  lastAt?: number;
  lastOk?: boolean;
}
export interface GuidedSession {
  v: 1;
  id: string;
  pathId: string;
  startedAt: number;
  step: number;
  round: number;
  /** concepts introduced in the current round */
  roundConcepts: string[];
  queue: { s: Step; at: number }[];
  current: Step | null;
  history: { s: Step; ok: boolean; at: number }[];
  misses: Record<string, number>; // per item key, this session
  conceptMisses: Record<string, number>; // per concept, this round
  retaught: string[]; // concepts re-taught this round
  learnedThisSession: string[]; // term ids recalled this session
  roundFrom?: number; // learnedThisSession length when the current round started
  done: boolean;
}
export interface GuidedStore {
  v: 1;
  terms: Record<string, TermMem>;
  qs: Record<string, QMem>;
  taught: Record<string, number>; // concept id → when first taught (or tested out)
  session: GuidedSession | null;
  /** Unfinished sessions of other paths, set aside when the learner switches course. */
  parked?: Record<string, GuidedSession>;
  rounds: number;
}

const ROUND_NEW = 2;
const RETRY_CAP = 3;
const INTERVALS = [1, 3, 7, 14];

/* ───────────── storage ───────────── */
export function readStore(): GuidedStore {
  try {
    const raw = localStorage.getItem(GUIDED_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.v === 1) return { terms: {}, qs: {}, taught: {}, session: null, rounds: 0, ...p };
    }
  } catch {
    /* ignore */
  }
  return { v: 1, terms: {}, qs: {}, taught: {}, session: null, rounds: 0 };
}
/** The unfinished session for this path, whether active or parked. */
export function savedSession(st: GuidedStore, pathId: string): GuidedSession | null {
  const live = st.session && st.session.pathId === pathId && !st.session.done && st.session.current ? st.session : null;
  return live ?? st.parked?.[pathId] ?? null;
}
/** Make this path's saved session the active one, parking any other unfinished session. */
export function activatePath(st: GuidedStore, pathId: string): GuidedStore {
  const cur = st.session;
  if (cur && cur.pathId === pathId) return st;
  const parked = { ...(st.parked ?? {}) };
  if (cur && !cur.done && cur.current) parked[cur.pathId] = cur;
  const mine = parked[pathId] ?? null;
  delete parked[pathId];
  return { ...st, session: mine, parked };
}
export function writeStore(s: GuidedStore) {
  try {
    localStorage.setItem(GUIDED_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/* ───────────── lookups ───────────── */
export interface PathIndex {
  path: LearningPath;
  concept: Record<string, PathConcept & { idx: number }>;
  term: Record<string, PathTerm & { concept: string; idx: number }>;
  question: Record<string, PathQuestion & { concept: string }>;
}
const cache = new Map<string, PathIndex>();
export function indexPath(path: LearningPath): PathIndex {
  const hit = cache.get(path.id);
  if (hit) return hit;
  const ix: PathIndex = { path, concept: {}, term: {}, question: {} };
  path.concepts.forEach((c, idx) => {
    ix.concept[c.id] = { ...c, idx };
    c.terms.forEach((t) => (ix.term[t.id] = { ...t, concept: c.id, idx }));
    c.questions.forEach((q) => (ix.question[q.id] = { ...q, concept: c.id }));
  });
  cache.set(path.id, ix);
  return ix;
}

export const stepKey = (s: Step) =>
  s.k === 'teach' ? `teach:${s.c}` : s.k === 'mc' ? `mc:${s.t}` : s.k === 'write' ? `write:${s.t}` : s.k === 'q' ? `q:${s.q}` : 'checkpoint';

export const stepConcept = (ix: PathIndex, s: Step) =>
  s.k === 'teach' ? s.c : s.k === 'mc' || s.k === 'write' ? ix.term[s.t]?.concept : s.k === 'q' ? ix.question[s.q]?.concept : undefined;

/* ───────────── days ───────────── */
export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const startOfDay = (t = Date.now()) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/* ───────────── progress ───────────── */
export type TermLevel = 'new' | 'learning' | 'learned' | 'solid';
export function termLevel(m?: TermMem): TermLevel {
  if (!m || m.stage === 0) return 'new';
  if (m.stage < 3) return 'learning';
  return m.days.length >= 2 && m.lastOk !== false ? 'solid' : 'learned';
}

/** Next concept index not yet taught. */
export function nextConceptIdx(ix: PathIndex, store: GuidedStore) {
  const i = ix.path.concepts.findIndex((c) => !store.taught[c.id]);
  return i < 0 ? ix.path.concepts.length : i;
}

export function pathProgress(ix: PathIndex, store: GuidedStore) {
  const terms = Object.keys(ix.term);
  const qs = Object.keys(ix.question);
  const learnedTerms = terms.filter((t) => (store.terms[t]?.stage ?? 0) >= 3).length;
  const solidTerms = terms.filter((t) => termLevel(store.terms[t]) === 'solid').length;
  const okQs = qs.filter((q) => (store.qs[q]?.right ?? 0) > 0).length;
  const taught = ix.path.concepts.filter((c) => store.taught[c.id]).length;
  const due = dueSteps(ix, store).length;
  return {
    terms: terms.length,
    learnedTerms,
    solidTerms,
    qs: qs.length,
    okQs,
    concepts: ix.path.concepts.length,
    taught,
    due,
    fraction: (learnedTerms + okQs) / Math.max(1, terms.length + qs.length),
  };
}

/** Items due for spaced review today. */
export function dueSteps(ix: PathIndex, store: GuidedStore, now = Date.now()): Step[] {
  const out: { s: Step; due: number }[] = [];
  Object.entries(store.terms).forEach(([t, m]) => {
    if (!ix.term[t] || m.stage < 3 || (m.due ?? Infinity) > now) return;
    out.push({ s: { k: 'write', t, review: true }, due: m.due! });
  });
  Object.entries(store.qs).forEach(([q, m]) => {
    const qq = ix.question[q];
    if (!qq || qq.kind === 'explain' || (m.due ?? Infinity) > now) return;
    out.push({ s: { k: 'q', q, review: true }, due: m.due! });
  });
  return out.sort((a, b) => a.due - b.due).map((x) => x.s);
}

/* ───────────── session ───────────── */
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export function newSession(ix: PathIndex, store: GuidedStore): GuidedSession {
  const s: GuidedSession = {
    v: 1,
    id: `g${Date.now()}`,
    pathId: ix.path.id,
    startedAt: Date.now(),
    step: 0,
    round: store.rounds,
    roundConcepts: [],
    queue: [],
    current: null,
    history: [],
    misses: {},
    conceptMisses: {},
    retaught: [],
    learnedThisSession: [],
    done: false,
  };
  // Warm-up: due reviews first (at most 8), then the next round.
  const due = dueSteps(ix, store).slice(0, 8);
  if (due.length) {
    s.queue = due.map((st, i) => ({ s: st, at: i }));
    s.queue.push({ s: { k: 'checkpoint' }, at: due.length });
    return advance(ix, store, s);
  }
  return advance(ix, store, planRound(ix, store, s));
}

/** Queue the next round: up to two new concepts, their questions, and a little review. */
function planRound(ix: PathIndex, store: GuidedStore, s0: GuidedSession): GuidedSession {
  const s: GuidedSession = { ...s0, queue: [], roundConcepts: [], conceptMisses: {}, retaught: [], roundFrom: s0.learnedThisSession.length };
  const start = nextConceptIdx(ix, store);
  const concepts = ix.path.concepts.slice(start);
  const picked: PathConcept[] = [];
  let weight = 0;
  for (const c of concepts) {
    if (picked.length && weight + Math.max(1, c.terms.length) / 2 > ROUND_NEW + 0.5) break;
    picked.push(c);
    weight += Math.max(1, c.terms.length) / 2;
    if (picked.length >= ROUND_NEW) break;
  }
  if (!picked.length) {
    // Path fully taught: practise whatever isn't learned yet, then finish.
    const left = Object.keys(ix.term).filter((t) => (store.terms[t]?.stage ?? 0) < 3);
    const qLeft = Object.keys(ix.question).filter((q) => !(store.qs[q]?.right ?? 0));
    if (!left.length && !qLeft.length) return { ...s, done: true };
    let at = s.step;
    shuffle(left).forEach((t) => s.queue.push({ s: (store.terms[t]?.stage ?? 0) >= 2 ? { k: 'write', t } : { k: 'mc', t, dir: 'd2t' }, at: at++ }));
    qLeft.forEach((q) => s.queue.push({ s: { k: 'q', q }, at: at++ }));
    s.queue.push({ s: { k: 'checkpoint' }, at: at + 50 });
    return s;
  }
  let at = s.step;
  const mixed: Step[] = [];
  picked.forEach((c) => {
    s.roundConcepts.push(c.id);
    s.queue.push({ s: { k: 'teach', c: c.id }, at: at++ });
    shuffle(c.terms).forEach((t) => s.queue.push({ s: { k: 'mc', t: t.id, dir: 'd2t' }, at: at++ }));
    c.questions.filter((q) => q.kind !== 'explain').forEach((q) => mixed.push({ k: 'q', q: q.id }));
  });
  // Interleave up to 3 terms from earlier concepts (retrieval of older material).
  const earlier = Object.keys(ix.term).filter(
    (t) => ix.term[t].idx < start && (store.terms[t]?.stage ?? 0) >= 3 && !s.learnedThisSession.includes(t),
  );
  shuffle(earlier)
    .slice(0, 3)
    .forEach((t) => mixed.push({ k: 'write', t, review: true }));
  shuffle(mixed).forEach((st) => s.queue.push({ s: st, at: at++ }));
  picked.forEach((c) => c.questions.filter((q) => q.kind === 'explain').forEach((q) => s.queue.push({ s: { k: 'q', q: q.id }, at: at + 40 })));
  s.queue.push({ s: { k: 'checkpoint' }, at: at + 100 });
  return s;
}

/** Pick the next step: the earliest ready item; the checkpoint only when nothing else remains. */
export function advance(ix: PathIndex, store: GuidedStore, s0: GuidedSession): GuidedSession {
  const s: GuidedSession = { ...s0, queue: [...s0.queue] };
  if (s.done) return { ...s, current: null };
  const others = s.queue.filter((x) => x.s.k !== 'checkpoint');
  if (!others.length) {
    const cp = s.queue.find((x) => x.s.k === 'checkpoint');
    if (cp) return { ...s, queue: [], current: cp.s };
    const next = planRound(ix, store, { ...s, round: s.round + 1 });
    if (next.done) return { ...next, current: null };
    return advance(ix, store, next);
  }
  // earliest item whose time has come; otherwise the soonest one (no waiting around)
  const ready = others.filter((x) => x.at <= s.step).sort((a, b) => a.at - b.at);
  const pick = ready[0] ?? [...others].sort((a, b) => a.at - b.at)[0];
  s.queue.splice(s.queue.indexOf(pick), 1);
  // skip an MC for a term already recalled this session, or a write for a term no longer needing it
  if (pick.s.k === 'mc' && (store.terms[pick.s.t]?.stage ?? 0) >= 3 && s.learnedThisSession.includes(pick.s.t)) return advance(ix, store, s);
  return { ...s, current: pick.s };
}

export interface Result {
  ok: boolean;
  /** learner pressed "I know this already" on a teach card */
  skipTeach?: boolean;
}

/** Apply the outcome of the current step. Returns the new session and store (both already advanced). */
export function apply(ix: PathIndex, store0: GuidedStore, s0: GuidedSession, r: Result): { s: GuidedSession; store: GuidedStore } {
  const store: GuidedStore = { ...store0, terms: { ...store0.terms }, qs: { ...store0.qs }, taught: { ...store0.taught } };
  const cur = s0.current!;
  const s: GuidedSession = {
    ...s0,
    queue: [...s0.queue],
    history: [...s0.history],
    misses: { ...s0.misses },
    conceptMisses: { ...s0.conceptMisses },
    retaught: [...s0.retaught],
    learnedThisSession: [...s0.learnedThisSession],
    step: s0.step + 1,
    current: null,
  };
  const later = (st: Step, gap: number) => {
    const k = stepKey(st);
    if (!s.queue.some((x) => stepKey(x.s) === k)) s.queue.push({ s: st, at: s.step + gap });
  };
  const now = Date.now();
  const today = dayKey(now);

  const termMem = (t: string): TermMem => (store.terms[t] = { ...(store.terms[t] ?? { stage: 0, right: 0, wrong: 0, days: [] }) });
  const schedule = (m: { days: string[]; due?: number }, missed: boolean) => {
    if (!m.days.includes(today)) m.days = [...m.days, today].slice(-8);
    const n = missed ? 0 : Math.min(m.days.length - 1, INTERVALS.length - 1);
    m.due = startOfDay(now) + INTERVALS[n] * 86400000;
  };
  const missConcept = (cid: string | undefined) => {
    if (!cid) return;
    const n = (s.conceptMisses[cid] = (s.conceptMisses[cid] ?? 0) + 1);
    if (n >= 2 && !s.retaught.includes(cid)) {
      s.retaught.push(cid);
      s.queue.push({ s: { k: 'teach', c: cid, again: true }, at: s.step - 1 });
    }
  };
  const capped = (k: string) => (s.misses[k] = (s.misses[k] ?? 0) + 1) >= RETRY_CAP;

  switch (cur.k) {
    case 'checkpoint': {
      store.rounds = (store.rounds ?? 0) + 1;
      const next = planRound(ix, store, { ...s, round: s.round + 1 });
      if (next.done) return { s: { ...next, current: null, done: true }, store };
      return { s: advance(ix, store, next), store };
    }
    case 'teach': {
      const c = ix.concept[cur.c];
      if (!store.taught[c.id]) store.taught[c.id] = now;
      c.terms.forEach((t) => {
        const m = termMem(t.id);
        if (m.stage < 1) m.stage = 1;
      });
      const tried = c.terms.some((t) => (store.terms[t.id]?.right ?? 0) + (store.terms[t.id]?.wrong ?? 0) > 0);
      if (r.skipTeach && !tried) {
        // test out: recall every term straight away (concepts without terms: their first question)
        s.queue = s.queue.filter((x) => !(x.s.k === 'mc' && ix.term[x.s.t]?.concept === c.id));
        if (c.terms.length) c.terms.forEach((t, i) => s.queue.push({ s: { k: 'write', t: t.id, testOut: true }, at: s.step - 1 + i }));
        else if (c.questions[0]) later({ k: 'q', q: c.questions[0].id }, 0);
      }
      break;
    }
    case 'mc': {
      const m = termMem(cur.t);
      m.lastAt = now;
      m.lastOk = r.ok;
      s.history.push({ s: cur, ok: r.ok, at: now });
      if (r.ok) {
        m.right += 1;
        if (m.stage < 2) m.stage = 2;
        later({ k: 'write', t: cur.t }, 2);
      } else {
        m.wrong += 1;
        missConcept(ix.term[cur.t]?.concept);
        if (!capped(`mc:${cur.t}`)) later({ k: 'mc', t: cur.t, dir: cur.dir === 'd2t' ? 't2d' : 'd2t' }, 2);
      }
      break;
    }
    case 'write': {
      const m = termMem(cur.t);
      m.lastAt = now;
      m.lastOk = r.ok;
      s.history.push({ s: cur, ok: r.ok, at: now });
      const missedBefore = (s.misses[`mc:${cur.t}`] ?? 0) + (s.misses[`write:${cur.t}`] ?? 0) > 0;
      if (r.ok) {
        m.right += 1;
        m.stage = 3;
        if (!s.learnedThisSession.includes(cur.t)) s.learnedThisSession.push(cur.t);
        schedule(m, missedBefore);
      } else {
        m.wrong += 1;
        if (m.stage >= 3) m.due = now; // forgotten: due again
        missConcept(ix.term[cur.t]?.concept);
        const cid = ix.term[cur.t]?.concept;
        if (cur.testOut && cid) {
          // didn't really know it: teach it now, then the normal recognise → recall route
          s.queue = s.queue.filter((x) => !(x.s.k === 'write' && x.s.testOut && ix.term[x.s.t]?.concept === cid));
          const termsLeft = ix.concept[cid].terms.map((t) => t.id);
          s.queue.push({ s: { k: 'teach', c: cid, again: false }, at: s.step - 1 });
          termsLeft.forEach((t) => (store.terms[t]?.stage ?? 0) < 3 && later({ k: 'mc', t, dir: 'd2t' }, 1));
        } else if (!capped(`write:${cur.t}`)) {
          later({ k: 'mc', t: cur.t, dir: 't2d' }, 2);
        }
      }
      break;
    }
    case 'q': {
      const q = ix.question[cur.q];
      const m = (store.qs[cur.q] = { ...(store.qs[cur.q] ?? { right: 0, wrong: 0, days: [] }) });
      m.lastAt = now;
      m.lastOk = r.ok;
      s.history.push({ s: cur, ok: r.ok, at: now });
      if (r.ok) {
        m.right += 1;
        schedule(m, (s.misses[`q:${cur.q}`] ?? 0) > 0);
      } else {
        m.wrong += 1;
        m.due = now;
        missConcept(q?.concept);
        if (!capped(`q:${cur.q}`) && q?.kind !== 'explain') later({ k: 'q', q: cur.q }, 3);
      }
      break;
    }
  }
  return { s: advance(ix, store, s), store };
}

/** Terms whose misses hit the cap this session, or still not recalled. */
export function sessionSummary(ix: PathIndex, store: GuidedStore, s: GuidedSession) {
  const learned = s.learnedThisSession.map((t) => ix.term[t]?.term).filter(Boolean) as string[];
  const firstTry = new Map<string, boolean>();
  s.history.forEach((h) => {
    const k = stepKey(h.s);
    if (!firstTry.has(k)) firstTry.set(k, h.ok);
  });
  const shaky = [...new Set(s.history.filter((h) => !h.ok).map((h) => stepConcept(ix, h.s)).filter(Boolean) as string[])]
    .filter((c) => ix.concept[c])
    .map((c) => ix.concept[c].title);
  const byDim = { recognition: [0, 0], recall: [0, 0], visual: [0, 0], understanding: [0, 0], application: [0, 0] } as Record<string, [number, number]>;
  s.history.forEach((h) => {
    const d =
      h.s.k === 'mc' ? 'recognition' : h.s.k === 'write' ? 'recall' : h.s.k === 'q' ? (ix.question[h.s.q]?.dim ?? 'understanding') : null;
    if (!d) return;
    byDim[d][1] += 1;
    if (h.ok) byDim[d][0] += 1;
  });
  return { learned, shaky, byDim, answered: s.history.length, progress: pathProgress(ix, store) };
}
