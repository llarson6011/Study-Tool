/**
 * Long-term study memory for the adaptive session (successive relearning).
 * Separate localStorage key; never touches study-forge-geog104-v2 or study-forge-multicourse-v1.
 */
export const LEARN_KEY = 'study-forge-learn-v1';
export const SESSION_KEY = 'study-forge-session-v1';

export interface ItemMem {
  seen: number;
  right: number;
  wrong: number;
  lastAt?: number;
  lastOk?: boolean;
  /** Leitner box: 0 = not yet learned to criterion, 1.. = relearned that many times in a row */
  box: number;
  due?: number;
  /** Local days (YYYY-MM-DD) on which this was recalled to criterion: the successive-relearning count */
  days: string[];
  recog?: boolean; // terms: picked out from options
  recall?: boolean; // terms: produced from memory at least once
}

export interface SessionLog {
  id: string;
  wsId: string;
  label: string;
  startedAt: number;
  endedAt: number;
  answered: number;
  correct: number;
}

export interface LearnMem {
  items: Record<string, ItemMem>;
  sessions: SessionLog[];
}

/** Days until the next relearning session after reaching criterion, by box. */
const INTERVAL_DAYS = [0, 1, 2, 4, 7, 14];

export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const startOfDay = (t = Date.now()) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export function readMem(): LearnMem {
  try {
    const raw = localStorage.getItem(LEARN_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { items: p.items ?? {}, sessions: p.sessions ?? [] };
    }
  } catch {
    /* ignore */
  }
  return { items: {}, sessions: [] };
}

export function writeMem(m: LearnMem) {
  try {
    localStorage.setItem(LEARN_KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
}

export const blankMem = (): ItemMem => ({ seen: 0, right: 0, wrong: 0, box: 0, days: [] });

/** Record one answer. Box/due only change when the item reaches its in-session criterion (see `reachCriterion`). */
export function recordAnswer(m: LearnMem, key: string, ok: boolean, opts: { recog?: boolean } = {}) {
  const it = m.items[key] ?? blankMem();
  it.seen += 1;
  if (ok) it.right += 1;
  else it.wrong += 1;
  it.lastAt = Date.now();
  it.lastOk = ok;
  if (opts.recog && ok) it.recog = true;
  if (!ok && it.box > 0) {
    // forgotten: due again now, relearn from the bottom
    it.box = 0;
    it.due = Date.now();
  }
  if (it.box === 0 && it.due === undefined) it.due = Date.now();
  m.items[key] = it;
}

/**
 * Item recalled correctly to criterion in this session.
 * A clean session moves it up a box; a session with a miss puts it in box 1 (back tomorrow).
 * The next due date never lands after the day before the exam.
 */
export function reachCriterion(m: LearnMem, key: string, missedThisSession: boolean, examDate?: string) {
  const it = m.items[key] ?? blankMem();
  const today = dayKey();
  if (!it.days.includes(today)) it.days = [...it.days, today].slice(-8);
  it.recall = true;
  it.box = missedThisSession ? 1 : Math.min(it.box + 1, INTERVAL_DAYS.length - 1);
  let due = startOfDay() + INTERVAL_DAYS[it.box] * 86400000;
  if (examDate) {
    const examDay = new Date(`${examDate}T00:00:00`).getTime();
    const dayBefore = examDay - 86400000;
    if (dayBefore > startOfDay() && due > dayBefore) due = dayBefore;
  }
  it.due = due;
  m.items[key] = it;
}

export type Level = 'new' | 'learning' | 'recalled' | 'retained' | 'mastered';
export const LEVEL_LABEL: Record<Level, string> = {
  new: 'Not studied',
  learning: 'Learning',
  recalled: 'Recalled once',
  retained: 'Recalled on 2 days',
  mastered: 'Recalled on 3+ days',
};

/** Retention level: one correct answer is never "mastered"; it takes recall on separate days. */
export function levelOf(it?: ItemMem): Level {
  if (!it || it.seen === 0) return 'new';
  if (!it.recall || it.box === 0) return 'learning';
  const d = it.days.length;
  if (d >= 3 && it.lastOk) return 'mastered';
  if (d >= 2 && it.lastOk) return 'retained';
  return 'recalled';
}

export const isDue = (it?: ItemMem, now = Date.now()) => !!it && it.seen > 0 && (it.due ?? 0) <= now;

export function readSession<T>(): T | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function writeSession<T>(s: T | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}
