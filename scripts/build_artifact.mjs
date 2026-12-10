// Build the hosted copy of StudyForge (a claude.ai artifact, private to its owner).
// Usage: node scripts/build_artifact.mjs [outDir] [compressedLabsDir]
//  - relative asset paths (the artifact is served from its own folder)
//  - marks the page as hosted, which turns on cloud sync (src/sync/cloudSync.ts)
//    and skips the service worker (not allowed in the artifact frame)
//  - optionally swaps in smaller copies of the graded lab PDFs (artifact files are capped at 32 MB)
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? '/tmp/studyforge-artifact';
const labs = process.argv[3];
execSync(`npx vite build --base ./ --outDir ${out} --emptyOutDir`, { stdio: 'inherit' });

const PREFIXES = ['slides', 'sources', 'photos', 'images', 'fonts', 'icons', 'pdf.worker.min.mjs'];
const re = new RegExp(`(["'\`(])/(${PREFIXES.map((p) => p.replace('.', '\\.')).join('|')})`, 'g');
const files = [join(out, 'index.html'), ...readdirSync(join(out, 'assets')).filter((f) => /\.(js|css)$/.test(f)).map((f) => join(out, 'assets', f))];
let n = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const res = src.replace(re, (_m, q, p) => (n++, `${q}./${p}`));
  writeFileSync(f, res);
}
// CSS lives in assets/, so its "./fonts" etc. must climb one level
for (const f of files.filter((f) => f.endsWith('.css'))) writeFileSync(f, readFileSync(f, 'utf8').replace(/url\(\.\/(fonts|images|photos|icons)\//g, 'url(../$1/'));

let html = readFileSync(join(out, 'index.html'), 'utf8');
html = html.replace(
  '<title>',
  '<meta name="studyforge-hosted" content="1" />\n    <meta name="claude:search" content="StudyForge is a personal study app for two geography courses. It runs adaptive study sessions with flashcards, multiple choice, typed recall and exam-style questions, with lecture slides and visual explanations. Progress is saved and shared between the owner\'s computers." />\n    <title>',
);
html = html.replace(/<link rel="manifest"[^>]*>\s*/g, '');
writeFileSync(join(out, 'index.html'), html);
for (const f of ['sw.js', 'manifest.webmanifest']) if (existsSync(join(out, f))) rmSync(join(out, f));

if (labs) for (const f of readdirSync(labs).filter((f) => f.endsWith('.pdf'))) copyFileSync(join(labs, f), join(out, 'sources', f));
console.log(`hosted build in ${out}: ${n} paths made relative`);
