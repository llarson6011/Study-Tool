/** Simulates learners through the guided path to check it always progresses and finishes. */
import { COURSE_PATHS } from '../src/learn/paths/index.ts';
import { apply, indexPath, newSession, pathProgress, stepKey } from '../src/learn/paths/engine.ts';
import type { GuidedStore } from '../src/learn/paths/engine.ts';

const ix = indexPath(Object.values(COURSE_PATHS).flat().find((p) => p.id === (process.env.PATH_ID ?? 'g104-tectonics-path'))!);
function run(name: string, answer: (key: string, seen: number) => boolean, skipTeach = false) {
  let store: GuidedStore = { v: 1, terms: {}, qs: {}, taught: {}, session: null, rounds: 0 };
  let s = newSession(ix, store);
  const seen = new Map<string, number>();
  let steps = 0, teaches = 0, reteach = 0, checkpoints = 0, sessions = 1;
  const order: string[] = [];
  while (steps < 3000) {
    if (!s.current || s.done) break;
    const k = stepKey(s.current);
    const n = (seen.get(k) ?? 0) + 1;
    seen.set(k, n);
    let ok = true;
    if (s.current.k === 'teach') { teaches++; if (s.current.again) reteach++; if (!s.current.again) order.push(s.current.c); }
    else if (s.current.k === 'checkpoint') { checkpoints++; }
    else ok = answer(k, n);
    const out = apply(ix, store, s, { ok, skipTeach: skipTeach && s.current.k === 'teach' && !s.current.again });
    store = out.store; s = out.s; steps++;
  }
  const p = pathProgress(ix, store);
  const inOrder = order.every((c, i) => i === 0 || ix.concept[c].idx >= ix.concept[order[i - 1]].idx);
  console.log(`${name}: steps=${steps} done=${s.done} teaches=${teaches} reteach=${reteach} rounds=${checkpoints} learned=${p.learnedTerms}/${p.terms} qs=${p.okQs}/${p.qs} taught=${p.taught}/${p.concepts} order=${inOrder}`);
  if (!s.done) throw new Error(name + ' did not finish');
  // a second session the next day should start with reviews
  return store;
}
run('perfect', () => true);
run('first-try-wrong', (_k, n) => n > 1);
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
run('70% right', () => rnd() < 0.7);
run('struggling 40%', () => rnd() < 0.4);
run('tests out, knows it', () => true, true);
run('tests out, wrong first', (_k, n) => n > 1, true);
const st = run('perfect again', () => true);
const later = Date.now() + 2 * 86400000;
const realNow = Date.now; (Date as any).now = () => later;
const s2 = newSession(ix, st);
console.log('next-day session first step:', s2.current && stepKey(s2.current), 'queue', s2.queue.length);
(Date as any).now = realNow;
