ObjC.import("PDFKit");
ObjC.import("AppKit");
ObjC.import("Foundation");

const ROOT = "/Users/landon/.gemini/antigravity/scratch/study-forge";

// Exact 6-up PowerPoint slide boxes in PDF coordinates (origin bottom-left, 612x792 pt)
const SLOTS = {
  1: { x: 47,  y: 537, w: 238, h: 180 }, // top-left
  2: { x: 324, y: 537, w: 238, h: 180 }, // top-right
  3: { x: 47,  y: 307, w: 238, h: 180 }, // middle-left
  4: { x: 324, y: 307, w: 238, h: 180 }, // middle-right
  5: { x: 47,  y: 78,  w: 238, h: 180 }, // bottom-left
  6: { x: 324, y: 78,  w: 238, h: 180 }, // bottom-right
};

const TARGETS = [
  // GEOG 104 Lecture Exam 3 (Dr. H. Jol)
  ["geog104-lec3/nov12-p1-s11-spheres.jpg",     "public/sources/geog104-lec3/geog104-nov12.pdf", 1, 6],
  ["geog104-lec3/nov17-p5-s40-paleomag.jpg",    "public/sources/geog104-lec3/geog104-nov17.pdf", 5, 4],
  ["geog104-lec3/nov17-p6-s46-boundaries.jpg",  "public/sources/geog104-lec3/geog104-nov17.pdf", 6, 3],
  ["geog104-lec3/nov19-p4-s34-seismic.jpg",     "public/sources/geog104-lec3/geog104-nov19.pdf", 4, 4],
  ["geog104-lec3/nov19-p6-s48-liquefaction.jpg","public/sources/geog104-lec3/geog104-nov19.pdf", 6, 5],
  ["geog104-lec3/nov24-p3-s21-goosenecks.jpg",  "public/sources/geog104-lec3/geog104-nov24.pdf", 3, 1],
  ["geog104-lec3/dec03-p7-s51-alpine.jpg",      "public/sources/geog104-lec3/geog104-dec03.pdf", 7, 4],
  ["geog104-lec3/dec08-p8-s58-cirque.jpg",      "public/sources/geog104-lec3/geog104-dec08.pdf", 8, 6],
  ["geog104-lec3/dec08-p14-s91-till-drift.jpg", "public/sources/geog104-lec3/geog104-dec08.pdf", 14, 5],

  // GEOG 178 Exam 2 (Dr. H. Jol)
  ["geog178-exam2/mar24-p5-s29-greenrev.jpg",   "public/sources/geog178-exam2/g178-mar24.pdf", 5, 2],
  ["geog178-exam2/mar26-p5-s29-pesticides.jpg", "public/sources/geog178-exam2/g178-mar26.pdf", 5, 2],
  ["geog178-exam2/apr14-p4-s24-biomagnif.jpg",  "public/sources/geog178-exam2/g178-apr14.pdf", 4, 3],
  ["geog178-exam2/apr16-p3-s19-risk.jpg",       "public/sources/geog178-exam2/g178-apr16.pdf", 3, 2],
  ["geog178-exam2/apr28-p5-s32-oceancurr.jpg",  "public/sources/geog178-exam2/g178-apr28.pdf", 5, 1],
  ["geog178-exam2/apr30-p2-s11-krabi.jpg",      "public/sources/geog178-exam2/g178-apr30.pdf", 2, 2],
  ["geog178-exam2/apr30-p2-s12-chippewa.jpg",   "public/sources/geog178-exam2/g178-apr30.pdf", 2, 3],
  ["geog178-exam2/apr30-p2-s15-hormuz.jpg",     "public/sources/geog178-exam2/g178-apr30.pdf", 2, 6],
  ["geog178-exam2/may05-p3-s25-eroi.jpg",       "public/sources/geog178-exam2/g178-may05.pdf", 3, 3],
  ["geog178-exam2/may07-p9-s51-rebound.jpg",    "public/sources/geog178-exam2/g178-may07.pdf", 9, 1],
];

const fm = $.NSFileManager.defaultManager;
fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(`${ROOT}/public/slides/geog104-lec3`, true, $(), $());
fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(`${ROOT}/public/slides/geog178-exam2`, true, $(), $());

const SCALE = 2.8;
const docCache = {};
let okCount = 0;

for (const [outRel, pdfRel, pageNum, slotNum] of TARGETS) {
  const fullPdf = `${ROOT}/${pdfRel}`;
  if (!docCache[fullPdf]) {
    docCache[fullPdf] = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(fullPdf));
  }
  const doc = docCache[fullPdf];
  const page = doc.pageAtIndex(pageNum - 1);
  if (!page) {
    console.log(`SKIP missing page ${pdfRel} p${pageNum}`);
    continue;
  }
  const b = page.boundsForBox($.kPDFDisplayBoxMediaBox);
  const fullW = Math.round(b.size.width * SCALE);
  const fullH = Math.round(b.size.height * SCALE);
  const img = page.thumbnailOfSizeForBox($.NSMakeSize(fullW, fullH), $.kPDFDisplayBoxMediaBox);
  const tiff = img.TIFFRepresentation;
  const fullRep = $.NSBitmapImageRep.imageRepWithData(tiff);

  const s = SLOTS[slotNum];
  // Convert PDF bottom-left rect to CG top-left pixel rect
  const cropX = Math.round(s.x * SCALE);
  const cropY = Math.round((b.size.height - (s.y + s.h)) * SCALE);
  const cropW = Math.round(s.w * SCALE);
  const cropH = Math.round(s.h * SCALE);

  const croppedCG = $.CGImageCreateWithImageInRect(
    fullRep.CGImage,
    $.CGRectMake(cropX, cropY, cropW, cropH)
  );
  const cropRep = $.NSBitmapImageRep.alloc.initWithCGImage(croppedCG);
  const props = $.NSDictionary.dictionaryWithObjectForKey($(0.86), $.NSImageCompressionFactor);
  const jpg = cropRep.representationUsingTypeProperties($.NSBitmapImageFileTypeJPEG, props);
  jpg.writeToFileAtomically(`${ROOT}/public/slides/${outRel}`, true);
  okCount++;
}
console.log(`CROPPED_SLIDES_OK: ${okCount}/${TARGETS.length}`);
