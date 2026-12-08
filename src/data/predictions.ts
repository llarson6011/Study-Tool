import type { ExamPredictionItem } from '../types';

export const PREDICTION_EVIDENCE_BANNER = {
  confidence: 'Limited Evidence' as const,
  headline: 'Ranked from Official Syllabus + Practice Exam + Lab 5–9 Keys + Your Graded Labs 6–8 (Lab 9 pending)',
  detail:
    'Syllabus p. 3 confirms Lab Exam 2 (Week of Dec. 7, Phillips 283, 10% of final grade) is non-cumulative and closely mirrors weekly pre-labs and labs (Labs 6–9 + slope formulas). Your graded Labs 6 (72%), 7 (87%), and 8 (86%) pinpoint your highest-risk personal gaps—while Lab 9 is not yet returned and no graded past Lab Exam 2 rubric exists, so topic weights remain estimates.',
};

export const EXAM_PREDICTIONS: ExamPredictionItem[] = [
  {
    topicId: 'koppen-classification',
    title: 'Keying Out Köppen Climate Classes & Map Locations',
    likelihood: 'High',
    priorityOrder: 1,
    twoHourPriority: true,
    reason:
      'Practice Exam Q1 dedicates an entire companion data table (Table 1, 4 cities) to keying Köppen classes, and Lab 6 allocates 52 of 81 points directly to keying 13 global cities. On Graded Lab 6 you nailed 26/26 letter classifications, but lost -13 pts leaving lat./long. blank, -4 pts on letter capitalization ("DFA", "Bwh"/"Bwk", "Bs"), and -5 pts on Goode’s climate names.',
    evidence: [
      { label: 'Practice Exam · Q1', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 1 },
      { label: 'Practice Data · Table 1 (4 cities)', kind: 'Practice Data', sourceId: 'practice-table1', pdfPage: 1 },
      { label: 'Graded Lab 6 · Case & Names (-9 pts)', kind: 'Graded Lab', sourceId: 'graded-lab6', pdfPage: 10 },
      { label: 'Lab 6 Key · 13 cities + Flowchart', kind: 'Lab Key', sourceId: 'lab6-key', pdfPage: 4 },
    ],
  },
  {
    topicId: 'aerial-photo-interpretation',
    title: '7 Useful Properties of Aerial Photos, Stereoscopes & Maps vs. Air Photos',
    likelihood: 'High',
    priorityOrder: 2,
    twoHourPriority: true,
    reason:
      'Practice Exam Q7 and Q8 directly test differences between maps and aerial photos, pocket/mirror stereoscope use, and applying the 7 properties (size, shape, tone, pattern, texture, shadow, context) across all 51 points of Lab 8.',
    evidence: [
      { label: 'Practice Exam · Q7 & Q8', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Lab 8 Key · 7 Properties & Map Diffs', kind: 'Lab Key', sourceId: 'lab8-key', pdfPage: 7 },
      { label: 'Lab 8 Key · Stereoscopes & Scale', kind: 'Lab Key', sourceId: 'lab8-key', pdfPage: 8 },
    ],
  },
  {
    topicId: 'stream-discharge',
    title: 'Stream Discharge & Solving Q = A·V = w·d·v',
    likelihood: 'High',
    priorityOrder: 3,
    twoHourPriority: true,
    reason:
      'Practice Exam Q10 explicitly instructs practicing "a few dozen problems" solving for Q, V, and D and predicting changes when W, D, or V changes. Formula is on the official Formula Sheet, so setup, rounding, and units (m³/s, m/s, m) decide credit.',
    evidence: [
      { label: 'Practice Exam · Q10', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Lab 9 Key · Section 1 (Q1–Q4)', kind: 'Lab Key', sourceId: 'lab9-key', pdfPage: 7 },
      { label: 'Formula Sheet · Q = Av = wdv', kind: 'Lab Key', sourceId: 'formula-packet', pdfPage: 1 },
    ],
  },
  {
    topicId: 'soil-texture-consistence',
    title: 'Soil Textural Triangle, Hand-Texturing & Consistence',
    likelihood: 'High',
    priorityOrder: 4,
    twoHourPriority: true,
    reason:
      'Practice Exam Q2 tests live soil specimen texture and consistence, and Q3 tests reading a starred textural triangle. On Graded Lab 7 (87%) you aced 5/5 on the triangle, but lost -6 pts in Consistence & Land Use (Q14–18 "see key": clay vs. silt, plasticity vs. rupture resistance; Q23) and -2 pts on Q8/Q11 permeability.',
    evidence: [
      { label: 'Practice Exam · Q2 & Q3 (Starred Triangle)', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 1 },
      { label: 'Graded Lab 7 · Consistence Q14–19 (-5 pts)', kind: 'Graded Lab', sourceId: 'graded-lab7', pdfPage: 9 },
      { label: 'Lab 7 Key · Triangle & Consistence', kind: 'Lab Key', sourceId: 'lab7-key', pdfPage: 3 },
    ],
  },
  {
    topicId: 'flood-frequency',
    title: 'Flood Frequency Curve, RI = (n+1)/m, %P & Mean Annual Flood',
    likelihood: 'High',
    priorityOrder: 5,
    twoHourPriority: true,
    reason:
      'Practice Exam Q11 highlights reading peak discharge from a given RI (and vice versa) plus knowing the statistical RI of the mean annual flood (2.33 years). Lab 9 Section 3 also tests exceedance probability (%P = 1/RI × 100) and multi-year frequency.',
    evidence: [
      { label: 'Practice Exam · Q11', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Lab 9 Key · Section 3 & Graph 1', kind: 'Lab Key', sourceId: 'lab9-key', pdfPage: 11 },
    ],
  },
  {
    topicId: 'geologic-time-hazards',
    title: 'Superposition, Cross-Cutting, Earthquakes, Volcanoes & Tsunamis',
    likelihood: 'High',
    priorityOrder: 6,
    twoHourPriority: false,
    reason:
      'Practice Exam Q6 tests ordering geologic units (you got 5/5 on Pre-lab 8 Fig. 1), and Q9 calls out earthquakes, volcanoes, and tsunamis. Watch your Graded Lab 8 weak spot: 6 of 7 Lab 8 points lost were relief/RF-scale/width (Q3, Q11, Q14, Q19 used photo scale 1:33,000 on a topo map, Q32 blank, Q33 crest-only width) plus Pre-lab Q21 (Mt. St. Helens landslide first).',
    evidence: [
      { label: 'Practice Exam · Q6 & Q9', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Graded Lab 8 · Relief/Scale (-6 pts)', kind: 'Graded Lab', sourceId: 'graded-lab8', pdfPage: 10 },
      { label: 'Graded Pre-lab 8 · Q21 Mt. St. Helens (-1)', kind: 'Graded Lab', sourceId: 'graded-lab8', pdfPage: 5 },
      { label: 'Nov 19 Lecture · Slides 50–61 (Tsunamis)', kind: 'Lab Key', sourceId: 'lec-nov19', pdfPage: 7 },
    ],
  },
  {
    topicId: 'slope-gradient-knickpoints',
    title: 'Topographic Slope (% & Degrees), Stream Profile & (K)nickpoints',
    likelihood: 'High',
    priorityOrder: 7,
    twoHourPriority: false,
    reason:
      'The Practice Exam Note specifically states formulas for slope (in percent and degrees) will be provided on the exam, and Q9 asks directly: "what is a knickpoint?" Both are now backed by Lab 5 Section 5, the Formula Sheet, and Nov 24 Lecture Slides 80–91.',
    evidence: [
      { label: 'Practice Exam · Note & Q9', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 1 },
      { label: 'Lab 5 Key · Section 5 Slope (% & °)', kind: 'Lab Key', sourceId: 'lab5-key', pdfPage: 10 },
      { label: 'Nov 24 Lecture · Slides 80–85 (Knickpoint)', kind: 'Lab Key', sourceId: 'lec-nov24', pdfPage: 12 },
    ],
  },
  {
    topicId: 'soil-horizons-color',
    title: 'Munsell Soil Color (Hue, Value, Chroma) & Master Horizons',
    likelihood: 'High',
    priorityOrder: 8,
    twoHourPriority: false,
    reason:
      'Practice Exam Q4 directly asks which Munsell attribute represents type of iron oxide (hue), concentration of iron oxide (chroma), and humus content (value). On Graded Lab 7 you aced 8/8 Master Horizons, but missed Pre-lab Q4 ("highly chemically reactive" for humus, -1) and Lab Q3 chroma (-1).',
    evidence: [
      { label: 'Practice Exam · Q2 & Q4', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 1 },
      { label: 'Graded Lab 7 · Humus & Munsell (-2 pts)', kind: 'Graded Lab', sourceId: 'graded-lab7', pdfPage: 7 },
      { label: 'Lab 7 Key · Munsell & Horizons', kind: 'Lab Key', sourceId: 'lab7-key', pdfPage: 6 },
    ],
  },
  {
    topicId: 'fluvial-landforms',
    title: 'Fluvial Landforms & Campus Field Trip (Cutbank, Point Bar, Terraces, Graded vs. Ungraded)',
    likelihood: 'Medium',
    priorityOrder: 9,
    twoHourPriority: false,
    reason:
      'Practice Exam Q9 & Q12 call out campus fluvial features plus aerial stereo identification of floodplains, alluvial terraces, entrenched meanders, deltas, oxbow lakes, braided channels, and graded vs. ungraded streams.',
    evidence: [
      { label: 'Practice Exam · Q9 & Q12', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Lab 9 Key · Section 2 Landforms', kind: 'Lab Key', sourceId: 'lab9-key', pdfPage: 8 },
      { label: 'Nov 24 Lecture · Slides 86–103 (Base Level & Erosion)', kind: 'Lab Key', sourceId: 'lec-nov24', pdfPage: 13 },
    ],
  },
  {
    topicId: 'climate-biomes',
    title: 'Climate–Biome Matching & Precipitation Controls',
    likelihood: 'Medium',
    priorityOrder: 10,
    twoHourPriority: false,
    reason:
      'Practice Exam Q5 directly tests matching 6 biomes to 2-letter Köppen codes (ET, BS, Af, BW, Cf, Df). On Graded Lab 6 you missed Q18 ("prevailing westerlies" instead of moist air masses, -1), Q21–22 capitalization ("Bwh"/"Bwk"/"Bs", -3), and Pre-lab Q8 (Eau Claire ecotone = broadleaf + boreal/montane, not grasslands).',
    evidence: [
      { label: 'Practice Exam · Q5', kind: 'Practice Exam', sourceId: 'practice-questions', pdfPage: 2 },
      { label: 'Graded Lab 6 · Q18, Q21–22 (-4 pts)', kind: 'Graded Lab', sourceId: 'graded-lab6', pdfPage: 10 },
      { label: 'Lab 6 Key · Section 2 (Q15–Q23)', kind: 'Lab Key', sourceId: 'lab6-key', pdfPage: 10 },
    ],
  },
];
