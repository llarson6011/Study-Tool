/**
 * Adaptive session engine (Quizlet-Learn-style progression + successive relearning).
 *
 *  Learn   → a short group of related terms is introduced (or skipped with "test me first")
 *  Recall  → each term is recognised (multiple choice) and then produced from memory (typed / flashcard)
 *  Apply   → concept checks, misconception checks, exam and assignment questions, written application
 *  Retain  → misses return later in the same session; items reached to criterion come back on later days
 *
 * The session state is plain JSON so it can be saved after every answer and resumed exactly.
 */
import { ACTIVE_WORKSPACES } from '../data/courseRegistry';
import type { WorkspaceProgressState } from '../types/courses';
import { Dim, WsId, getBank, lectureSortKey, topicLectures } from './bank';
import { LearnMem, isDue, levelOf } from './memory';

export type Kind =
  | 'learn' // introduce a group of terms
  | 'mc-t2d' // term → choose the definition
  | 'mc-d2t' // definition → choose the term
  | 'write' // definition → type the term
  | 'flash' // term → recall the meaning, flip, rate yourself
  | 'concept' // topic guided check (MC)
  | 'myth' // true / false on a common misconception
  | 'exam' // course exam question (any format)
  | 'apply' // topic independent practice (written / calculation)
  | 'assign'; // verified GEOG 178 assignment question (written recall, self-checked)

export interface Ref {
  kind: Kind;
  id: string; // term key, topic id, "topic#i", question id, or group "topicId|k1,k2"
  seed: number;
  review?: boolean;
}

export type ScopeKind = 'recommended' | 'weak' | 'exam' | 'unit' | 'lecture' | 'topic' | 'terms';
export interface Scope {
  kind: ScopeKind;
  value?: string;
}

export interface TermStage {
  mc: boolean; // recognised this session
  recallOk: number; // correct recalls this session
  missed: boolean;
  done: boolean; // reached criterion this session
}

export interface HistoryEntry {
  ref: Ref;
  ok: boolean;
  dim: Dim | null;
  topicId: string;
  at: number;
  label: string;
}

export interface SessionState {
  v: 1;
  id: string;
  wsId: WsId;
  scope: Scope;
  label: string;
  minutes: number;
  startedAt: number;
  step: number;
  spentSec: number;
  plan: Ref[];
  pending: { ref: Ref; notBefore: number }[];
  current: Ref | null;
  history: HistoryEntry[];
  terms: Record<string, TermStage>;
  retries: Record<string, number>;
  done: boolean;
}

export const EST_SEC: Record<Kind, number> = {
  learn: 45,
  'mc-t2d': 12,
  'mc-d2t': 12,
  write: 20,
  flash: 15,
  concept: 25,
  myth: 15,
  exam: 60,
  apply: 120,
  assign: 50,
};

export const KIND_DIM: Record<Kind, Dim | null> = {
  learn: null,
  'mc-t2d': 'recognition',
  'mc-d2t': 'recognition',
  write: 'recall',
  flash: 'recall',
  concept: 'understanding',
  myth: 'understanding',
  exam: 'understanding',
  apply: 'application',
  assign: 'recall',
};

export const DIM_LABEL: Record<Dim, string> = {
  recognition: 'Recognition',
  recall: 'Recall from memory',
  understanding: 'Understanding',
  visual: 'Visual identification',
  application: 'Application',
};

export const memKey = (r: Pick<Ref, 'kind' | 'id'>) =>
  r.kind === 'mc-t2d' || r.kind === 'mc-d2t' || r.kind === 'write' || r.kind === 'flash' ? r.id : `${r.kind}:${r.id}`;

export function examDim(qid: string): Dim {
  const q = getBank().exam[qid];
  if (!q) return 'understanding';
  if (q.format === 'visual-id') return 'visual';
  if (q.format === 'calculation' || q.format === 'written' || q.format === 'short-answer') return 'application';
  return 'understanding';
}
export const refDim = (r: Ref): Dim | null => (r.kind === 'exam' ? examDim(r.id) : KIND_DIM[r.kind]);

export function refTopic(r: Ref): string {
  const b = getBank();
  switch (r.kind) {
    case 'learn':
      return r.id.split('|')[0];
    case 'mc-t2d':
    case 'mc-d2t':
    case 'write':
    case 'flash':
      return b.terms[r.id]?.topicId ?? '';
    case 'concept':
    case 'apply':
      return r.id;
    case 'myth':
      return r.id.split('#')[0];
    case 'exam':
      return b.exam[r.id]?.topicId ?? '';
    case 'assign':
      return b.assignments[r.id]?.topicId ?? '';
  }
}

const recallKind = (termKey: string): Kind => (getBank().terms[termKey]?.writable ? 'write' : 'flash');
let seedCounter = Date.now() % 100000;
const seed = () => (seedCounter = (seedCounter * 48271 + 11) % 2147483647);

/* ───────────── scope helpers ───────────── */
export function scopeTopics(wsId: WsId, scope: Scope): string[] {
  const topics = ACTIVE_WORKSPACES[wsId].topics;
  switch (scope.kind) {
    case 'unit':
      return topics.filter((t) => String(t.unitNumber) === scope.value).map((t) => t.id);
    case 'lecture':
      return topics.filter((t) => topicLectures(t).includes(scope.value ?? '')).map((t) => t.id);
    case 'topic':
      return topics.filter((t) => t.id === scope.value).map((t) => t.id);
    default:
      return topics.map((t) => t.id);
  }
}

export function listUnits(wsId: WsId) {
  const seen = new Map<number, string>();
  ACTIVE_WORKSPACES[wsId].topics.forEach((t) => !seen.has(t.unitNumber) && seen.set(t.unitNumber, t.unitTitle));
  return [...seen.entries()].map(([n, title]) => ({ value: String(n), label: title }));
}
export function listLectures(wsId: WsId) {
  const set = new Set<string>();
  ACTIVE_WORKSPACES[wsId].topics.forEach((t) => topicLectures(t).forEach((l) => set.add(l)));
  return [...set].sort((a, b) => lectureSortKey(a) - lectureSortKey(b));
}

export function scopeLabel(wsId: WsId, scope: Scope) {
  const meta = ACTIVE_WORKSPACES[wsId];
  switch (scope.kind) {
    case 'recommended':
      return `${meta.courseCode} · Recommended`;
    case 'weak':
      return `${meta.courseCode} · Weakest concepts`;
    case 'exam':
      return `${meta.courseCode} · Whole exam`;
    case 'terms':
      return `${meta.courseCode} · Terms only`;
    case 'unit':
      return `${meta.courseCode} · ${listUnits(wsId).find((u) => u.value === scope.value)?.label ?? 'Unit'}`;
    case 'lecture':
      return `${meta.courseCode} · ${scope.value} lecture`;
    case 'topic':
      return `${meta.courseCode} · ${meta.topics.find((t) => t.id === scope.value)?.shortTitle ?? 'Topic'}`;
  }
}

/* ───────────── plan ───────────── */
/** Everything one topic can ask, in teaching order, minus what memory says is already secure (unless `all`). */
function topicBlocks(topicId: string, mem: LearnMem, opts: { termsOnly: boolean; all: boolean }): Ref[] {
  const b = getBank();
  const out: Ref[] = [];
  const keys = b.termsByTopic[topicId] ?? [];
  const fresh = keys.filter((k) => opts.all || !mem.items[k] || mem.items[k].seen === 0);
  // group: keep split siblings together, at most 4 per group
  const groups: string[][] = [];
  let cur: string[] = [];
  let curParent = '';
  fresh.forEach((k) => {
    const p = b.terms[k].parentKey;
    if (cur.length && (cur.length >= 4 || (p !== curParent && cur.length >= 3))) {
      groups.push(cur);
      cur = [];
    }
    cur.push(k);
    curParent = p;
  });
  if (cur.length) groups.push(cur);
  groups.forEach((g) => {
    out.push({ kind: 'learn', id: `${topicId}|${g.join(',')}`, seed: seed() });
    shuffleInPlace(g).forEach((k, i) => out.push({ kind: i % 2 ? 'mc-d2t' : 'mc-t2d', id: k, seed: seed() }));
  });
  if (opts.termsOnly) return out;
  const secure = (key: string) => !opts.all && mem.items[key]?.lastOk && (mem.items[key]?.box ?? 0) > 0;
  const t = b.topics[topicId];
  if (!secure(`concept:${topicId}`)) out.push({ kind: 'concept', id: topicId, seed: seed() });
  t.misconceptions.forEach((_, i) => !secure(`myth:${topicId}#${i}`) && out.push({ kind: 'myth', id: `${topicId}#${i}`, seed: seed() }));
  (b.examByTopic[topicId] ?? []).forEach((q) => !secure(`exam:${q}`) && out.push({ kind: 'exam', id: q, seed: seed() }));
  (b.assignmentsByTopic[topicId] ?? []).slice(0, 2).forEach((q) => !secure(`assign:${q}`) && out.push({ kind: 'assign', id: q, seed: seed() }));
  if (!secure(`apply:${topicId}`)) out.push({ kind: 'apply', id: topicId, seed: seed() });
  return out;
}

function shuffleInPlace<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Due reviews inside the topic set: terms come back as recall, other items as themselves. */
function dueReviews(topicIds: string[], mem: LearnMem, termsOnly: boolean): Ref[] {
  const b = getBank();
  const set = new Set(topicIds);
  const out: { ref: Ref; due: number }[] = [];
  Object.entries(mem.items).forEach(([key, it]) => {
    if (!isDue(it)) return;
    if (b.terms[key]) {
      if (!set.has(b.terms[key].topicId)) return;
      // not yet learned to criterion → relearn with recognition first
      const kind: Kind = it.recall ? recallKind(key) : 'mc-t2d';
      out.push({ ref: { kind, id: key, seed: seed(), review: true }, due: it.due ?? 0 });
      return;
    }
    if (termsOnly) return;
    const [kind, ...rest] = key.split(':');
    const id = rest.join(':');
    const ref: Ref = { kind: kind as Kind, id, seed: seed(), review: true };
    if (!['concept', 'myth', 'exam', 'apply', 'assign'].includes(kind)) return;
    if (!set.has(refTopic(ref))) return;
    out.push({ ref, due: it.due ?? 0 });
  });
  return out.sort((a, b2) => a.due - b2.due).map((x) => x.ref);
}

function topicPriority(wsId: WsId, ids: string[], mem: LearnMem) {
  const b = getBank();
  const started = (id: string) => (b.termsByTopic[id] ?? []).some((k) => (mem.items[k]?.seen ?? 0) > 0);
  // continue what you started, then high exam yield, then course order (keeps prerequisites first)
  return [...ids].sort((x, y) => {
    const tx = b.topics[x];
    const ty = b.topics[y];
    const s = Number(started(y)) - Number(started(x));
    if (s) return s;
    const yld = Number(ty.examYield === 'High') - Number(tx.examYield === 'High');
    if (yld) return yld;
    return tx.idx - ty.idx;
  });
}

export function weakRefs(wsId: WsId, mem: LearnMem, progress: WorkspaceProgressState): Ref[] {
  const b = getBank();
  const out: Ref[] = [];
  const topics = new Set(ACTIVE_WORKSPACES[wsId].topics.map((t) => t.id));
  Object.entries(mem.items)
    .filter(([, it]) => it.wrong > 0 && (it.lastOk === false || it.box <= 1))
    .sort((a, b2) => b2[1].wrong - a[1].wrong)
    .forEach(([key, it]) => {
      if (b.terms[key]) {
        if (!topics.has(b.terms[key].topicId)) return;
        out.push({ kind: it.recog ? recallKind(key) : 'mc-t2d', id: key, seed: seed(), review: true });
      } else {
        const [kind, ...rest] = key.split(':');
        const ref: Ref = { kind: kind as Kind, id: rest.join(':'), seed: seed(), review: true };
        if (topics.has(refTopic(ref))) out.push(ref);
      }
    });
  // topics the older lessons/practice exam flagged
  Object.values(progress.concepts)
    .filter((c) => c.misses > 0 && c.mastery !== 'independent_mastery' && topics.has(c.topicId))
    .forEach((c) => {
      if (!out.some((r) => r.kind === 'concept' && r.id === c.topicId)) out.push({ kind: 'concept', id: c.topicId, seed: seed(), review: true });
      if (!out.some((r) => r.kind === 'apply' && r.id === c.topicId)) out.push({ kind: 'apply', id: c.topicId, seed: seed(), review: true });
    });
  return out;
}

export function buildPlan(wsId: WsId, scope: Scope, mem: LearnMem, progress: WorkspaceProgressState): Ref[] {
  if (scope.kind === 'weak') return weakRefs(wsId, mem, progress);
  const ids = scopeTopics(wsId, scope);
  const termsOnly = scope.kind === 'terms';
  const narrow = scope.kind === 'topic' || scope.kind === 'lecture' || scope.kind === 'unit';
  const reviews = dueReviews(ids, mem, termsOnly);
  const fresh: Ref[] = [];
  topicPriority(wsId, ids, mem).forEach((id) => fresh.push(...topicBlocks(id, mem, { termsOnly, all: false })));
  // A narrow scope you've already covered still gives a full practice round instead of an empty session.
  if (narrow && !reviews.length && !fresh.length) ids.forEach((id) => fresh.push(...topicBlocks(id, mem, { termsOnly, all: true })));
  // Interleave: open with up to 6 reviews (cumulative warm-up), then one review after every 4 new items.
  const out: Ref[] = [];
  const r = [...reviews];
  out.push(...r.splice(0, 6));
  let n = 0;
  fresh.forEach((ref) => {
    out.push(ref);
    if (ref.kind !== 'learn' && ++n % 4 === 0 && r.length) out.push(r.shift()!);
  });
  out.push(...r);
  return out;
}

export function newSession(wsId: WsId, scope: Scope, minutes: number, mem: LearnMem, progress: WorkspaceProgressState): SessionState {
  return {
    v: 1,
    id: `s${Date.now()}`,
    wsId,
    scope,
    label: scopeLabel(wsId, scope),
    minutes,
    startedAt: Date.now(),
    step: 0,
    spentSec: 0,
    plan: buildPlan(wsId, scope, mem, progress),
    pending: [],
    current: null,
    history: [],
    terms: {},
    retries: {},
    done: false,
  };
}

/* ───────────── scheduler ───────────── */
const sameRef = (a: Ref, b: Ref) => a.kind === b.kind && a.id === b.id;

export function nextRef(s: SessionState): SessionState {
  const st: SessionState = { ...s, pending: [...s.pending], plan: [...s.plan] };
  const budget = st.minutes * 60;
  const ready = st.pending.findIndex((p) => p.notBefore <= st.step);
  let ref: Ref | null = null;
  if (ready >= 0) {
    ref = st.pending.splice(ready, 1)[0].ref;
  } else if (st.plan.length && st.spentSec < budget) {
    ref = st.plan.shift()!;
    // a group whose terms were all introduced already (e.g. resumed session) is skipped
    if (ref.kind === 'learn') {
      const keys = ref.id.split('|')[1].split(',');
      if (keys.every((k) => st.terms[k])) return nextRef({ ...st, current: null });
    }
  } else if (st.pending.length) {
    st.pending.sort((a, b) => a.notBefore - b.notBefore);
    ref = st.pending.shift()!.ref;
  }
  // an unanswered recognition item for a term already at criterion is dropped
  if (ref && (ref.kind === 'mc-t2d' || ref.kind === 'mc-d2t') && st.terms[ref.id]?.done) return nextRef({ ...st, current: null });
  return { ...st, current: ref, done: !ref };
}

export interface Outcome {
  ok: boolean;
  label: string;
  skipped?: boolean; // learn card "test me first"
}

/** Apply an answer; returns the new session and which memory updates to make. */
export function answer(
  s: SessionState,
  out: Outcome,
): { s: SessionState; reached: string[]; recorded: { key: string; ok: boolean; recog?: boolean }[] } {
  const ref = s.current!;
  const st: SessionState = {
    ...s,
    terms: { ...s.terms },
    pending: [...s.pending],
    retries: { ...s.retries },
    history: [...s.history],
    step: s.step + 1,
    spentSec: s.spentSec + EST_SEC[ref.kind],
    current: null,
  };
  const reached: string[] = [];
  const recorded: { key: string; ok: boolean; recog?: boolean }[] = [];
  const later = (r: Ref, gap: number) => {
    if (!st.pending.some((p) => sameRef(p.ref, r))) st.pending.push({ ref: { ...r, seed: seed() }, notBefore: st.step + gap });
  };

  const bump = (k: string) => {
    const n = (st.retries[k] ?? 0) + 1;
    st.retries[k] = n;
    return n < 3;
  };

  if (ref.kind === 'learn') {
    ref.id
      .split('|')[1]
      .split(',')
      .forEach((k) => (st.terms[k] ??= { mc: false, recallOk: 0, missed: false, done: false }));
    return { s: st, reached, recorded };
  }

  st.history.push({ ref, ok: out.ok, dim: refDim(ref), topicId: refTopic(ref), at: Date.now(), label: out.label });
  const key = memKey(ref);
  const isMc = ref.kind === 'mc-t2d' || ref.kind === 'mc-d2t';
  const isRecall = ref.kind === 'write' || ref.kind === 'flash';

  if (isMc || isRecall) {
    const t = (st.terms[ref.id] ??= { mc: false, recallOk: 0, missed: false, done: false });
    const ts: TermStage = { ...t };
    recorded.push({ key, ok: out.ok, recog: isMc });
    if (isMc) {
      if (out.ok) {
        ts.mc = true;
        later({ kind: recallKind(ref.id), id: ref.id, seed: 0 }, 3);
      } else {
        ts.missed = true;
        if (bump(key)) later({ kind: ref.kind === 'mc-t2d' ? 'mc-d2t' : 'mc-t2d', id: ref.id, seed: 0 }, 3);
      }
    } else if (out.ok) {
      ts.recallOk += 1;
      // criterion: one clean recall, or two recalls after any miss (successive relearning)
      if (ts.recallOk >= (ts.missed ? 2 : 1)) {
        ts.done = true;
        reached.push(ref.id);
      } else later({ kind: ref.kind, id: ref.id, seed: 0 }, 5);
    } else {
      ts.missed = true;
      ts.recallOk = 0;
      // recall failed: go back through recognition, then recall again
      // (at most 3 misses per term per session; after that it is left for the next session)
      if (!bump(key)) {
        /* still weak: shown in the summary, due again next session */
      } else if (!ts.mc || ref.review) later({ kind: 'mc-t2d', id: ref.id, seed: 0 }, 2);
      else later({ kind: ref.kind, id: ref.id, seed: 0 }, 3);
    }
    st.terms[ref.id] = ts;
    return { s: st, reached, recorded };
  }

  recorded.push({ key, ok: out.ok });
  if (out.ok) {
    reached.push(key);
  } else if (ref.kind === 'concept' || ref.kind === 'myth' || (ref.kind === 'exam' && getBank().exam[ref.id]?.format !== 'written')) {
    // corrective feedback now, one more try later in the session (reshuffled)
    const n = st.retries[key] ?? 0;
    if (n < 1) {
      st.retries[key] = n + 1;
      later(ref, 4);
    }
  }
  return { s: st, reached, recorded };
}

/* ───────────── summaries ───────────── */
export function sessionSummary(s: SessionState, mem: LearnMem) {
  const b = getBank();
  const byDim: Partial<Record<Dim, { ok: number; total: number }>> = {};
  const firstTry = new Map<string, boolean>();
  s.history.forEach((h) => {
    if (h.dim) {
      const d = (byDim[h.dim] ??= { ok: 0, total: 0 });
      d.total += 1;
      if (h.ok) d.ok += 1;
    }
    const k = memKey(h.ref);
    if (!firstTry.has(k)) firstTry.set(k, h.ok);
  });
  const missed = new Map<string, HistoryEntry>();
  s.history.forEach((h) => !h.ok && missed.set(memKey(h.ref), h));
  const termsDone = Object.entries(s.terms).filter(([, t]) => t.done);
  const clean = termsDone.filter(([, t]) => !t.missed).map(([k]) => b.terms[k]?.term ?? k);
  const corrected = termsDone.filter(([, t]) => t.missed).map(([k]) => b.terms[k]?.term ?? k);
  const unfinished = Object.entries(s.terms)
    .filter(([, t]) => !t.done)
    .map(([k]) => b.terms[k]?.term ?? k);
  const stillWeak = [...missed.entries()]
    .filter(([k]) => !(b.terms[k] && s.terms[k]?.done))
    .filter(([k]) => !s.history.some((h) => memKey(h.ref) === k && h.ok && h.at > (missed.get(k)?.at ?? 0)))
    .map(([, h]) => h);
  const topics = ACTIVE_WORKSPACES[s.wsId].topics;
  const notStudied = topics.filter((t) => (b.termsByTopic[t.id] ?? []).every((k) => levelOf(mem.items[k]) === 'new'));
  const tomorrow = Date.now() + 86400000;
  const dueTomorrow = Object.entries(mem.items).filter(
    ([k, it]) => it.seen > 0 && (it.due ?? 0) <= tomorrow && (b.terms[k] ? b.terms[k].wsId === s.wsId : true),
  ).length;
  return { byDim, clean, corrected, unfinished, stillWeak, notStudied, dueTomorrow, answered: s.history.length };
}

/** Per-topic status for the start screen. */
export function topicStatus(topicId: string, mem: LearnMem) {
  const b = getBank();
  const keys = b.termsByTopic[topicId] ?? [];
  const lv = keys.map((k) => levelOf(mem.items[k]));
  const count = (f: (l: string) => boolean) => lv.filter(f).length;
  const t = b.topics[topicId];
  const probeKeys = [`concept:${topicId}`, ...t.misconceptions.map((_, i) => `myth:${topicId}#${i}`), ...(b.examByTopic[topicId] ?? []).map((q) => `exam:${q}`)];
  const appKeys = [`apply:${topicId}`];
  const ok = (ks: string[]) => ks.filter((k) => mem.items[k]?.lastOk).length;
  const due = [...keys, ...probeKeys, ...appKeys].filter((k) => isDue(mem.items[k])).length;
  return {
    terms: keys.length,
    seen: count((l) => l !== 'new'),
    recalled: count((l) => l === 'recalled' || l === 'retained' || l === 'mastered'),
    retained: count((l) => l === 'retained' || l === 'mastered'),
    understanding: { ok: ok(probeKeys), total: probeKeys.length },
    application: { ok: ok(appKeys), total: appKeys.length },
    due,
  };
}

export function estimateCounts(wsId: WsId, scope: Scope, mem: LearnMem, progress: WorkspaceProgressState) {
  const plan = buildPlan(wsId, scope, mem, progress);
  const reviews = plan.filter((r) => r.review).length;
  const newTerms = plan.filter((r) => r.kind === 'learn').reduce((n, r) => n + r.id.split('|')[1].split(',').length, 0);
  // every new term costs MC + recall; probes cost their estimate
  const sec = plan.reduce((t, r) => t + EST_SEC[r.kind] + (r.kind === 'mc-t2d' || r.kind === 'mc-d2t' ? EST_SEC.write : 0), 0);
  return { reviews, newTerms, items: plan.length, minutesToFinish: Math.ceil(sec / 60) };
}
