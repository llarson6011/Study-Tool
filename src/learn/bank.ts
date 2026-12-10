/**
 * Study bank: turns the processed course data (read-only, owned by src/data) into study probes.
 * Nothing here invents course facts. Every probe text comes verbatim from an existing field:
 *  - terms        ← topic.symbolsAndTerms (compound entries like "A = …; B = …" are split into their parts)
 *  - concept      ← topic.guidedCheck
 *  - myth         ← topic.misconceptions (the "myth" statement is false by construction)
 *  - apply        ← topic.independentPractice
 *  - exam         ← meta.examQuestions
 *  - assignment   ← GEOG 178 verified student-assignment questions
 */
import { ACTIVE_WORKSPACES } from '../data/courseRegistry';
import { GEOG178_STUDENT_QUESTIONS } from '../data/geog178StudentQuestions';
import type { CourseExamQuestion, CourseSourceRef, CourseTopic, StudentQuestionRecord } from '../types/courses';

export type WsId = 'geog104-lec3' | 'geog178-exam2';

export interface TermCard {
  key: string;
  wsId: WsId;
  topicId: string;
  unit: number;
  term: string; // display
  meaning: string;
  parent: string; // original symbolsAndTerms.term
  parentKey: string;
  writable: boolean; // can be typed from memory as a short answer
  accepts: string[]; // normalized accepted answers
  mask: string[]; // phrases to hide when showing the meaning as a prompt
  citation?: CourseSourceRef;
}

export type Dim = 'recognition' | 'recall' | 'understanding' | 'visual' | 'application';

/* ---------------- text helpers ---------------- */
export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9%]+/g, ' ')
    .trim();

const slug = (s: string) => norm(s).replace(/ /g, '-').slice(0, 48);

/** Split "A = def; B = def" style meanings into separate terms. Returns null when the entry is one idea. */
export function splitCompound(meaning: string): { term: string; meaning: string }[] | null {
  let text = meaning;
  // "The 2 glacial erosion processes (Dec 8 Slide 25): Abrasion = …; Plucking = …"
  const lead = text.match(/^[^=]{0,80}?:\s+(?=[A-Z(][^=;]{0,44}=)/);
  if (lead) text = text.slice(lead[0].length);
  const segs: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '(') depth++;
    if (c === ')') depth = Math.max(0, depth - 1);
    const sentenceBreak = c === '.' && text[i + 1] === ' ' && /^ [A-Z(][^.;=]{0,44}=/.test(text.slice(i + 1));
    if (depth === 0 && (c === ';' || sentenceBreak)) {
      segs.push(cur.trim());
      cur = '';
      continue;
    }
    cur += c;
  }
  if (cur.trim()) segs.push(cur.trim());
  const parts = segs.map((s) => s.match(/^([A-Z(][^=;]{0,44}?)\s*=\s*([\s\S]+)$/));
  if (segs.length < 2 || parts.some((m) => !m)) return null;
  return (parts as RegExpMatchArray[]).map((m) => ({
    term: m[1].trim().replace(/^\((\w)\)/, '$1'),
    meaning: m[2].trim().replace(/[.!]$/, ''),
  }));
}

const FILLER = new Set(['the', 'a', 'an', 'boundary', 'boundaries', 'plate', 'zone', 'process', 'effect', 'of']);

function buildAccepts(term: string, meaning: string): { writable: boolean; accepts: string[]; mask: string[] } {
  const paren = term.match(/\(([^)]+)\)/);
  const main = term.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const accepts = new Set<string>([norm(main), norm(term)]);
  const mask = new Set<string>([main]);
  const isAcronym = /^[A-Z]{2,6}s?$/.test(main);
  if (paren) {
    const alt = paren[1].trim();
    const words = alt.split(/\s+/).length;
    if (/[A-Za-z]/.test(alt) && (/^[A-Z]{2,6}s?$/.test(alt) || words === 1 || isAcronym)) {
      accepts.add(norm(alt));
      mask.add(alt);
    }
  }
  // Acronym spelled out at the start of the meaning: "Integrated Pest Management: …"
  const spelled = meaning.match(/^([A-Z][A-Za-z-]+(?:\s+[A-Za-z-]+){1,5})\s*[:=]\s/);
  if (isAcronym && spelled) {
    accepts.add(norm(spelled[1]));
    mask.add(spelled[1]);
  }
  if (isAcronym && /^[A-Z][\w-]+(?:[\s-][A-Z][\w-]+){1,4}$/.test(meaning.trim())) {
    // "CSA = Community-Supported Agriculture"
    accepts.add(norm(meaning));
  }
  const listy = /\d|^(two|three|four|five|six)\b/i.test(main);
  const symbols = /[\/&→+]|\bvs\b/i.test(main);
  const writable = !listy && !symbols && main.length >= 3 && main.length <= 30;
  return { writable, accepts: [...accepts].filter(Boolean), mask: [...mask].filter((m) => m.length >= 2) };
}

/** Hide the answer inside a definition shown as a prompt. */
export function maskMeaning(meaning: string, mask: string[]): string {
  let out = meaning;
  for (const phrase of mask) {
    const parts = phrase.split(/[\s/–-]+/);
    // single-word names are hidden with their endings; in multi-word names only distinctive long words are
    const words = parts.length === 1 ? [] : parts.filter((w) => w.replace(/[^A-Za-z]/g, '').length >= 7);
    for (const w of [phrase, ...words]) {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`\\b${esc}\\w*`, 'gi'), '_____');
    }
  }
  return out.replace(/(_____[\s-]*){2,}/g, '_____ ');
}

const lev = (a: string, b: string) => {
  const m = a.length;
  const n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
};

/** Grade a typed term. Returns 'exact' | 'close' (small typo, counted correct) | 'wrong'. */
export function gradeTyped(card: TermCard, raw: string): 'exact' | 'close' | 'wrong' {
  const a = norm(raw);
  if (!a) return 'wrong';
  const strip = (s: string) =>
    s
      .split(' ')
      .filter((w) => !FILLER.has(w))
      .map((w) => w.replace(/s$/, ''))
      .join(' ');
  for (const acc of card.accepts) {
    if (a === acc || strip(a) === strip(acc)) return 'exact';
  }
  for (const acc of card.accepts) {
    const x = strip(a);
    const y = strip(acc);
    const tol = y.length >= 10 ? 2 : y.length >= 5 ? 1 : 0;
    if (tol && lev(x, y) <= tol) return 'close';
    // a meaningful part of a multi-word name ("oil sands" for "Alberta oil sands")
    if (y.includes(' ') && x.length >= y.length * 0.5 && (` ${y} `.includes(` ${x} `) || y.endsWith(x))) return 'close';
  }
  return 'wrong';
}

/* ---------------- bank ---------------- */
export interface Bank {
  terms: Record<string, TermCard>;
  termsByTopic: Record<string, string[]>;
  topics: Record<string, CourseTopic & { idx: number }>;
  exam: Record<string, CourseExamQuestion>;
  examByTopic: Record<string, string[]>;
  assignments: Record<string, StudentQuestionRecord>;
  assignmentsByTopic: Record<string, string[]>;
}

let cached: Bank | null = null;

export function getBank(): Bank {
  if (cached) return cached;
  const bank: Bank = { terms: {}, termsByTopic: {}, topics: {}, exam: {}, examByTopic: {}, assignments: {}, assignmentsByTopic: {} };
  (Object.keys(ACTIVE_WORKSPACES) as WsId[]).forEach((wsId) => {
    const meta = ACTIVE_WORKSPACES[wsId];
    meta.topics.forEach((t, idx) => {
      bank.topics[t.id] = { ...t, idx };
      bank.termsByTopic[t.id] = [];
      t.symbolsAndTerms.forEach((entry) => {
        const parentKey = `${t.id}::${slug(entry.term)}`;
        const parts = splitCompound(entry.meaning) ?? [{ term: entry.term, meaning: entry.meaning }];
        parts.forEach((p) => {
          const key = parts.length > 1 ? `${parentKey}::${slug(p.term)}` : parentKey;
          const acc = buildAccepts(p.term, p.meaning);
          bank.terms[key] = {
            key,
            wsId,
            topicId: t.id,
            unit: t.unitNumber,
            term: p.term,
            meaning: p.meaning,
            parent: entry.term,
            parentKey,
            citation: t.citations[0],
            ...acc,
          };
          bank.termsByTopic[t.id].push(key);
        });
      });
      bank.examByTopic[t.id] = [];
      bank.assignmentsByTopic[t.id] = [];
    });
    meta.examQuestions.forEach((q) => {
      bank.exam[q.id] = q;
      (bank.examByTopic[q.topicId] ??= []).push(q.id);
    });
  });
  GEOG178_STUDENT_QUESTIONS.filter((q) => q.status === 'verified').forEach((q) => {
    bank.assignments[q.id] = q;
    (bank.assignmentsByTopic[q.topicId] ??= []).push(q.id);
  });
  cached = bank;
  return bank;
}

/* ---------------- deterministic shuffling ---------------- */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
export function shuffle<T>(arr: T[], seed: number): T[] {
  const r = rng(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Distractor terms: siblings from the same entry first (the easily confused ones), then same topic, unit, course. */
export function distractors(card: TermCard, seed: number, n = 3): TermCard[] {
  const bank = getBank();
  const all = Object.values(bank.terms).filter((t) => t.wsId === card.wsId && t.key !== card.key);
  const tiers = [
    all.filter((t) => t.parentKey === card.parentKey),
    all.filter((t) => t.topicId === card.topicId && t.parentKey !== card.parentKey),
    all.filter((t) => t.unit === card.unit && t.topicId !== card.topicId),
    all.filter((t) => t.unit !== card.unit),
  ];
  const out: TermCard[] = [];
  const seenMeaning = new Set([norm(card.meaning)]);
  const seenTerm = new Set([norm(card.term)]);
  tiers.forEach((tier, i) => {
    for (const t of shuffle(tier, seed + i * 7919)) {
      if (out.length >= n) break;
      if (seenMeaning.has(norm(t.meaning)) || seenTerm.has(norm(t.term))) continue;
      seenMeaning.add(norm(t.meaning));
      seenTerm.add(norm(t.term));
      out.push(t);
    }
  });
  return out;
}

/** Lectures named in a topic's slides and citations, e.g. "Dec 8". */
export function topicLectures(t: CourseTopic): string[] {
  const out = new Set<string>();
  const re = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})\b/g;
  const scan = (s: string) => {
    let m: RegExpExecArray | null;
    re.lastIndex = 0;
    while ((m = re.exec(s))) out.add(`${m[1]} ${m[2]}`);
  };
  t.originalSlides.forEach((s) => scan(s.lectureDate));
  t.citations.forEach((c) => {
    const head = c.printedLabel.split('·')[0];
    if (!/^Ch\./.test(head.trim())) scan(head);
  });
  return [...out];
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const lectureSortKey = (l: string) => {
  const [m, d] = l.split(' ');
  return MONTHS.indexOf(m) * 100 + Number(d);
};
