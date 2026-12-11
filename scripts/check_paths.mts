/**
 * Checks every guided learning path:
 *  - no concept uses a term (in its text, definitions, questions or picture notes) before the concept that teaches it
 *  - every `uses` entry was taught earlier
 *  - every image exists, ids are unique, MC answers are in range
 *  - every question picture is a "-q" copy (answer-revealing labels covered), so a picture never gives the answer away
 * Run: node --experimental-strip-types scripts/check_paths.mts
 */
import fs from 'node:fs';
import path from 'node:path';
import { GEOG104_TECTONICS_PATH } from '../src/learn/paths/geog104Tectonics.ts';
import { GEOG104_GLACIERS_PATH } from '../src/learn/paths/geog104Glaciers.ts';
import { GEOG178_EXAM2_PATH } from '../src/learn/paths/geog178Exam2.ts';
import { questionSrc } from '../src/learn/paths/hiddenVariants.ts';

const paths = [GEOG104_TECTONICS_PATH, GEOG104_GLACIERS_PATH, GEOG178_EXAM2_PATH];
let errors = 0;
const fail = (m: string) => {
  errors++;
  console.error('  ✗ ' + m);
};
for (const lp of paths) {
  const taughtAt = new Map<string, number>();
  const names: { id: string; idx: number; re: RegExp; label: string }[] = [];
  lp.concepts.forEach((c, i) =>
    c.terms.forEach((t) => {
      if (taughtAt.has(t.id)) fail(`duplicate term id ${t.id}`);
      taughtAt.set(t.id, i);
      const forms = [t.term, ...(t.also ?? []).filter((a) => a.split(' ').length > 1)];
      forms.forEach((f) => {
        const esc = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ -]/g, '[ -]');
        names.push({ id: t.id, idx: i, re: new RegExp(`\\b${esc}s?\\b`, 'i'), label: f });
      });
    }),
  );
  const qids = new Set<string>();
  lp.concepts.forEach((c, i) => {
    c.uses.forEach((u) => {
      const at = taughtAt.get(u);
      if (at === undefined) fail(`${c.id}: uses unknown term ${u}`);
      else if (at >= i) fail(`${c.id}: uses ${u} which is taught later (concept ${at})`);
    });
    const texts: [string, string][] = [
      ...c.teach.map((t, k) => [`teach ${k}`, t] as [string, string]),
      ['simpler', c.simpler],
      ['title', c.title],
      ...c.terms.map((t) => [`def ${t.id}`, t.def] as [string, string]),
      ...(c.visual?.look ? [['visual look', c.visual.look] as [string, string]] : []),
    ];
    c.questions.forEach((q) => {
      if (qids.has(q.id)) fail(`duplicate question id ${q.id}`);
      qids.add(q.id);
      texts.push([`${q.id} prompt`, q.prompt]);
      if (q.kind === 'mc') {
        if (q.answer < 0 || q.answer >= q.options.length) fail(`${q.id}: answer out of range`);
        q.options.forEach((o, k) => texts.push([`${q.id} option ${k}`, o]));
      }
      if (q.kind !== 'explain') texts.push([`${q.id} why`, q.why]);
      else texts.push([`${q.id} model`, q.model]);
      if (q.visual?.look) texts.push([`${q.id} visual look`, q.visual.look]);
    });
    for (const [where, text] of texts) {
      for (const n of names) {
        if (n.idx > i && n.re.test(text)) fail(`${c.id} › ${where}: uses “${n.label}” before it is taught (concept ${lp.concepts[n.idx].id})`);
      }
    }
    c.questions.forEach((q) => {
      if (!q.visual || q.visual.src.startsWith('svg:')) return;
      const shown = questionSrc(q.visual.src);
      if (!shown.includes('-q.')) fail(`${q.id}: question picture ${q.visual.src} has no "-q" copy with the answer labels covered`);
      else if (!fs.existsSync(path.join('public', shown))) fail(`${q.id}: missing ${shown}`);
    });
    const vis = [c.visual, c.simplerVisual, ...c.questions.map((q) => q.visual)].filter(Boolean);
    vis.forEach((v) => {
      if (v!.src.startsWith('svg:')) return;
      const f = path.join('public', v!.src);
      if (!fs.existsSync(f)) fail(`${c.id}: missing image ${v!.src}`);
    });
  });
  const nTerms = taughtAt.size;
  const nQ = qids.size;
  console.log(`  ${lp.id}: ${lp.concepts.length} concepts, ${nTerms} terms, ${nQ} questions`);
}
if (errors) {
  console.error(`\n${errors} problem(s)`);
  process.exit(1);
}
console.log('  ✓ teaching order, ids, answers and images OK');
