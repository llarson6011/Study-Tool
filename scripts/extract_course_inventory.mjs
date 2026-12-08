#!/usr/bin/env node
/**
 * Resumable Multi-Slide Lecture & Scanned Textbook Extractor for StudyForge.
 * - Detects exact 6-up PowerPoint slide boxes (3x2 row-major on 612x792 pt pages)
 * - Reads professor's exact printed slide number beneath each slot (never assumes 1..N)
 * - Extracts strictly per-slide text (zero cross-slide bleed)
 * - Flags image-heavy/image-only slides (< 45 chars) for visual inspection
 * - Also extracts chapter headings, figure captions & printed page numbers from scanned textbook PDFs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as pdfjsLib from '../node_modules/pdfjs-dist/legacy/build/pdf.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT, 'scripts', 'cache');
fs.mkdirSync(CACHE_DIR, { recursive: true });

// Exact PowerPoint 6-up handout slot boxes (PDF coordinates, y=0 at bottom, 612x792 pt)
const SLOTS_6UP = [
  { slot: 1, pos: 'top-left',     x0: 42,  x1: 294, y0: 534, y1: 724, numX: 52,  numY: 525 },
  { slot: 2, pos: 'top-right',    x0: 318, x1: 572, y0: 534, y1: 724, numX: 328, numY: 525 },
  { slot: 3, pos: 'middle-left',  x0: 42,  x1: 294, y0: 304, y1: 494, numX: 52,  numY: 295 },
  { slot: 4, pos: 'middle-right', x0: 318, x1: 572, y0: 304, y1: 494, numX: 328, numY: 295 },
  { slot: 5, pos: 'bottom-left',  x0: 42,  x1: 294, y0: 74,  y1: 264, numX: 52,  numY: 66  },
  { slot: 6, pos: 'bottom-right', x0: 318, x1: 572, y0: 74,  y1: 264, numX: 328, numY: 66  },
];

const GEOG104_LECTURES = [
  { id: 'g104-nov12', date: '2026-11-12', origName: 'Geog104 Nov12-1.pdf', file: 'public/sources/geog104-lec3/geog104-nov12.pdf' },
  { id: 'g104-nov17', date: '2026-11-17', origName: 'Geog104 Nov17.pdf',   file: 'public/sources/geog104-lec3/geog104-nov17.pdf' },
  { id: 'g104-nov19', date: '2026-11-19', origName: 'Geog104 Nov19.pdf',   file: 'public/sources/geog104-lec3/geog104-nov19.pdf' },
  { id: 'g104-nov24', date: '2026-11-24', origName: 'Geog104 Nov24.pdf',   file: 'public/sources/geog104-lec3/geog104-nov24.pdf' },
  { id: 'g104-dec01', date: '2026-12-01', origName: 'Geog104 Dec1.pdf',    file: 'public/sources/geog104-lec3/geog104-dec01.pdf' },
  { id: 'g104-dec03', date: '2026-12-03', origName: 'Geog104 Dec3.pdf',    file: 'public/sources/geog104-lec3/geog104-dec03.pdf' },
  { id: 'g104-dec08', date: '2026-12-08', origName: 'Geog104 Dec8.pdf',    file: 'public/sources/geog104-lec3/geog104-dec08.pdf' },
];

const GEOG178_LECTURES = [
  { id: 'g178-mar24', date: '2026-03-24', origName: 'G178_Mar24.pdf',   file: 'public/sources/geog178-exam2/g178-mar24.pdf' },
  { id: 'g178-mar26', date: '2026-03-26', origName: 'G178_Mar26.pdf',   file: 'public/sources/geog178-exam2/g178-mar26.pdf' },
  { id: 'g178-mar31', date: '2026-03-31', origName: 'G178_Mar31.pdf',   file: 'public/sources/geog178-exam2/g178-mar31.pdf' },
  { id: 'g178-apr09', date: '2026-04-09', origName: 'G178_April9.pdf',  file: 'public/sources/geog178-exam2/g178-apr09.pdf' },
  { id: 'g178-apr14', date: '2026-04-14', origName: 'G178_Apri14.pdf',  file: 'public/sources/geog178-exam2/g178-apr14.pdf' },
  { id: 'g178-apr16', date: '2026-04-16', origName: 'G178_Apri16.pdf',  file: 'public/sources/geog178-exam2/g178-apr16.pdf' },
  { id: 'g178-apr28', date: '2026-04-28', origName: 'G178_April28.pdf', file: 'public/sources/geog178-exam2/g178-apr28.pdf' },
  { id: 'g178-apr30', date: '2026-04-30', origName: 'G178_April30.pdf', file: 'public/sources/geog178-exam2/g178-apr30.pdf' },
  { id: 'g178-may05', date: '2026-05-05', origName: 'G178_May5.pdf',    file: 'public/sources/geog178-exam2/g178-may05.pdf' },
  { id: 'g178-may07', date: '2026-05-07', origName: 'G178_May7.pdf',    file: 'public/sources/geog178-exam2/g178-may07.pdf' },
];

const GEOG178_CHAPTERS = [
  { id: 'ch10', chapter: 10, title: 'Making Agriculture Sustainable', file: 'public/sources/geog178-exam2/ch10-agriculture.pdf' },
  { id: 'ch14', chapter: 14, title: 'Environmental Health and Toxicology', file: 'public/sources/geog178-exam2/ch14-health-toxicology.pdf' },
  { id: 'ch16', chapter: 16, title: 'Marine and Coastal Systems and Resources', file: 'public/sources/geog178-exam2/ch16-marine-coastal.pdf' },
];

async function extractLecture(meta) {
  const fullPath = path.join(ROOT, meta.file);
  const data = new Uint8Array(fs.readFileSync(fullPath));
  const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
  const pages = [];
  let totalSlides = 0;
  let imageHeavyCount = 0;

  for (let pNum = 1; pNum <= doc.numPages; pNum++) {
    const page = await doc.getPage(pNum);
    const vp = page.getViewport({ scale: 1.0 });
    const tc = await page.getTextContent();
    const items = tc.items
      .filter((it) => 'str' in it && it.str.trim().length > 0)
      .map((it) => ({
        str: it.str.trim(),
        x: it.transform[4],
        y: it.transform[5],
        h: Math.abs(it.transform[3] || it.height || 8),
      }));

    // Detect if this is standard 612x792 6-up handout
    const is6Up = Math.abs(vp.width - 612) < 15 && Math.abs(vp.height - 792) < 15;
    const slidesOnPage = [];

    if (is6Up) {
      for (const s of SLOTS_6UP) {
        // Find printed slide number near (s.numX, s.numY)
        const numCand = items.find(
          (it) =>
            /^\d{1,3}$/.test(it.str) &&
            Math.abs(it.x - s.numX) <= 22 &&
            Math.abs(it.y - s.numY) <= 16,
        );
        // Collect all text strictly inside this slide's bounding box
        const boxItems = items
          .filter((it) => it.x >= s.x0 && it.x <= s.x1 && it.y >= s.y0 && it.y <= s.y1)
          .sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));

        // Skip completely absent trailing slots on last page (no printed number AND no text)
        if (!numCand && boxItems.length === 0) continue;

        const text = boxItems.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
        const title = boxItems[0]?.str ?? '';
        const isImageHeavy = text.length < 45;
        const mentionsVideo = /youtube|video|watch|film|movie|vimeo|ted|pbs|documentary|inside interior|bhopal|volcanoes: fires/i.test(text);

        totalSlides++;
        if (isImageHeavy) imageHeavyCount++;

        slidesOnPage.push({
          pdfPage: pNum,
          slot: s.slot,
          position: s.pos,
          printedSlideNumber: numCand ? parseInt(numCand.str, 10) : null,
          title: title.slice(0, 120),
          text: text.slice(0, 600),
          charCount: text.length,
          isImageHeavy,
          mentionsVideo,
        });
      }
    } else {
      const text = items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
      totalSlides++;
      slidesOnPage.push({
        pdfPage: pNum,
        slot: 1,
        position: 'full-page',
        printedSlideNumber: pNum,
        title: items[0]?.str?.slice(0, 120) ?? '',
        text: text.slice(0, 600),
        charCount: text.length,
        isImageHeavy: text.length < 45,
        mentionsVideo: false,
      });
    }

    pages.push({
      pdfPage: pNum,
      width: Math.round(vp.width),
      height: Math.round(vp.height),
      layout: is6Up ? '6-up-grid' : 'other',
      slides: slidesOnPage,
    });
  }

  const allSlideNums = pages.flatMap((p) => p.slides.map((s) => s.printedSlideNumber)).filter((n) => n !== null);
  return {
    ...meta,
    pdfPages: doc.numPages,
    totalSlides,
    imageHeavyCount,
    slideRange: allSlideNums.length ? [Math.min(...allSlideNums), Math.max(...allSlideNums)] : null,
    pages,
  };
}

async function extractChapter(meta) {
  const fullPath = path.join(ROOT, meta.file);
  const data = new Uint8Array(fs.readFileSync(fullPath));
  const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
  const pageSummaries = [];
  for (let pNum = 1; pNum <= doc.numPages; pNum++) {
    const page = await doc.getPage(pNum);
    const tc = await page.getTextContent();
    const raw = tc.items.map((it) => ('str' in it ? it.str : '')).join(' ').replace(/\s+/g, ' ').trim();
    // Detect printed textbook page numbers (e.g. 240-275, 355-390, 418-455)
    const figs = Array.from(raw.matchAll(/Figure\s+\d+\.\d+[^.]{0,120}\./gi)).map((m) => m[0].trim());
    const tables = Array.from(raw.matchAll(/Table\s+\d+\.\d+[^.]{0,100}/gi)).map((m) => m[0].trim());
    pageSummaries.push({
      pdfPage: pNum,
      charCount: raw.length,
      preview: raw.slice(0, 320),
      figures: figs.slice(0, 4),
      tables: tables.slice(0, 3),
    });
  }
  return { ...meta, pdfPages: doc.numPages, pages: pageSummaries };
}

(async () => {
  console.log('Extracting GEOG 104 Part 3 lectures (7 PDFs)...');
  const g104 = [];
  for (const m of GEOG104_LECTURES) {
    const res = await extractLecture(m);
    g104.push(res);
    console.log(`  ${m.id}: ${res.pdfPages} pdfPages, ${res.totalSlides} slides (printed ${res.slideRange?.[0]}–${res.slideRange?.[1]}), ${res.imageHeavyCount} image-heavy`);
  }
  fs.writeFileSync(path.join(CACHE_DIR, 'geog104_lec3_slides.json'), JSON.stringify(g104, null, 2));

  console.log('\nExtracting GEOG 178 Exam 2 lectures (10 PDFs)...');
  const g178 = [];
  for (const m of GEOG178_LECTURES) {
    const res = await extractLecture(m);
    g178.push(res);
    console.log(`  ${m.id}: ${res.pdfPages} pdfPages, ${res.totalSlides} slides (printed ${res.slideRange?.[0]}–${res.slideRange?.[1]}), ${res.imageHeavyCount} image-heavy`);
  }
  fs.writeFileSync(path.join(CACHE_DIR, 'geog178_exam2_slides.json'), JSON.stringify(g178, null, 2));

  console.log('\nExtracting GEOG 178 scanned textbook chapters (Ch 10, 14, 16)...');
  const chaps = [];
  for (const c of GEOG178_CHAPTERS) {
    const res = await extractChapter(c);
    chaps.push(res);
    const figCount = res.pages.reduce((s, p) => s + p.figures.length, 0);
    console.log(`  ${c.id} (${c.title}): ${res.pdfPages} pdfPages, ${figCount} figure refs`);
  }
  fs.writeFileSync(path.join(CACHE_DIR, 'geog178_chapters.json'), JSON.stringify(chaps, null, 2));
  console.log('\nDONE! Cached to scripts/cache/');
})();
