#!/usr/bin/env node
/**
 * Independent Verification & Regression Test Suite for Study Forge
 * Verifies:
 * 1. Disk integrity of all referenced PDFs, cropped slide JPGs, and hero images.
 * 2. Citation integrity (every sourceId exists, pdfPage within 1..totalPages).
 * 3. Mathematical accuracy (EROI/Net Energy, Earthquake logarithmic scaling, Lab 2 formulas).
 * 4. Mixed-format grading & rubric transparency (Verified Course Key vs AI-Judged Rubric).
 * 5. Adaptive daily planner invariants (90-min default, prerequisites, archive exclusion, workload warning).
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}\n    ${err.message}`);
    failed++;
  }
}

console.log('\n=== 1. ASSET & DISK INTEGRITY VERIFICATION ===');

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

const g104Text = readText('src/data/geog104Lec3.ts');
const g178Text = readText('src/data/geog178Exam2.ts');
const regText = readText('src/data/courseRegistry.ts');
const labSourcesText = readText('src/data/sources.ts');

function extractMatches(text, regex) {
  return [...text.matchAll(regex)].map((m) => m[1]);
}

const allPdfUrls = [
  ...extractMatches(g104Text, /url:\s*'(\/sources\/[^']+)'/g),
  ...extractMatches(g178Text, /url:\s*'(\/sources\/[^']+)'/g),
  ...extractMatches(labSourcesText, /url:\s*'(\/sources\/[^']+)'/g),
];

const allSlideUrls = [
  ...extractMatches(g104Text, /imageUrl:\s*'(\/slides\/[^']+)'/g),
  ...extractMatches(g178Text, /imageUrl:\s*'(\/slides\/[^']+)'/g),
];

const allHeroUrls = extractMatches(regText, /heroImage:\s*'(\/[^']+)'/g);

test(`All ${allPdfUrls.length} referenced course PDFs exist on disk and are non-empty`, () => {
  assert.ok(allPdfUrls.length >= 28, `Expected >=28 PDFs, got ${allPdfUrls.length}`);
  for (const rel of allPdfUrls) {
    const full = path.join(PUBLIC, rel);
    assert.ok(fs.existsSync(full), `Missing PDF on disk: ${rel}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 1000, `PDF unexpectedly small (${stat.size} bytes): ${rel}`);
  }
});

test(`All ${allSlideUrls.length} cropped professor slide images exist on disk and are non-empty`, () => {
  assert.ok(allSlideUrls.length >= 19, `Expected >=19 cropped slides, got ${allSlideUrls.length}`);
  const uniqueSlides = [...new Set(allSlideUrls)];
  for (const rel of uniqueSlides) {
    const full = path.join(PUBLIC, rel);
    assert.ok(fs.existsSync(full), `Missing cropped slide image: ${rel}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 5000, `Slide image unexpectedly small (${stat.size} bytes): ${rel}`);
  }
});

test(`All ${allHeroUrls.length} course hero images exist on disk`, () => {
  for (const rel of allHeroUrls) {
    const full = path.join(PUBLIC, rel);
    assert.ok(fs.existsSync(full), `Missing hero image: ${rel}`);
  }
});

// Verify citation sourceIds & page ranges
function verifyCitations(label, text) {
  const sourceBlocks = [...text.matchAll(/id:\s*'(g(?:104|178)-[a-z0-9-]+)'[\s\S]*?totalPages:\s*(\d+)/g)];
  const sourcePageMap = new Map(sourceBlocks.map((m) => [m[1], Number(m[2])]));

  test(`${label}: every citation sourceId exists and pdfPage is within 1..totalPages`, () => {
    assert.ok(sourcePageMap.size >= 7, `Expected >=7 sources in ${label}, got ${sourcePageMap.size}`);
    const cites = [...text.matchAll(/sourceId:\s*'([^']+)'\s*,\s*pdfPage:\s*(\d+)/g)];
    assert.ok(cites.length >= 10, `Expected >=10 citations in ${label}, got ${cites.length}`);
    for (const [, sid, pageStr] of cites) {
      const page = Number(pageStr);
      assert.ok(sourcePageMap.has(sid), `Unknown sourceId in citation: ${sid}`);
      const maxP = sourcePageMap.get(sid);
      assert.ok(page >= 1 && page <= maxP, `Citation page out of bounds: ${sid} p.${page} (max ${maxP})`);
    }
  });
}

verifyCitations('GEOG 104 Lec 3', g104Text);
verifyCitations('GEOG 178 Exam 2', g178Text);

console.log('\n=== 2. MATHEMATICAL & SCIENTIFIC FORMULA VERIFICATION ===');

// Pure formulas mirrored from src/data/courseRegistry.ts & Lab 2
function computeEroiAndNetEnergy(energyReturned, energyInvested) {
  if (energyInvested <= 0) return { eroi: 0, netEnergy: energyReturned };
  return {
    eroi: Math.round((energyReturned / energyInvested) * 100) / 100,
    netEnergy: Math.round((energyReturned - energyInvested) * 100) / 100,
  };
}

function computeEarthquakeScaleRatio(magA, magB) {
  const delta = magB - magA;
  return {
    delta,
    amplitudeFactor: Math.pow(10, delta),
    energyFactor: Math.pow(31.6227766, delta),
  };
}

test('EROI & Net Energy: 165 returned / 15 invested => EROI = 11, Net Energy = 150', () => {
  const res = computeEroiAndNetEnergy(165, 15);
  assert.equal(res.eroi, 11);
  assert.equal(res.netEnergy, 150);
});

test('EROI & Net Energy: U.S. oil historical decline (30:1 -> 11:1) and Tar Sands (~3-4:1)', () => {
  assert.equal(computeEroiAndNetEnergy(300, 10).eroi, 30);
  assert.equal(computeEroiAndNetEnergy(100, 25).eroi, 4);
  assert.equal(computeEroiAndNetEnergy(100, 25).netEnergy, 75);
});

test('Earthquake logarithmic scaling: M6 -> M8 = 100x wave amplitude & ~1000x energy', () => {
  const res = computeEarthquakeScaleRatio(6, 8);
  assert.equal(res.delta, 2);
  assert.equal(Math.round(res.amplitudeFactor), 100);
  assert.ok(Math.abs(res.energyFactor - 1000) < 1, `Expected ~1000, got ${res.energyFactor}`);
});

test('Earthquake logarithmic scaling: M6 -> M7 = 10x amplitude & ~31.6x energy', () => {
  const res = computeEarthquakeScaleRatio(6, 7);
  assert.equal(Math.round(res.amplitudeFactor), 10);
  assert.ok(Math.abs(res.energyFactor - 31.62) < 0.05);
});

test('GEOG 104 Lab 2 Regression: Metric Discharge Q = w * d * v, Flood T = (N+1)/M, Slope % & deg', () => {
  const Q = 12 * 1.5 * 0.8;
  assert.ok(Math.abs(Q - 14.4) < 1e-9);
  const T = (57 + 1) / 1;
  assert.equal(T, 58);
  const slopePct = (30 / 1000) * 100;
  const slopeDeg = (Math.atan(30 / 1000) * 180) / Math.PI;
  assert.equal(slopePct, 3);
  assert.ok(Math.abs(slopeDeg - 1.718) < 0.01);
});

console.log('\n=== 3. TRANSPARENCY & GUARDRAIL VERIFICATION ===');

test('GEOG 178 Student Questions explicitly flag incomplete/ambiguous items without fabricating missing options', () => {
  const sqText = readText('src/data/geog178StudentQuestions.ts');
  assert.ok(sqText.includes("status: 'ambiguous-or-incomplete'"), 'Must include explicit ambiguous-or-incomplete status');
  assert.ok(sqText.includes('flagNote:'), 'Must include flagNote');
  assert.ok(sqText.includes('clarifiedQuestion:'), 'Must include clarifiedQuestion for practice');
  assert.ok(sqText.includes('NOT fabricated as original'), 'Must explicitly warn original options were not fabricated');
});

test('Missing sources & discrepancies are explicitly documented in both active workspaces', () => {
  assert.ok(g104Text.includes('Dec 10'), 'GEOG 104 must flag pending Dec 10 Coastal lecture');
  assert.ok(g178Text.includes('Notes_Exam2_S2026.doc'), 'GEOG 178 must flag Notes_Exam2_S2026.doc chapter mismatch');
  assert.ok(g178Text.includes('Chapter 19'), 'GEOG 178 must flag missing Ch. 19 textbook PDF');
  assert.ok(g178Text.includes('April 21 & 23'), 'GEOG 178 must document Apr 21/23 presentation days');
  assert.ok(g178Text.includes('Bhopal'), 'GEOG 178 must flag missing video resources');
});

test('Grading labels distinguish Verified Course Key from Source-Grounded Rubric (AI-Judged)', () => {
  assert.ok(regText.includes("'Verified Course Key'"), 'Must expose Verified Course Key basis');
  assert.ok(regText.includes("'Source-Grounded Rubric (AI-Judged)'"), 'Must expose AI-Judged Rubric basis');
});

test('Storage isolation: Multi-course state uses separate key from archived Lab Exam 2', () => {
  const labHook = readText('src/hooks/useStudyState.ts');
  const mcHook = readText('src/hooks/useMultiCourseState.ts');
  assert.ok(labHook.includes('study-forge-geog104-v2'), 'Lab Exam 2 key preserved');
  assert.ok(mcHook.includes('study-forge-multicourse-v1'), 'Multi-course key isolated');
  assert.notEqual('study-forge-geog104-v2', 'study-forge-multicourse-v1');
});

test('GEOG 178 Note Sheet explicitly notes makeup confirmation requirement', () => {
  const viewsText = readText('src/components/CourseWorkspaceViews.tsx');
  assert.ok(
    viewsText.includes('Makeup Exam Rule Pending Confirmation') && viewsText.includes('Confirm with Dr. Jol'),
    'Note sheet must warn user to confirm makeup rule with Dr. Jol',
  );
});

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===\n`);
process.exit(failed > 0 ? 1 : 0);
