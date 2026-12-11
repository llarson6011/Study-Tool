/**
 * Pictures used in questions must not give the answer away. Each slide below also exists as a
 * "-q" copy (same file name + "-q") with the title and any answer-revealing labels covered.
 * Questions show the "-q" copy; the full, labelled slide appears after you answer.
 * Generated from the path question list; scripts/check_paths.mts enforces it.
 */
export const HAS_HIDDEN_VARIANT = new Set<string>([
  '/slides/geog104-lec3/path/dec03-p12-s79-mass-balance.jpg',
  '/slides/geog104-lec3/path/dec03-p14-s92-grinnell-2005.jpg',
  '/slides/geog104-lec3/path/dec03-p5-s38-snow-to-ice.jpg',
  '/slides/geog104-lec3/path/dec03-p7-s51-alpine-alaska.jpg',
  '/slides/geog104-lec3/path/dec08-p14-s95-wi-deposits.jpg',
  '/slides/geog104-lec3/path/dec08-p15-s97-medial.jpg',
  '/slides/geog104-lec3/path/dec08-p3-s27-roche-diagram.jpg',
  '/slides/geog104-lec3/path/dec08-p4-s31-crevasses.jpg',
  '/slides/geog104-lec3/path/dec08-p6-s42-little-cottonwood.jpg',
  '/slides/geog104-lec3/path/dec08-p6-s44-striae.jpg',
  '/slides/geog104-lec3/path/dec08-p6-s46-flour-lake.jpg',
  '/slides/geog104-lec3/path/dec08-p7-s49-arete.jpg',
  '/slides/geog104-lec3/path/dec08-p7-s50-horn.jpg',
  '/slides/geog104-lec3/path/dec08-p8-s57-tarn.jpg',
  '/slides/geog104-lec3/path/dec10-p10-s63-drumlin.jpg',
  '/slides/geog104-lec3/path/dec10-p10-s65-ice-tunnel.jpg',
  '/slides/geog104-lec3/path/dec10-p11-s72-kettle-form.jpg',
  '/slides/geog104-lec3/path/dec10-p12-s75-peat-kettle.jpg',
  '/slides/geog104-lec3/path/dec10-p8-s52-till.jpg',
  '/slides/geog104-lec3/path/dec10-p8-s53-erratic.jpg',
  '/slides/geog104-lec3/path/dec10-p9-s61-braided-outwash.jpg',
  '/slides/geog104-lec3/path/nov12-p1-s11-spheres.jpg',
  '/slides/geog104-lec3/path/nov17-p3-s28-continents-adrift.jpg',
  '/slides/geog104-lec3/path/nov17-p4-s32-coastline-fit.jpg',
  '/slides/geog104-lec3/path/nov17-p4-s34-geological-fit.jpg',
  '/slides/geog104-lec3/path/nov17-p4-s36-fossils.jpg',
  '/slides/geog104-lec3/path/nov17-p5-s38-seafloor-spreading.jpg',
  '/slides/geog104-lec3/path/nov17-p5-s40-paleomag.jpg',
  '/slides/geog104-lec3/path/nov17-p5-s41-crust-ages.jpg',
  '/slides/geog104-lec3/path/nov17-p6-s46-rift-photo.jpg',
  '/slides/geog104-lec3/path/nov17-p7-s50-subduction.jpg',
  '/slides/geog104-lec3/path/nov17-p7-s54-major-plates.jpg',
  '/slides/geog178-exam2/path/apr14-p11-s64-ld50.jpg',
  '/slides/geog178-exam2/path/apr14-p4-s25-biomag.jpg',
  '/slides/geog178-exam2/path/apr28-p4-s29-upwelling.jpg',
  '/slides/geog178-exam2/path/apr28-p5-s32-nadw.jpg',
  '/slides/geog178-exam2/path/mar24-p9-s61-feed-conversion.jpg',
  '/slides/geog178-exam2/path/may05-p3-s25-eroi.jpg',
]);

/** The version of a picture that is safe to show before the learner answers. */
export const questionSrc = (src: string): string =>
  src.includes('-q.') || !HAS_HIDDEN_VARIANT.has(src) ? src : src.replace(/\.jpg$/, '-q.jpg');
