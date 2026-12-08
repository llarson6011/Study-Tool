import type {
  DrillProblem,
  ExamQuestion,
  GradedPartResult,
  GradedQuestionResult,
  MistakeType,
  PracticeExamAttempt,
  StudentQuestionResponse,
} from '../types';

export const MONTHS_HEADER = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Year'];

// Brand-new Practice Exam questions (never copied word-for-word from Labs 6, 7, 9 or Practice Sheet!)
const VARIANT_A_QUESTIONS: ExamQuestion[] = [
  {
    id: 'a-q1',
    number: 1,
    topicId: 'koppen-classification',
    title: 'Köppen Climate Classification — Northern Hemisphere',
    points: 5,
    prompt:
      'Using the Köppen dichotomous flowchart and Graph 1 rules from Lab 6, determine the exact Köppen climate letters and full climate name for Fargo, North Dakota. Show your decision steps below.',
    climateTable: {
      cityLabel: 'Fargo, North Dakota, USA',
      coords: '46° 53′ N, 96° 47′ W',
      temps: [-13.6, -10.4, -2.8, 6.4, 13.8, 19.1, 21.6, 20.6, 15.1, 7.6, -2.1, -10.8, 5.4],
      precip: [1.8, 1.6, 3.1, 3.8, 7.2, 10.1, 7.9, 6.7, 6.2, 5.1, 2.4, 1.9, 57.8],
    },
    parts: [
      {
        id: 'letters',
        label: 'Climate Letters (exact case)',
        placeholder: 'e.g., Dfb',
        points: 3,
        inputType: 'text',
      },
      {
        id: 'name',
        label: 'Climate Name',
        placeholder: 'e.g., Humid continental, mild summers',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Show hemisphere, high-sun % of MAP (Graph 1 check), coldest/hottest month T, and dry-season check.',
    citations: [
      { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
      { sourceId: 'lab6-key', pdfPage: 5, label: 'Pre-lab 6 · p. 5 (Graph 1B)' },
    ],
    solutionSteps: [
      '1. Hemisphere: 46°53′N = Northern Hemisphere → high-sun ("summer") = Apr–Sep; low-sun ("winter") = Oct–Mar.',
      '2. Check E: Jul = 21.6°C (not every T < 10°C) → NOT E.',
      '3. Check B (Graph 1): High-sun P (Apr–Sep) = 3.8+7.2+10.1+7.9+6.7+6.2 = 41.9 cm → 41.9 / 57.8 = 72.5% (≥ 70% → summer concentration → Graph 1B). On Graph 1B at MAT = 5.4°C, BS/Humid boundary ≈ 2(5.4)+28 = 38.8 cm. Since MAP = 57.8 cm > 38.8 cm → HUMID (not B).',
      '4. Check A & C: Coldest T = -13.6°C (Jan) < -3°C → D climate.',
      '5. 2nd letter: Driest winter P = 1.6 cm (Feb); 1/10 of wettest summer P (10.1 cm in Jun) = 1.01 cm. Since 1.6 is NOT < 1.01 → f (Df).',
      '6. 3rd letter: Coldest T = -13.6°C (not < -38°C). Hottest T = 21.6°C (< 22°C, watch the cutoff!). Months ≥ 10°C = May, Jun, Jul, Aug, Sep (5 months ≥ 4) → b. Final: Dfb — Humid continental, mild summers.',
    ],
    expectedSummary: 'Dfb — Humid continental, mild summers',
  },
  {
    id: 'a-q2',
    number: 2,
    topicId: 'koppen-classification',
    title: 'Köppen Climate Classification — Southern Hemisphere Seasonality',
    points: 5,
    prompt:
      'Key out the Köppen climate letters and climate name for Perth, Australia. Pay close attention to the hemisphere when identifying summer and winter months.',
    climateTable: {
      cityLabel: 'Perth, Australia',
      coords: '31° 57′ S, 115° 51′ E',
      temps: [24.6, 24.9, 23.1, 19.6, 16.2, 13.8, 13.0, 13.4, 14.9, 17.2, 20.1, 22.8, 18.6],
      precip: [1.0, 1.3, 1.9, 4.4, 11.7, 17.5, 16.8, 13.4, 8.1, 4.8, 2.2, 1.3, 84.4],
    },
    parts: [
      {
        id: 'letters',
        label: 'Climate Letters (exact case)',
        placeholder: 'e.g., Csa',
        points: 3,
        inputType: 'text',
      },
      {
        id: 'name',
        label: 'Climate Name',
        placeholder: 'e.g., Mediterranean, dry hot summer',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'State which 6 months are high-sun vs. low-sun in the Southern Hemisphere and verify the dry-season ratio.',
    citations: [
      { sourceId: 'lab6-key', pdfPage: 1, label: 'Pre-lab 6 · p. 1 (Seasonality)' },
      { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
    ],
    solutionSteps: [
      '1. Hemisphere: 31°57′S = Southern Hemisphere → high-sun ("summer") = Oct–Mar; low-sun ("winter") = Apr–Sep.',
      '2. Check E & B: Not E. Low-sun P (Apr–Sep) = 4.4+11.7+17.5+16.8+13.4+8.1 = 71.9 cm → 71.9 / 84.4 = 85.2% (≥ 70% winter concentration → Graph 1C). At MAT = 18.6°C on Graph 1C, boundary ≈ 2(18.6) = 37.2 cm. MAP = 84.4 cm >> 37.2 cm → HUMID.',
      '3. Check A & C: Coldest T = 13.0°C (Jul) is < 18°C (not A) and ≥ -3°C → C climate.',
      '4. 2nd letter: Driest winter P = 4.4 cm (Apr) vs. 1/10 of wettest summer P (4.8 cm in Oct → 0.48 cm) → NOT w. Driest summer P = 1.0 cm (Jan) vs. 1/3 of wettest winter P (17.5 cm in Jun → 5.83 cm): 1.0 < 5.83 → YES → s (dry summer, Cs).',
      '5. 3rd letter: Hottest T = 24.9°C (Feb) ≥ 22°C → a. Final: Csa — Mediterranean, dry (hot) summer.',
    ],
    expectedSummary: 'Csa — Mediterranean, dry summer',
  },
  {
    id: 'a-q3',
    number: 3,
    topicId: 'soil-texture-consistence',
    title: 'Soil Textural Triangle & Soil Water Properties',
    points: 5,
    prompt:
      'Read the proportions of sand, silt, and clay for the starred sample on the textural triangle below, name its textural class, and answer the soil water property question.',
    triangleMarker: {
      sand: 25,
      silt: 55,
      clay: 20,
      label: 'Sample X',
    },
    parts: [
      { id: 'sand', label: '% Sand', placeholder: 'e.g., 25', unitHint: '%', points: 1, inputType: 'number' },
      { id: 'silt', label: '% Silt', placeholder: 'e.g., 55', unitHint: '%', points: 1, inputType: 'number' },
      { id: 'clay', label: '% Clay', placeholder: 'e.g., 20', unitHint: '%', points: 1, inputType: 'number' },
      {
        id: 'class',
        label: 'Textural Class',
        placeholder: 'e.g., Silt loam',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'waterProp',
        label: 'Which grain size holds the most PLANT-AVAILABLE water at field capacity?',
        placeholder: 'Select grain size',
        points: 1,
        inputType: 'select',
        options: ['Sand', 'Silt', 'Clay'],
      },
    ],
    showWorkPrompt: 'Verify your three percentages add to 100%.',
    citations: [
      { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Triangle & Q8)' },
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q3' },
    ],
    solutionSteps: [
      '1. Read % Clay horizontally to the left axis: 20% clay.',
      '2. Read % Sand down-right parallel to the right edge: 25% sand.',
      '3. Read % Silt up-right parallel to the left edge: 55% silt. Check sum: 25 + 55 + 20 = 100%.',
      '4. Textural Class at (25% sand, 55% silt, 20% clay): Silt loam.',
      '5. Plant-available water at field capacity: Silt (clay holds more total water, but capillary tension keeps most of it unavailable to plants).',
    ],
    expectedSummary: '25% Sand, 55% Silt, 20% Clay · Silt loam · Silt',
  },
  {
    id: 'a-q4',
    number: 4,
    topicId: 'soil-horizons-color',
    title: 'Munsell Soil Color & Municipal Land-Use Decision',
    points: 5,
    prompt:
      'A city planning board sends you field results for three soil sites (below). Identify the Munsell color criteria and recommend the best site for a temporary hazardous-waste holding facility.',
    soilSamplesTable: [
      { sample: 'Site A', munsell: '10YR 2/1', colorName: 'Black', texture: 'Loamy sand', plasticity: 'Non-plastic' },
      { sample: 'Site B', munsell: '10YR 5/6', colorName: 'Yellowish brown', texture: 'Silt loam', plasticity: 'Slightly plastic' },
      { sample: 'Site C', munsell: '10YR 5/1', colorName: 'Gray', texture: 'Silty clay', plasticity: 'Very plastic' },
    ],
    parts: [
      {
        id: 'humusSite',
        label: 'Which site has the most humus based on color alone, and which Munsell criterion proves it?',
        placeholder: 'e.g., Site A — Value',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'ironCriterion',
        label: 'Which Munsell criterion reflects the AMOUNT (concentration) of iron oxides?',
        placeholder: 'Select criterion',
        points: 1,
        inputType: 'select',
        options: ['Hue', 'Value', 'Chroma'],
      },
      {
        id: 'wasteSite',
        label: 'Best site for storing hazardous waste (and why in your work below)',
        placeholder: 'Select site',
        points: 2,
        inputType: 'select',
        options: ['Site A', 'Site B', 'Site C'],
      },
    ],
    showWorkPrompt: 'Explain why your chosen hazardous-waste site protects groundwater (mention texture/permeability).',
    citations: [
      { sourceId: 'lab7-key', pdfPage: 6, label: 'Lab 7 · p. 1 (Munsell)' },
      { sourceId: 'lab7-key', pdfPage: 10, label: 'Lab 7 · p. 5 (Q24–Q25)' },
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    ],
    solutionSteps: [
      '1. Most humus: Site A (10YR 2/1, Black) has the lowest Value (2), and Value tracks humus/organic matter content.',
      '2. Amount (concentration) of iron oxides: Chroma (Site B has the highest Chroma = 6 → best drained/most oxidized iron; Hue indicates type of iron oxide).',
      '3. Hazardous waste site: Site C (Silty clay, very plastic). Highest clay content makes it the least permeable (best aquiclude), restricting contaminated leachate from percolating to groundwater.',
    ],
    expectedSummary: 'Site A (Value) · Chroma · Site C (most clayey / least permeable aquiclude)',
  },
  {
    id: 'a-q5',
    number: 5,
    topicId: 'climate-biomes',
    title: 'Climate–Biome Relationships & Precipitation Controls',
    points: 5,
    prompt:
      'Match biomes to their 2-letter Köppen climate class and identify the atmospheric control explaining west-coast North America rainfall differences.',
    parts: [
      {
        id: 'boreal',
        label: 'Conifer / Boreal forest (taiga) → 2-letter Köppen class',
        placeholder: 'Select code',
        points: 1,
        inputType: 'select',
        options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'],
      },
      {
        id: 'grassland',
        label: 'Temperate grassland / semi-arid steppe → 2-letter Köppen class',
        placeholder: 'Select code',
        points: 1,
        inputType: 'select',
        options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'],
      },
      {
        id: 'tundra',
        label: 'Arctic tundra → 2-letter Köppen class',
        placeholder: 'Select code',
        points: 1,
        inputType: 'select',
        options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'],
      },
      {
        id: 'medControl',
        label: 'Main controlling factor making coastal California/Baja drier than coastal Oregon/Washington',
        placeholder: 'e.g., Subtropical High Pressure (descending air)',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Bonus check: note why ET is humid yet does not support a forest biome.',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q5' },
      { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q18–Q23)' },
    ],
    solutionSteps: [
      '1. Conifer / boreal forest (taiga) → Df.',
      '2. Temperate grassland (semi-arid) → BS.',
      '3. Arctic tundra → ET.',
      '4. Controlling factor for drier coastal California/Baja: Subtropical High Pressure (descending air suppresses precipitation, shifting temperate rainforest Cfb/Cfc into Mediterranean scrub Csa/Csb).',
    ],
    expectedSummary: 'Df · BS · ET · Subtropical High Pressure (descending air)',
  },
  {
    id: 'a-q6',
    number: 6,
    topicId: 'stream-discharge',
    title: 'Stream Discharge & Channel Manipulation (Q = w·d·v)',
    points: 6,
    prompt:
      'A stream reach is 14.0 m wide with an average depth of 1.6 m and an average velocity of 0.45 m/s. Complete all three parts, including proper units and rounding.',
    parts: [
      {
        id: 'qVal',
        label: 'a) Compute discharge Q (round to nearest 0.1, include units)',
        placeholder: 'e.g., 10.1 m^3/s',
        unitHint: 'm³/s',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'newV',
        label: 'b) Downstream the channel narrows to W = 8.4 m (same Q and D = 1.6 m). Find new velocity V (round to 0.01, include units)',
        placeholder: 'e.g., 0.75 m/s',
        unitHint: 'm/s',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'newD',
        label: 'c) Further downstream a steeper slope raises V to 1.2 m/s (same Q and original W = 14.0 m). Find new depth D (round to 0.1, include units)',
        placeholder: 'e.g., 0.6 m',
        unitHint: 'm',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Show each formula line (Q = w*d*v, v = Q/(w*d), d = Q/(w*v)) so partial credit and exact step errors can be pinpointed.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q2–Q4)' },
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q10' },
    ],
    solutionSteps: [
      'a) Q = w × d × v = 14.0 m × 1.6 m × 0.45 m/s = 10.08 m³/s → 10.1 m³/s.',
      'b) v = Q / (w × d) = 10.1 m³/s ÷ (8.4 m × 1.6 m) = 10.1 ÷ 13.44 = 0.7515 m/s → 0.75 m/s (using unrounded 10.08 gives 0.75 m/s as well!).',
      'c) d = Q / (w × v) = 10.1 m³/s ÷ (14.0 m × 1.2 m/s) = 10.1 ÷ 16.8 = 0.601 m → 0.6 m (using 10.08 gives 0.60 m → 0.6 m).',
    ],
    expectedSummary: 'a) 10.1 m³/s  ·  b) 0.75 m/s  ·  c) 0.6 m',
  },
  {
    id: 'a-q7',
    number: 7,
    topicId: 'fluvial-landforms',
    title: 'Fluvial Landforms & Graded vs. Ungraded Streams',
    points: 4,
    prompt:
      'Answer these aerial-photo and UWEC fluvial geomorphology questions based on Pre-lab 9 and Lab 9 Section 2.',
    parts: [
      {
        id: 'gradedType',
        label: 'A river flows in a steep-sided narrow canyon with NO floodplain. Is it graded or ungraded?',
        placeholder: 'Select stream type',
        points: 1,
        inputType: 'select',
        options: ['Ungraded', 'Graded'],
      },
      {
        id: 'terraceCause',
        label: 'What causes alluvial (stream) terraces to form from an older floodplain?',
        placeholder: 'e.g., Stream rejuvenation and downcutting/incision',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'braidedCause',
        label: 'What condition causes a stream (like the North Platte) to become braided?',
        placeholder: 'e.g., Excess sediment load (or reduced discharge)',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'riprapBank',
        label: 'On the UWEC footbridge south bank, riprap protects which erosional meander feature?',
        placeholder: 'Select feature',
        points: 1,
        inputType: 'select',
        options: ['Cutbank', 'Point bar', 'Oxbow lake', 'Delta'],
      },
    ],
    showWorkPrompt: 'Optional: explain why an active muddy river appears lighter gray than nearby oxbow lakes.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 1, label: 'Pre-lab 9 · p. 1 (Q1–Q2)' },
      { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q5–Q6)' },
      { sourceId: 'lab9-key', pdfPage: 9, label: 'Lab 9 · p. 4 (Q9)' },
    ],
    solutionSteps: [
      '1. Steep canyon with no floodplain → Ungraded (excess stream power spent downcutting rather than lateral floodplain building).',
      '2. Alluvial terraces form when a stream is rejuvenated (excess stream power) and downcuts/entrenches/incises into its floodplain.',
      '3. Braided channels form when a stream has excess sediment load (more than it can transport) or a reduction in discharge.',
      '4. Riprap on the south bank by the UWEC footbridge protects a cutbank from eroding into campus.',
    ],
    expectedSummary: 'Ungraded · Stream rejuvenation & downcutting · Excess sediment load · Cutbank',
  },
  {
    id: 'a-q8',
    number: 8,
    topicId: 'flood-frequency',
    title: 'Flood Frequency, Recurrence Interval & Exceedance Probability',
    points: 5,
    prompt:
      'A USGS river gage has n = 79 years of annual peak discharge data. A major spring snowmelt flood ranks m = 4th largest in the record. Meanwhile, a town’s levee overtops at a discharge with RI = 2.5 years.',
    parts: [
      {
        id: 'ri',
        label: 'a) Estimated Recurrence Interval (RI) of the rank m = 4 flood (years)',
        placeholder: 'e.g., 20',
        unitHint: 'yrs',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'pctP',
        label: 'b) Exceedance probability (%P) of that flood (round to 0.01%)',
        placeholder: 'e.g., 5.00%',
        unitHint: '%',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'meanRi',
        label: 'c) Theoretical RI of the mean annual flood (years)',
        placeholder: 'e.g., 2.33',
        unitHint: 'yrs',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'expected30',
        label: 'd) On average, how many times in 30 years will the levee overtop (RI = 2.5 yrs)?',
        placeholder: 'e.g., 12',
        unitHint: 'times',
        points: 1,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Show RI = (n+1)/m, %P = (1/RI)×100, and 30 / 2.5.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (RI & Mean Flood)' },
      { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (%P & Multi-Year)' },
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q11' },
    ],
    solutionSteps: [
      'a) est. RI = (n + 1) / m = (79 + 1) / 4 = 80 / 4 = 20 years.',
      'b) %P = (1 / RI) × 100 = (1 / 20) × 100 = 5.00%.',
      'c) Mean annual flood theoretical RI = 2.33 years.',
      'd) Expected overtoppings in 30 years = 30 years ÷ 2.5 years = 12 times.',
    ],
    expectedSummary: 'a) 20 yrs · b) 5.00% · c) 2.33 yrs · d) 12 times',
  },
  {
    id: 'a-q9',
    number: 9,
    topicId: 'geologic-time-hazards',
    title: 'Relative Geologic Dating (Superposition & Cross-Cutting) & Volcanism',
    points: 5,
    prompt:
      'Examine the geologic cross-section below (W = shale, X = limestone, Y = sandstone, Z = basalt dike offset by fault F). Order the five features from OLDEST to YOUNGEST, then answer the Pre-lab 8 volcano questions.',
    stratigraphyVariant: 'A',
    parts: [
      {
        id: 'order',
        label: 'a) Order the 5 features from OLDEST to YOUNGEST (comma-separated letters)',
        placeholder: 'e.g., A, B, C, D, E',
        points: 3,
        inputType: 'text',
      },
      {
        id: 'mshFirst',
        label: 'b) During the May 18, 1980 Mt. St. Helens eruption, which occurred FIRST?',
        placeholder: 'Select event',
        points: 1,
        inputType: 'select',
        options: ['Landslide', 'Lateral blast'],
      },
      {
        id: 'kilaueaType',
        label: 'c) What type of volcano is Kīlauea in Hawaiʻi?',
        placeholder: 'Select volcano type',
        points: 1,
        inputType: 'select',
        options: ['Shield volcano', 'Composite volcano (Stratovolcano)', 'Cinder cone'],
      },
    ],
    showWorkPrompt: 'Briefly note why Z is younger than Y and why F is youngest.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Fig. 1 Superposition)' },
      { sourceId: 'lab8-key', pdfPage: 6, label: 'Pre-lab 8 · p. 6 (Volcanoes Q19–Q26)' },
    ],
    solutionSteps: [
      'a) By Superposition (bottom → top): W (shale, oldest) → X (limestone) → Y (sandstone). By Cross-Cutting: basalt dike Z cuts W, X, and Y so Z is younger than Y; fault F offsets W, X, Y, AND Z so F is youngest. Oldest → Youngest: W, X, Y, Z, F.',
      'b) Mt. St. Helens (May 18, 1980): the Landslide occurred first, triggering the northward lateral blast.',
      'c) Kīlauea is a Shield volcano (one of 5 overlapping volcanoes forming the Island of Hawaiʻi).',
    ],
    expectedSummary: 'a) W, X, Y, Z, F  ·  b) Landslide  ·  c) Shield volcano',
  },
  {
    id: 'a-q10',
    number: 10,
    topicId: 'aerial-photo-interpretation',
    title: 'Aerial Photo 7 Properties, Maps vs. Air Photos & Scale Math',
    points: 5,
    prompt:
      'Apply Lab 8 aerial photo interpretation skills to infer time of day, compare maps to aerial photos, and compute real ground width from a representative fraction.',
    parts: [
      {
        id: 'timeOfDay',
        label: 'a) On an air photo with NORTH at the top, building shadows point NORTHEAST. When was it taken, and which useful property tells you?',
        placeholder: 'e.g., Mid-afternoon — Shadow',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'mapDiff',
        label: 'b) Name ONE essential component that maps have but aerial photographs lack (making air photos less useful in some cases)',
        placeholder: 'e.g., Contour lines / north arrow / clear scale / symbol legend',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'rfWidth',
        label: 'c) A volcanic crater measures 2.5 cm wide on an aerial stereogram at scale 1:50,000. How wide is the crater in METERS (include units)?',
        placeholder: 'e.g., 1250 m',
        unitHint: 'm',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Show scale math: photo cm × RF denominator ÷ 100 cm/m.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 7, label: 'Lab 8 · p. 1 (Shadows Q1)' },
      { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Maps vs. Air Photos Q2)' },
      { sourceId: 'lab8-key', pdfPage: 10, label: 'Lab 8 · p. 4 (Meteor Crater Scale Q10)' },
    ],
    solutionSteps: [
      'a) Shadows pointing NORTHEAST mean the sun is in the SOUTHWEST sky → Mid-afternoon. Useful property: Shadow.',
      'b) Maps have explicit contour lines (elevation), a clear printed scale, a symbol legend/explanation, a north arrow, title, author, and date—aerial photos lack these.',
      'c) Ground width = 2.5 cm × 50,000 = 125,000 cm. Convert to meters: 125,000 cm ÷ 100 cm/m = 1,250 m.',
    ],
    expectedSummary: 'a) Mid-afternoon — Shadow  ·  b) Contour lines / north arrow / clear scale / legend  ·  c) 1,250 m',
  },
  {
    id: 'a-q11',
    number: 11,
    topicId: 'slope-gradient-knickpoints',
    title: 'Topographic Slope (% & Degrees), (K)nickpoints & Tsunamis',
    points: 5,
    prompt:
      'A hiking trail descends from 1,840 m to 1,540 m elevation over a horizontal run of 2,000 m. Compute the slope in percent and in degrees, then answer the fluvial profile and tsunami questions.',
    parts: [
      {
        id: 'pctSlope',
        label: 'a) % slope (round to nearest 0.1%)',
        placeholder: 'e.g., __._%',
        unitHint: '%',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'degSlope',
        label: 'b) ° slope in degrees (round to nearest 0.1°)',
        placeholder: 'e.g., _._°',
        unitHint: '°',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'knickpoint',
        label: 'c) What is a (k)nickpoint along a stream’s longitudinal profile?',
        placeholder: 'Define knickpoint in one phrase',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'tsunamiTrigger',
        label: 'd) What triggered both the Dec 26, 2004 SE Asia (M 9.15) and Mar 11, 2011 Japan (M 9.0) tsunamis?',
        placeholder: 'Select cause',
        points: 1,
        inputType: 'select',
        options: ['Submarine earthquake (seismic sea wave)', 'Hurricane storm surge', 'River flood frequency peak', 'Glacial outwash melt'],
      },
    ],
    showWorkPrompt: 'Show rise = 1,840 − 1,540, % slope = (rise/run)×100, and ° slope = invtan(rise/run) in DEGREES.',
    citations: [
      { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Slope Formulas)' },
      { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slides 80–85 (Knickpoint)' },
      { sourceId: 'lec-nov19', pdfPage: 7, label: 'Nov 19 Lecture · Slides 50–55 (Tsunamis)' },
    ],
    solutionSteps: [
      'a) rise = 1,840 m − 1,540 m = 300 m; run = 2,000 m. % slope = (300 / 2,000) × 100 = 15.0%.',
      'b) ° slope = invtan(300 / 2,000) = invtan(0.15) = 8.53° → 8.5° (make sure calculator is in DEGREES mode!).',
      'c) (K)nickpoint = an abrupt change in gradient along a stream’s longitudinal profile (e.g., waterfall/rapids).',
      'd) Submarine earthquake (seismic sea wave).',
    ],
    expectedSummary: 'a) 15.0%  ·  b) 8.5°  ·  c) Abrupt change in gradient  ·  d) Submarine earthquake',
  },
];

// Variant B with fresh numbers & scenarios so student can take a second brand-new practice exam
const VARIANT_B_QUESTIONS: ExamQuestion[] = [
  {
    ...VARIANT_A_QUESTIONS[0],
    id: 'b-q1',
    prompt:
      'Using the Köppen dichotomous flowchart and Graph 1 rules from Lab 6, determine the exact Köppen climate letters and full climate name for Omaha, Nebraska. Show your steps.',
    climateTable: {
      cityLabel: 'Omaha, Nebraska, USA',
      coords: '41° 18′ N, 95° 54′ W',
      temps: [-5.6, -2.5, 4.3, 11.2, 17.3, 22.8, 25.1, 23.9, 19.1, 12.1, 3.8, -3.4, 10.7],
      precip: [1.9, 2.2, 5.1, 7.6, 11.8, 10.9, 9.7, 9.5, 8.1, 5.6, 3.8, 2.4, 78.6],
    },
    solutionSteps: [
      '1. 41°18′N = Northern Hemisphere → high-sun = Apr–Sep; low-sun = Oct–Mar.',
      '2. High-sun P = 7.6+11.8+10.9+9.7+9.5+8.1 = 57.6 cm → 57.6/78.6 = 73.3% (≥70% → Graph 1B). At MAT = 10.7°C, BS/Humid boundary ≈ 2(10.7)+28 = 49.4 cm. Since 78.6 > 49.4 → HUMID.',
      '3. Coldest T = -5.6°C (Jan) < -3°C → D climate.',
      '4. Driest winter P = 1.9 cm vs. 1/10 of wettest summer P (11.8 cm → 1.18 cm): NOT < 1.18 → f.',
      '5. Hottest T = 25.1°C ≥ 22°C → a. Final: Dfa — Humid continental, hot summers.',
    ],
    expectedSummary: 'Dfa — Humid continental, hot summers',
  },
  {
    ...VARIANT_A_QUESTIONS[1],
    id: 'b-q2',
    prompt:
      'Key out the Köppen climate letters and climate name for Mendoza, Argentina. Pay attention to the Southern Hemisphere and Graph 1.',
    climateTable: {
      cityLabel: 'Mendoza, Argentina',
      coords: '32° 53′ S, 68° 50′ W',
      temps: [25.1, 23.6, 20.5, 15.8, 11.3, 7.8, 7.6, 10.1, 13.4, 17.7, 21.3, 24.1, 16.5],
      precip: [3.6, 3.4, 2.8, 1.2, 0.7, 0.4, 0.6, 0.6, 1.0, 1.3, 1.9, 2.6, 20.1],
    },
    solutionSteps: [
      '1. 32°53′S = Southern Hemisphere → high-sun ("summer") = Oct–Mar; low-sun ("winter") = Apr–Sep.',
      '2. High-sun P (Oct–Mar) = 1.3+1.9+2.6+3.6+3.4+2.8 = 15.6 cm → 15.6 / 20.1 = 77.6% (≥ 70% summer concentration → Graph 1B).',
      '3. On Graph 1B at MAT = 16.5°C, BS/Humid boundary ≈ 2(16.5)+28 = 61 cm and BW/BS boundary ≈ 30.5 cm. Since MAP = 20.1 cm < 30.5 cm → BW (Arid desert).',
      '4. Check MAT < 18°C: MAT = 16.5°C < 18°C → YES → k. Final: BWk — Arid, MAT < 18°C.',
    ],
    expectedSummary: 'BWk — Arid, MAT < 18°C',
  },
  {
    ...VARIANT_A_QUESTIONS[2],
    id: 'b-q3',
    triangleMarker: { sand: 60, silt: 15, clay: 25, label: 'Sample Y' },
    parts: [
      VARIANT_A_QUESTIONS[2].parts[0],
      VARIANT_A_QUESTIONS[2].parts[1],
      VARIANT_A_QUESTIONS[2].parts[2],
      VARIANT_A_QUESTIONS[2].parts[3],
      {
        id: 'waterProp',
        label: 'Which grain size is the MOST PERMEABLE?',
        placeholder: 'Select grain size',
        points: 1,
        inputType: 'select',
        options: ['Sand', 'Silt', 'Clay'],
      },
    ],
    solutionSteps: [
      '1. % Clay = 25%, % Sand = 60%, % Silt = 15% (sum = 100%).',
      '2. Textural Class at (60% sand, 15% silt, 25% clay): Sandy clay loam.',
      '3. Most permeable grain size: Sand (largest, well-connected pore spaces).',
    ],
    expectedSummary: '60% Sand, 15% Silt, 25% Clay · Sandy clay loam · Sand',
  },
  VARIANT_A_QUESTIONS[3],
  VARIANT_A_QUESTIONS[4],
  {
    ...VARIANT_A_QUESTIONS[5],
    id: 'b-q6',
    prompt:
      'A stream reach is 9.0 m wide with an average depth of 2.0 m and an average velocity of 0.35 m/s. Complete all three parts with proper units and rounding.',
    parts: [
      {
        id: 'qVal',
        label: 'a) Compute discharge Q (round to nearest 0.1, include units)',
        placeholder: 'e.g., 6.3 m^3/s',
        unitHint: 'm³/s',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'newV',
        label: 'b) Channel narrows to W = 6.0 m (same Q and D = 2.0 m). Find new velocity V (round to 0.01, include units)',
        placeholder: 'e.g., 0.53 m/s',
        unitHint: 'm/s',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'newD',
        label: 'c) Steeper slope raises V to 1.4 m/s (same Q and original W = 9.0 m). Find new depth D (round to 0.1, include units)',
        placeholder: 'e.g., 0.5 m',
        unitHint: 'm',
        points: 2,
        inputType: 'text',
      },
    ],
    solutionSteps: [
      'a) Q = w × d × v = 9.0 m × 2.0 m × 0.35 m/s = 6.3 m³/s.',
      'b) v = Q / (w × d) = 6.3 ÷ (6.0 × 2.0) = 6.3 ÷ 12.0 = 0.525 m/s → 0.53 m/s.',
      'c) d = Q / (w × v) = 6.3 ÷ (9.0 × 1.4) = 6.3 ÷ 12.6 = 0.5 m.',
    ],
    expectedSummary: 'a) 6.3 m³/s  ·  b) 0.53 m/s  ·  c) 0.5 m',
  },
  VARIANT_A_QUESTIONS[6],
  {
    ...VARIANT_A_QUESTIONS[7],
    id: 'b-q8',
    prompt:
      'A USGS gage has n = 49 years of annual peak discharge data. A major flood ranks m = 2nd largest in the record. A riverside road floods when discharge reaches RI = 4.0 years.',
    parts: [
      { id: 'ri', label: 'a) Estimated RI of the rank m = 2 flood (years)', placeholder: 'e.g., 25', unitHint: 'yrs', points: 1.5, inputType: 'text' },
      { id: 'pctP', label: 'b) Exceedance probability (%P) of that flood (round to 0.01%)', placeholder: 'e.g., 4.00%', unitHint: '%', points: 1.5, inputType: 'text' },
      { id: 'meanRi', label: 'c) Theoretical RI of the mean annual flood (years)', placeholder: 'e.g., 2.33', unitHint: 'yrs', points: 1, inputType: 'text' },
      { id: 'expected30', label: 'd) On average, how many times in 20 years will the road flood (RI = 4.0 yrs)?', placeholder: 'e.g., 5', unitHint: 'times', points: 1, inputType: 'text' },
    ],
    solutionSteps: [
      'a) est. RI = (n + 1) / m = (49 + 1) / 2 = 25 years.',
      'b) %P = (1 / 25) × 100 = 4.00%.',
      'c) Mean annual flood theoretical RI = 2.33 years.',
      'd) Expected floods in 20 years = 20 ÷ 4.0 = 5 times.',
    ],
    expectedSummary: 'a) 25 yrs · b) 4.00% · c) 2.33 yrs · d) 5 times',
  },
  {
    id: 'b-q9',
    number: 9,
    topicId: 'geologic-time-hazards',
    title: 'Relative Geologic Dating (Cross-Cutting Intrusion) & Volcanism',
    points: 5,
    prompt:
      'Examine the geologic cross-section below carefully (J = shale, L = limestone, K = basalt intrusion that stops cleanly below M, M = sandstone, F = fault). Order the five features from OLDEST to YOUNGEST, then answer the volcano questions.',
    stratigraphyVariant: 'B',
    parts: [
      {
        id: 'order',
        label: 'a) Order the 5 features from OLDEST to YOUNGEST (comma-separated letters)',
        placeholder: 'e.g., A, B, C, D, E',
        points: 3,
        inputType: 'text',
      },
      {
        id: 'mshFirst',
        label: 'b) In which compass direction did Mt. St. Helens explode on May 18, 1980?',
        placeholder: 'Select direction',
        points: 1,
        inputType: 'select',
        options: ['North', 'South', 'East', 'West'],
      },
      {
        id: 'kilaueaType',
        label: 'c) Which gas emission dramatically increased at Kīlauea in 2008?',
        placeholder: 'Select gas',
        points: 1,
        inputType: 'select',
        options: ['SO2 (Sulphur Dioxide)', 'Methane (CH4)', 'Ozone (O3)'],
      },
    ],
    showWorkPrompt: 'Note which layers basalt K cuts vs. which layer rests on top of K.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Superposition & Cross-Cutting)' },
      { sourceId: 'lab8-key', pdfPage: 6, label: 'Pre-lab 8 · p. 6 (Q20 & Q28)' },
    ],
    solutionSteps: [
      'a) Bottom beds J (shale) then L (limestone) formed first. Basalt K cuts J and L but stops cleanly beneath M, so K intruded BEFORE M was deposited! Sandstone M formed next, and fault F offsets everything last. Oldest → Youngest: J, L, K, M, F.',
      'b) Mt. St. Helens exploded to the North (May 18, 1980).',
      'c) In 2008, scientists recorded a dramatic increase in SO2 (Sulphur Dioxide) emissions at Kīlauea.',
    ],
    expectedSummary: 'a) J, L, K, M, F  ·  b) North  ·  c) SO2 (Sulphur Dioxide)',
  },
  {
    id: 'b-q10',
    number: 10,
    topicId: 'aerial-photo-interpretation',
    title: 'Aerial Photo Properties, Stereo Overlap & Scale Conversion',
    points: 5,
    prompt:
      'Answer these Lab 8 aerial photo and scale questions, including units in your final calculation.',
    parts: [
      {
        id: 'timeOfDay',
        label: 'a) Which useful property distinguishes a muddy river (high suspended load) from a clear oxbow lake, and how does it look?',
        placeholder: 'e.g., Tone — lighter gray in the muddy river',
        points: 2,
        inputType: 'text',
      },
      {
        id: 'mapDiff',
        label: 'b) Approximately what percentage of overlap between adjacent flight-line air photos is needed for 3-D stereoscopic viewing?',
        placeholder: 'e.g., 60%',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'rfWidth',
        label: 'c) A canyon measures 1.5 inches wide on a 1:24,000 stereo pair. How wide is it in FEET (include units)?',
        placeholder: 'e.g., 3000 ft',
        unitHint: 'ft',
        points: 2,
        inputType: 'text',
      },
    ],
    showWorkPrompt: 'Show scale math: inches × 24,000 ÷ 12 in/ft.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (60% Overlap)' },
      { sourceId: 'lab8-key', pdfPage: 11, label: 'Lab 8 · p. 5 (Tone & Scale Math Q16–Q19)' },
    ],
    solutionSteps: [
      'a) Tone — suspended sediment reflects more light, giving the muddy river a lighter gray tone than clear water.',
      'b) Adjacent photographs along a flight line overlap by approximately 60% for stereovision.',
      'c) 1.5 in × 24,000 = 36,000 inches. Convert to feet: 36,000 in ÷ 12 in/ft = 3,000 ft.',
    ],
    expectedSummary: 'a) Tone (lighter gray)  ·  b) 60%  ·  c) 3,000 ft',
  },
  {
    id: 'b-q11',
    number: 11,
    topicId: 'slope-gradient-knickpoints',
    title: 'Topographic Slope with Scale Conversion, Base Level & Richter Scale',
    points: 5,
    prompt:
      'A road on a 1:24,000 topo map drops 120 ft over a measured map distance of 0.50 inches. Convert the run to feet, compute % slope and ° slope, and answer the lecture questions.',
    parts: [
      {
        id: 'pctSlope',
        label: 'a) % slope (round to nearest 0.1%)',
        placeholder: 'e.g., __._%',
        unitHint: '%',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'degSlope',
        label: 'b) ° slope in degrees (round to nearest 0.1°)',
        placeholder: 'e.g., _._°',
        unitHint: '°',
        points: 1.5,
        inputType: 'text',
      },
      {
        id: 'knickpoint',
        label: 'c) What is a stream’s "base level" (Nov 24 Slide 91)?',
        placeholder: 'Define base level in one phrase',
        points: 1,
        inputType: 'text',
      },
      {
        id: 'tsunamiTrigger',
        label: 'd) On the Richter Scale (Nov 19 Slide 39), roughly how much more energy is released going from M 1.0 to M 2.0?',
        placeholder: 'Select factor',
        points: 1,
        inputType: 'select',
        options: ['~31× more energy', '2× more energy', '100× more energy', '5× more energy'],
      },
    ],
    showWorkPrompt: 'Show run = 0.50 in × 24,000 ÷ 12 = 1,000 ft, then % slope and invtan(rise/run).',
    citations: [
      { sourceId: 'lab5-key', pdfPage: 11, label: 'Lab 5 · p. 7 (Scale + Slope)' },
      { sourceId: 'lec-nov24', pdfPage: 13, label: 'Nov 24 Lecture · Slides 86–91 (Base Level)' },
      { sourceId: 'lec-nov19', pdfPage: 5, label: 'Nov 19 Lecture · Slides 37–42 (Richter Scale)' },
    ],
    solutionSteps: [
      'a) run = 0.50 in × 24,000 = 12,000 in ÷ 12 in/ft = 1,000 ft. % slope = (120 ft / 1,000 ft) × 100 = 12.0%.',
      'b) ° slope = invtan(120 / 1,000) = invtan(0.12) = 6.84° → 6.8°.',
      'c) Base level = the lowest level below which a stream cannot erode its valley.',
      'd) Each +1.0 step on the Richter Scale releases approximately 31× more energy.',
    ],
    expectedSummary: 'a) 12.0%  ·  b) 6.8°  ·  c) Lowest level a stream can erode  ·  d) ~31× more energy',
  },
];

// Official Lab Exam 2 Practice Questions Sheet (All 12 Professor Topics + Table 1 Cities!)
const PRACTICE_SHEET_QUESTIONS: ExamQuestion[] = [
  {
    id: 'p-q1',
    number: 1,
    topicId: 'koppen-classification',
    title: 'Practice Sheet Q1 — Key Out All 4 Table 1 Cities (Köppen)',
    points: 8,
    prompt:
      'Use Table 1 from LabExam2_PracticeSheet_II.pdf (Brownsville shown below; International Falls MAT 3.0°C / Jan -15.3°C / Jul 18.4°C / MAP 61.7 cm; Presque Isle MAT 5.1°C / Jan -11.2°C / Jul 19.3°C / MAP 91.0 cm; Paducah MAT 14.2°C / Jan 1.5°C / Aug 25.3°C / MAP 124.8 cm) to key out the exact-case 3-letter Köppen code for all 4 cities.',
    climateTable: {
      cityLabel: 'Brownsville, TX (Table 1 · City 4 of 4)',
      coords: '25° 54′ N, 97° 30′ W',
      temps: [16.2, 17.9, 20.7, 23.8, 26.9, 28.9, 29.4, 29.7, 27.7, 24.6, 20.8, 16.8, 23.6],
      precip: [3.2, 2.7, 3.1, 3.9, 6.7, 6.5, 5.2, 6.2, 15.0, 9.5, 4.6, 2.9, 69.5],
    },
    parts: [
      { id: 'ifalls', label: 'a) International Falls, MN (48°36′N, 93°25′W)', placeholder: 'Exact 3-letter code', points: 2, inputType: 'text' },
      { id: 'presque', label: 'b) Presque Isle, ME (46°41′N, 68°01′W)', placeholder: 'Exact 3-letter code', points: 2, inputType: 'text' },
      { id: 'paducah', label: 'c) Paducah, KY (37°05′N, 88°36′W)', placeholder: 'Exact 3-letter code', points: 2, inputType: 'text' },
      { id: 'brownsville', label: 'd) Brownsville, TX (25°54′N, 97°30′W)', placeholder: 'Exact 3-letter code', points: 2, inputType: 'text' },
    ],
    showWorkPrompt: 'Check exact capitalization (1st CAPS, 2nd/3rd lowercase for C & D) and verify Brownsville on Graph 1A (MAT 23.6°C, MAP 69.5 cm).',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Sheet · Q1' },
      { sourceId: 'practice-table1', pdfPage: 1, label: 'Practice Table 1 (4 Cities)' },
      { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
    ],
    solutionSteps: [
      'a) International Falls, MN: Humid (Graph 1B, 73% summer P, MAP 61.7 cm > ~34 cm); Jan -15.3°C (< -3°C → D); no dry winter (f); Jul 18.4°C (< 22°C, 5 mos ≥ 10°C → b) ⇒ Dfb.',
      'b) Presque Isle, ME: Humid (even P → Graph 1A, MAP 91.0 cm); Jan -11.2°C (< -3°C → D); no dry winter (f); Jul 19.3°C (< 22°C, 5 mos ≥ 10°C → b) ⇒ Dfb.',
      'c) Paducah, KY: Humid (MAP 124.8 cm); Jan 1.5°C (≥ -3°C and < 18°C → C); even P (f); Aug 25.3°C (≥ 22°C → a) ⇒ Cfa.',
      'd) Brownsville, TX: 62.6% high-sun → Graph 1A (boundary ~61 cm; MAP 69.5 cm → Humid); Jan 16.2°C (< 18°C, so NOT A! → C); no dry season (f); Aug 29.7°C (≥ 22°C → a) ⇒ Cfa.',
    ],
    expectedSummary: 'International Falls: Dfb · Presque Isle: Dfb · Paducah: Cfa · Brownsville: Cfa',
  },
  {
    id: 'p-q2',
    number: 2,
    topicId: 'soil-texture-consistence',
    title: 'Practice Sheet Q2 — Soil Hand-Specimen Color, Texture & Consistence',
    points: 5,
    prompt:
      'Mirroring Lab 7 and Practice Q2, examine a moist hand-specimen described as 10YR 4/2 (grayish brown), forms a long smooth 5 cm+ ribbon with no grit, and rolls easily into a 2 mm worm (very plastic). Answer the specimen questions below.',
    parts: [
      { id: 'texClass', label: 'a) Most likely textural class', placeholder: 'Select texture', points: 2, inputType: 'select', options: ['Clay', 'Sandy loam', 'Sand', 'Silt'] },
      { id: 'consist', label: 'b) Which consistence measure varies MOST across Lab 7 samples and predicts foundation sinking?', placeholder: 'Select measure', points: 2, inputType: 'select', options: ['Plasticity (worm test)', 'Rupture resistance (squish test)', 'Stickiness (squeeze & release)'] },
      { id: 'use', label: 'c) Best municipal land use for this specimen', placeholder: 'Select land use', points: 1, inputType: 'select', options: ['Hazardous waste / landfill liner (impermeable)', 'Urban park pavilion foundation', 'Community garden topsoil'] },
    ],
    showWorkPrompt: 'Explain how clay content links texture, plasticity, and low permeability.',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Sheet · Q2' },
      { sourceId: 'lab7-key', pdfPage: 9, label: 'Lab 7 · p. 4 (Consistence Q14–18)' },
    ],
    solutionSteps: [
      'a) Long smooth 5 cm+ ribbon with no grit and very plastic 2 mm worms = Clay (like Lab 7 Sample 1).',
      'b) Plasticity (worm test) varies most cleanly across samples and directly predicts foundation sinking/oozing when saturated.',
      'c) Impermeable clay is ideal as a hazardous waste / landfill liner to prevent contaminated leachate from reaching groundwater.',
    ],
    expectedSummary: 'a) Clay · b) Plasticity (worm test) · c) Hazardous waste liner',
  },
  {
    id: 'p-q3',
    number: 3,
    topicId: 'soil-texture-consistence',
    title: 'Practice Sheet Q3 — Exact Starred Soil Textural Triangle',
    points: 5,
    prompt:
      'Read the exact proportions of sand, silt, and clay for the star marked on Practice Sheet p. 1 (reproduced below). Make sure your three percentages sum to 100%.',
    triangleMarker: { sand: 20, silt: 40, clay: 40, label: 'Practice Sheet Q3 Star' },
    parts: [
      { id: 'sand', label: '% Sand', placeholder: 'Enter % sand', unitHint: '%', points: 1.5, inputType: 'number' },
      { id: 'silt', label: '% Silt', placeholder: 'Enter % silt', unitHint: '%', points: 1.5, inputType: 'number' },
      { id: 'clay', label: '% Clay', placeholder: 'Enter % clay', unitHint: '%', points: 2, inputType: 'number' },
    ],
    showWorkPrompt: 'Check angled tick directions: Clay = horizontal left, Silt = down-left right, Sand = up-left bottom. Sum must = 100%.',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Sheet · Q3 (Starred Triangle)' },
      { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Figure 1)' },
    ],
    solutionSteps: [
      '1. Follow horizontally left from the star to the % Clay axis → 40% Clay.',
      '2. Follow up-right parallel to the left edge to the % Silt axis → 40% Silt.',
      '3. Follow down-right parallel to the right edge to the % Sand axis → 20% Sand.',
      '4. Sum check: 20% + 40% + 40% = 100%.',
    ],
    expectedSummary: '20% Sand · 40% Silt · 40% Clay',
  },
  {
    id: 'p-q4',
    number: 4,
    topicId: 'soil-horizons-color',
    title: 'Practice Sheet Q4 — Munsell Soil Color Criteria (Hue, Chroma, Value)',
    points: 3,
    prompt:
      'Which aspect of soil color (Hue, Chroma, or Value) best represents each soil component listed on Practice Sheet Q4?',
    parts: [
      { id: 'ironType', label: 'a) Type of iron oxide minerals', placeholder: 'Select criterion', points: 1, inputType: 'select', options: ['Hue', 'Chroma', 'Value'] },
      { id: 'ironAmt', label: 'b) Amount (concentration) of iron oxide minerals', placeholder: 'Select criterion', points: 1, inputType: 'select', options: ['Hue', 'Chroma', 'Value'] },
      { id: 'humus', label: 'c) Organic matter / humus content', placeholder: 'Select criterion', points: 1, inputType: 'select', options: ['Hue', 'Chroma', 'Value'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Sheet · Q4' },
      { sourceId: 'lab7-key', pdfPage: 6, label: 'Lab 7 · p. 1 (Munsell Color)' },
    ],
    solutionSteps: [
      'a) Type of iron oxide minerals → Hue (the actual color page, e.g. 5YR vs. 10YR).',
      'b) Amount (concentration) of iron oxide minerals → Chroma (horizontal vividness/purity, e.g. /6 vs. /2).',
      'c) Organic matter / humus content → Value (vertical darkness/lightness; low Value = black/dark = rich humus).',
    ],
    expectedSummary: 'a) Hue · b) Chroma · c) Value',
  },
  {
    id: 'p-q5',
    number: 5,
    topicId: 'climate-biomes',
    title: 'Practice Sheet Q5 — Match All 6 Biomes to 2-Letter Köppen Classes',
    points: 6,
    prompt:
      'Match all 6 biomes from Practice Sheet Q5 to their most likely corresponding 2-letter Köppen climate class (Af, Df, BS, Cf, ET, BW).',
    parts: [
      { id: 'tundra', label: 'Tundra', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
      { id: 'grassland', label: 'Grassland', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
      { id: 'rainforest', label: 'Tropical Rainforest', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
      { id: 'desert', label: 'Desert', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
      { id: 'broadleaf', label: 'Broadleaf deciduous forest', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
      { id: 'boreal', label: 'Conifer / boreal forest', placeholder: 'Select code', points: 1, inputType: 'select', options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q5' },
      { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q15–Q23)' },
    ],
    solutionSteps: [
      'Tundra → ET · Grassland → BS · Tropical Rainforest → Af · Desert → BW · Broadleaf deciduous forest → Cf · Conifer/boreal forest → Df.',
    ],
    expectedSummary: 'Tundra=ET · Grassland=BS · Rainforest=Af · Desert=BW · Broadleaf=Cf · Boreal=Df',
  },
  {
    id: 'p-q6',
    number: 6,
    topicId: 'geologic-time-hazards',
    title: 'Practice Sheet Q6 — Law of Superposition & Cross-Cutting Order',
    points: 5,
    prompt:
      'Using the cross-section below (modeled on Pre-lab 8 Fig. 1), list all 5 geologic units from OLDEST to YOUNGEST, and state which principle places fault F last.',
    stratigraphyVariant: 'A',
    parts: [
      { id: 'order', label: 'a) List units from OLDEST to YOUNGEST (comma-separated)', placeholder: 'Enter 5 letters oldest → youngest', points: 3, inputType: 'text' },
      { id: 'principle', label: 'b) Which principle proves fault F is younger than intrusion Z?', placeholder: 'Select principle', points: 2, inputType: 'select', options: ['Law of Cross-Cutting Relationships', 'Law of Superposition', 'Altitude Zonation', 'Uniformitarianism'] },
    ],
    showWorkPrompt: 'Double-check direction requested: OLDEST → YOUNGEST (watch out if exam asks youngest → oldest!).',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q6' },
      { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Fig. 1 & Q11)' },
    ],
    solutionSteps: [
      '1. Superposition (bottom → top undisturbed beds): W (shale, oldest) → X (limestone) → Y (sandstone).',
      '2. Cross-Cutting Relationships: Basalt dike Z cuts W, X, and Y → younger than Y; Fault F offsets W, X, Y, AND Z → youngest.',
      '3. Oldest → Youngest: W, X, Y, Z, F.',
    ],
    expectedSummary: 'a) W, X, Y, Z, F · b) Law of Cross-Cutting Relationships',
  },
  {
    id: 'p-q7',
    number: 7,
    topicId: 'aerial-photo-interpretation',
    title: 'Practice Sheet Q7 — Differences Between Aerial Photographs & Maps',
    points: 4,
    prompt:
      'Know the differences between aerial photographs and maps (Lab 8 Q2). Identify two essential map features missing from standard aerial photos and verify the scale misconception.',
    parts: [
      { id: 'twoDiffs', label: 'a) Name TWO things maps have that aerial photographs lack', placeholder: 'Enter two map features', points: 3, inputType: 'text' },
      { id: 'scaleCheck', label: 'b) True or False: Aerial photographs have NO scale at all.', placeholder: 'Select', points: 1, inputType: 'select', options: ['False — air photos DO have a scale, just no clear printed scale bar/statement', 'True — air photos cannot be scaled'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q7' },
      { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Q2 Maps vs. Air Photos)' },
    ],
    solutionSteps: [
      'a) Maps include title, author, date, data source, explanation of symbols (legend), clear printed scale, north arrow, and contour lines for elevation—aerial photos lack these explicit labels.',
      'b) False: Aerial photographs DO have a scale (RF); you simply lack a printed scale statement and must calculate it.',
    ],
    expectedSummary: 'a) Any 2 of: contour lines, symbol legend, clear scale, north arrow, labels/title/date · b) False',
  },
  {
    id: 'p-q8',
    number: 8,
    topicId: 'aerial-photo-interpretation',
    title: 'Practice Sheet Q8 — 7 Useful Properties & Stereoscopes',
    points: 5,
    prompt:
      'Apply the 7 useful properties of aerial photographs and stereoscope rules from Labs 8 & 9.',
    parts: [
      { id: 'overlap', label: 'a) Approximate % overlap required along a flight line for 3-D stereovision', placeholder: 'Enter percentage', points: 1, inputType: 'text' },
      { id: 'timeShadow', label: 'b) North is at TOP and shadows point NW. Time of day + useful property?', placeholder: 'Enter time of day and useful property', points: 2, inputType: 'text' },
      { id: 'sedProp', label: 'c) Useful property revealing suspended river sediment & older weathered basalt', placeholder: 'Select property', points: 2, inputType: 'select', options: ['Tone', 'Pattern', 'Size', 'Shadow'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q8' },
      { sourceId: 'lab8-key', pdfPage: 7, label: 'Lab 8 · pp. 1–2 & 5–7' },
    ],
    solutionSteps: [
      'a) ~60% sequential flight-line overlap (viewed with pocket stereoscope for bound stereograms or mirror stereoscope for loose pairs).',
      'b) NW shadows place the sun in the SE sky → Mid-morning (property: Shadow).',
      'c) Tone: lighter gray river water = higher suspended sediment; lighter weathered basalt = older basalt.',
    ],
    expectedSummary: 'a) 60% · b) Mid-morning — Shadow · c) Tone',
  },
  {
    id: 'p-q9',
    number: 9,
    topicId: 'slope-gradient-knickpoints',
    title: 'Practice Sheet Q9 — Prelabs (Hazards), Knickpoints & Campus Fluvial Tour',
    points: 5,
    prompt:
      'Review Pre-labs 8 & 9 plus your Nov 19 & Nov 24 lecture slides to answer these Practice Sheet Q9 concepts.',
    parts: [
      { id: 'knickpoint', label: 'a) What is a (k)nickpoint?', placeholder: 'Define knickpoint', points: 1.5, inputType: 'text' },
      { id: 'campus', label: 'b) Where is a cutbank (armored with riprap) vs. floodplain flood-hazard evidence on UWEC campus?', placeholder: 'Name campus locations & flood-hazard evidence', points: 1.5, inputType: 'text' },
      { id: 'msh', label: 'c) Mt. St. Helens (May 18, 1980): which happened FIRST—landslide or lateral blast?', placeholder: 'Select', points: 1, inputType: 'select', options: ['Landslide', 'Lateral blast'] },
      { id: 'tsunami', label: 'd) What triggers a Seismic Sea Wave (Tsunami) like SE Asia 2004 / Japan 2011?', placeholder: 'Select', points: 1, inputType: 'select', options: ['Submarine earthquake displacing ocean water', 'Subtropical high pressure', 'River cutbank erosion'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q9' },
      { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slide 85 (Knickpoint)' },
      { sourceId: 'lab9-key', pdfPage: 1, label: 'Pre-lab 9 · pp. 1–2 (UWEC Campus)' },
    ],
    solutionSteps: [
      'a) (K)nickpoint (Nov 24 Slide 85) = an abrupt change in gradient along a stream’s longitudinal profile (such as rapids or a waterfall).',
      'b) UWEC south bank near the footbridge = cutbank (protected by riprap); north side upstream = point bar; McIntyre Library sits on the floodplain raised on pillars with windowless lower level as flood-hazard evidence.',
      'c) Landslide occurred first, depressurizing the volcano and triggering the northward lateral blast.',
      'd) Submarine earthquake displacing the seafloor/ocean water column.',
    ],
    expectedSummary: 'a) Abrupt gradient change · b) South bank riprap + McIntyre Library pillars · c) Landslide · d) Submarine earthquake',
  },
  {
    id: 'p-q10',
    number: 10,
    topicId: 'stream-discharge',
    title: 'Practice Sheet Q10 — Exact Professor Q = A·V = w·d·v Problems',
    points: 6,
    prompt:
      'Solve all three exact discharge calculations listed on Practice Sheet Q10 (include units!) plus the scaling check.',
    parts: [
      { id: 'q1', label: 'a) Find Q if W = 10 m, D = 0.4 m, V = 0.25 m/s (with units)', placeholder: 'Enter value with units (m³/s)', unitHint: 'm³/s', points: 1.5, inputType: 'text' },
      { id: 'q2', label: 'b) Find Q if W = 6 m, D = 3 m, V = 0.5 m/s (with units)', placeholder: 'Enter value with units (m³/s)', unitHint: 'm³/s', points: 1.5, inputType: 'text' },
      { id: 'v3', label: 'c) Find V if Q = 4 m³/s, D = 3 m, W = 3 m (round to 0.01, with units)', placeholder: 'Enter value with units (m/s)', unitHint: 'm/s', points: 2, inputType: 'text' },
      { id: 'scale', label: 'd) If W doubles while D and V stay constant, what happens to Q?', placeholder: 'Select', points: 1, inputType: 'select', options: ['Q doubles (2×)', 'Q is cut in half', 'Q stays the same', 'Q quadruples (4×)'] },
    ],
    showWorkPrompt: 'Remember parentheses on part (c): V = Q / (W × D) = 4 / (3 × 3).',
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q10' },
      { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q2–Q4)' },
    ],
    solutionSteps: [
      'a) Q = 10 m × 0.4 m × 0.25 m/s = 1.0 m³/s.',
      'b) Q = 6 m × 3 m × 0.5 m/s = 9.0 m³/s.',
      'c) V = Q / (W × D) = 4 m³/s ÷ (3 m × 3 m) = 4 / 9 = 0.44 m/s.',
      'd) Since Q = w · d · v is directly proportional to w, doubling W doubles Q.',
    ],
    expectedSummary: 'a) 1.0 m³/s · b) 9.0 m³/s · c) 0.44 m/s · d) Q doubles (2×)',
  },
  {
    id: 'p-q11',
    number: 11,
    topicId: 'flood-frequency',
    title: 'Practice Sheet Q11 — Flood Frequency Curve & Mean Annual Flood',
    points: 4,
    prompt:
      'Answer the exact flood-frequency concepts called out on Practice Sheet Q11 (Chippewa River at Durand, Lab 9 Section 3).',
    parts: [
      { id: 'meanRi', label: 'a) Theoretical Recurrence Interval (RI) of the Mean Annual Flood (years)', placeholder: 'Enter years (to 0.01)', unitHint: 'yrs', points: 1.5, inputType: 'text' },
      { id: 'pctP', label: 'b) Exceedance probability (%P) of a 20-year flood', placeholder: 'Enter percentage (%)', unitHint: '%', points: 1.5, inputType: 'text' },
      { id: 'riFormula', label: 'c) For an n = 96 year record, what is the estimated RI of the m = 1 largest flood?', placeholder: 'Enter years', unitHint: 'yrs', points: 1, inputType: 'text' },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q11' },
      { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · pp. 5–6 & Graph 1' },
    ],
    solutionSteps: [
      'a) Statistical theory: the Mean Annual Flood ALWAYS has RI = 2.33 years (~48,380 cfs at Durand).',
      'b) %P = (1 / RI) × 100 = (1 / 20) × 100 = 5.00% chance in any single water year.',
      'c) est. RI = (n + 1) / m = (96 + 1) / 1 = 97 years.',
    ],
    expectedSummary: 'a) 2.33 years · b) 5.00% · c) 97 years',
  },
  {
    id: 'p-q12',
    number: 12,
    topicId: 'fluvial-landforms',
    title: 'Practice Sheet Q12 — Aerial Stereo Fluvial Landforms',
    points: 4,
    prompt:
      'Match the exact aerial-stereo fluvial landforms listed on Practice Sheet Q12 to their diagnostic clues.',
    parts: [
      { id: 'terrace', label: 'a) Flat stepped benches above a river formed by rejuvenation & downcutting into an old floodplain', placeholder: 'Select landform', points: 1, inputType: 'select', options: ['Alluvial terraces', 'Point bars', 'Braided bars', 'Deltas'] },
      { id: 'braided', label: 'b) Multiple intertwining channels dividing & rejoining around bars due to excess sediment load', placeholder: 'Select landform', points: 1, inputType: 'select', options: ['Braided stream', 'Entrenched meander', 'Oxbow lake', 'Cutbank'] },
      { id: 'entrenched', label: 'c) Deep meandering canyon with NO wide floodplain (Colorado River vs. Tallahatchie River)', placeholder: 'Select landform', points: 1, inputType: 'select', options: ['Entrenched meanders (ungraded)', 'Graded alluvial floodplain meanders', 'Delta distributaries', 'Alluvial terrace'] },
      { id: 'oxbow', label: 'd) Dark-toned still crescent lake cut off from a lighter-gray muddy meandering river', placeholder: 'Select landform', points: 1, inputType: 'select', options: ['Oxbow lake', 'Cutbank', 'Knickpoint', 'Point bar'] },
    ],
    citations: [
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Sheet · Q12' },
      { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · pp. 3–4 (Q5–Q10)' },
    ],
    solutionSteps: [
      'a) Alluvial terraces = abandoned floodplains left elevated after rejuvenation & downcutting.',
      'b) Braided stream = excess sediment load (or reduced discharge) splits flow around bars.',
      'c) Entrenched meanders (ungraded stream) = downcutting in a steep canyon with no floodplain.',
      'd) Oxbow lake = cutoff meander (still water settles out sediment → dark tone vs. light-gray muddy river).',
    ],
    expectedSummary: 'a) Alluvial terraces · b) Braided stream · c) Entrenched meanders · d) Oxbow lake',
  },
];

export function getExamQuestions(variantId: 'A' | 'B' | 'P'): ExamQuestion[] {
  if (variantId === 'P') return PRACTICE_SHEET_QUESTIONS;
  return variantId === 'A' ? VARIANT_A_QUESTIONS : VARIANT_B_QUESTIONS;
}

export function createPracticeExamAttempt(
  variantId: 'A' | 'B' | 'P',
  mode: 'study' | 'timed' = 'study',
): PracticeExamAttempt {
  const qs = getExamQuestions(variantId);
  const responses: Record<string, StudentQuestionResponse> = {};
  for (const q of qs) {
    responses[q.id] = { partAnswers: {}, workText: '', photoDataUrls: [] };
  }
  return {
    id: `exam-${variantId}-${Date.now()}`,
    variantId,
    mode,
    title:
      variantId === 'P'
        ? 'GEOG 104 Lab Exam 2 — Official Practice Sheet Quiz (All 12 Qs)'
        : `GEOG 104 Lab Exam 2 — Practice Exam (Form ${variantId})`,
    startedAt: Date.now(),
    durationMinutes: 50,
    remainingSeconds: 50 * 60,
    currentQuestionIndex: 0,
    status: 'in_progress',
    responses,
  };
}

function parseFirstNumber(s: string): number | null {
  const m = s.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function hasUnit(s: string, kind: 'discharge' | 'velocity' | 'length'): boolean {
  const lower = s.toLowerCase();
  if (kind === 'discharge') return /m\^?3\/s|m³\/s|cfs|ft\^?3\/s|ft³\/s|cubic/.test(lower);
  if (kind === 'velocity') return /m\/s|ft\/s|meters?\s*per\s*sec/.test(lower);
  return /\bm\b|meter/.test(lower) && !/m\/s|m\^?3|m³/.test(lower);
}

function findWorkErrorLine(workText: string, patterns: RegExp[]): string | undefined {
  if (!workText.trim()) return undefined;
  const lines = workText.split('\n').map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    if (patterns.some((p) => p.test(lines[i]))) {
      return `Line ${i + 1}: "${lines[i]}"`;
    }
  }
  return `Your work: "${lines[0]}"`;
}

function gradeNumericWithUnits(
  raw: string,
  expectedVal: number,
  tolerance: number,
  expectedLabel: string,
  unitKind: 'discharge' | 'velocity' | 'length',
  points: number,
  label: string,
  partId: string,
  workText: string,
  formulaHint: string,
  wrongSetupVal?: number,
): GradedPartResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      partId,
      label,
      studentAnswer: '(blank)',
      expectedAnswer: expectedLabel,
      pointsEarned: 0,
      pointsPossible: points,
      status: 'incorrect',
      mistakeType: 'ran out of time',
      missedStep: 'No answer entered.',
      whyWrong: 'Left blank before submitting.',
      correctStep: formulaHint,
    };
  }
  const num = parseFirstNumber(trimmed);
  if (num === null) {
    return {
      partId,
      label,
      studentAnswer: trimmed,
      expectedAnswer: expectedLabel,
      pointsEarned: 0,
      pointsPossible: points,
      status: 'incorrect',
      mistakeType: 'setup error',
      missedStep: `Entered "${trimmed}" without a numeric value.`,
      whyWrong: 'Could not read a numeric result.',
      correctStep: formulaHint,
    };
  }
  const valueMatches = Math.abs(num - expectedVal) <= tolerance;
  const unitOk = hasUnit(trimmed, unitKind);

  if (valueMatches && unitOk) {
    return {
      partId,
      label,
      studentAnswer: trimmed,
      expectedAnswer: expectedLabel,
      pointsEarned: points,
      pointsPossible: points,
      status: 'correct',
    };
  }
  if (valueMatches && !unitOk) {
    return {
      partId,
      label,
      studentAnswer: trimmed,
      expectedAnswer: expectedLabel,
      pointsEarned: Math.round(points * 0.75 * 10) / 10,
      pointsPossible: points,
      status: 'partial',
      mistakeType: 'units error',
      missedStep: `Numeric value (${num}) is right, but units are missing or wrong.`,
      whyWrong: `Lab 9 deducts credit when proper units (${unitKind === 'discharge' ? 'm³/s' : unitKind === 'velocity' ? 'm/s' : 'm'}) are missing or mismatched.`,
      correctStep: `Write ${expectedLabel}.`,
    };
  }
  if (wrongSetupVal !== undefined && Math.abs(num - wrongSetupVal) <= Math.max(0.2, wrongSetupVal * 0.08)) {
    const lineNote = findWorkErrorLine(workText, [/\*/, /\//, /=/]);
    return {
      partId,
      label,
      studentAnswer: trimmed,
      expectedAnswer: expectedLabel,
      pointsEarned: Math.round(points * 0.25 * 10) / 10,
      pointsPossible: points,
      status: 'partial',
      mistakeType: 'setup error',
      missedStep: lineNote ?? `Result ${num} matches missing parentheses or inverted algebra.`,
      whyWrong: 'Divided by only one term and multiplied by the other (missing parentheses around denominator).',
      correctStep: formulaHint,
    };
  }
  const lineNote = findWorkErrorLine(workText, [/=/, /\//, /\*/]);
  return {
    partId,
    label,
    studentAnswer: trimmed,
    expectedAnswer: expectedLabel,
    pointsEarned: 0,
    pointsPossible: points,
    status: 'incorrect',
    mistakeType: 'math error',
    missedStep: lineNote ?? `Calculated ${num} instead of ${expectedVal}.`,
    whyWrong: `Arithmetic or formula substitution produced ${num} instead of ${expectedVal}.`,
    correctStep: formulaHint,
  };
}

export function gradePracticeExam(attempt: PracticeExamAttempt): PracticeExamAttempt {
  const qs = getExamQuestions(attempt.variantId);
  const questionResults: GradedQuestionResult[] = [];
  let totalEarned = 0;
  let totalPossible = 0;

  for (const q of qs) {
    const resp = attempt.responses[q.id] ?? { partAnswers: {}, workText: '', photoDataUrls: [] };
    const ans = resp.partAnswers;
    const work = resp.workText ?? '';
    const partResults: GradedPartResult[] = [];
    const hasPhoto = resp.photoDataUrls.length > 0;
    const allBlank = q.parts.every((p) => !(ans[p.id] ?? '').trim());

    if (q.id === 'a-q1' || q.id === 'b-q1') {
      const expectedCode = q.id === 'a-q1' ? 'Dfb' : 'Dfa';
      const expectedName = q.id === 'a-q1' ? 'Humid continental, mild summers' : 'Humid continental, hot summers';
      const rawCode = (ans.letters ?? '').trim();
      const rawName = (ans.name ?? '').trim();

      if (!rawCode) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: '(blank)',
          expectedAnswer: expectedCode,
          pointsEarned: 0,
          pointsPossible: 3,
          status: 'incorrect',
          mistakeType: 'ran out of time',
          missedStep: 'No climate letters entered.',
          whyWrong: 'Left blank.',
          correctStep: `Walk flowchart: not E → Graph 1B (humid) → coldest < -3°C (D) → no dry winter (f) → ${expectedCode}.`,
        });
      } else if (rawCode === expectedCode) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 3,
          pointsPossible: 3,
          status: 'correct',
        });
      } else if (rawCode.toLowerCase() === expectedCode.toLowerCase()) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 2,
          pointsPossible: 3,
          status: 'partial',
          mistakeType: 'concept error',
          missedStep: `Letter casing "${rawCode}" does not match Köppen convention.`,
          whyWrong: 'Lab 6 explicitly requires proper uppercase/lowercase designators (1st letter capitalized; 2nd/3rd lowercase for D climates).',
          correctStep: `Write "${expectedCode}" with exact casing.`,
        });
      } else if (rawCode.startsWith('Df')) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 2,
          pointsPossible: 3,
          status: 'partial',
          mistakeType: 'concept error',
          missedStep: `3rd letter "${rawCode[2] ?? ''}" missed the hottest-month ≥ 22°C threshold.`,
          whyWrong:
            q.id === 'a-q1'
              ? 'Fargo’s hottest month is 21.6°C (< 22°C), with 5 months ≥ 10°C → b, not a.'
              : 'Omaha’s hottest month is 25.1°C (≥ 22°C) → a, not b.',
          correctStep: `Use ${expectedCode}.`,
        });
      } else if (rawCode.toUpperCase().startsWith('B')) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 0.5,
          pointsPossible: 3,
          status: 'partial',
          mistakeType: 'setup error',
          missedStep: findWorkErrorLine(work, [/graph/i, /70%/, /B/]) ?? `Classified as "${rawCode}" on Graph 1.`,
          whyWrong: 'MAP exceeds the Graph 1B BS/Humid threshold, so this station is humid (D), not a B climate.',
          correctStep: `Compare MAP against Graph 1B boundary → humid → ${expectedCode}.`,
        });
      } else {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 0,
          pointsPossible: 3,
          status: 'incorrect',
          mistakeType: 'concept error',
          missedStep: `Selected "${rawCode}" instead of ${expectedCode}.`,
          whyWrong: 'Coldest monthly temperature is below -3°C and station is humid → D climate.',
          correctStep: `Follow flowchart step-by-step to ${expectedCode}.`,
        });
      }

      const nameOk =
        /humid\s+continental/i.test(rawName) &&
        (q.id === 'a-q1' ? /mild|cool|warm/i.test(rawName) : /hot/i.test(rawName));
      const namePartial = /humid\s+continental/i.test(rawName);
      partResults.push({
        partId: 'name',
        label: 'Climate Name',
        studentAnswer: rawName || '(blank)',
        expectedAnswer: expectedName,
        pointsEarned: nameOk ? 2 : namePartial ? 1 : 0,
        pointsPossible: 2,
        status: nameOk ? 'correct' : namePartial ? 'partial' : 'incorrect',
        mistakeType: !rawName ? 'ran out of time' : nameOk ? undefined : 'concept error',
        missedStep: nameOk ? undefined : namePartial ? 'Missing summer modifier (mild vs. hot summers).' : 'Incorrect climate name.',
        whyWrong: nameOk ? undefined : `Full Goode’s Atlas name for ${expectedCode} is "${expectedName}".`,
        correctStep: nameOk ? undefined : `Write "${expectedName}".`,
      });
    } else if (q.id === 'a-q2' || q.id === 'b-q2') {
      const expectedCode = q.id === 'a-q2' ? 'Csa' : 'BWk';
      const expectedName = q.id === 'a-q2' ? 'Mediterranean, dry summer' : 'Arid, MAT < 18°C';
      const rawCode = (ans.letters ?? '').trim();
      const rawName = (ans.name ?? '').trim();

      if (!rawCode) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: '(blank)',
          expectedAnswer: expectedCode,
          pointsEarned: 0,
          pointsPossible: 3,
          status: 'incorrect',
          mistakeType: 'ran out of time',
          missedStep: 'No climate letters entered.',
          whyWrong: 'Left blank.',
          correctStep: `Invert seasons for Southern Hemisphere → ${expectedCode}.`,
        });
      } else if (rawCode === expectedCode) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 3,
          pointsPossible: 3,
          status: 'correct',
        });
      } else if (q.id === 'a-q2' && /^Cw/i.test(rawCode)) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 1.5,
          pointsPossible: 3,
          status: 'partial',
          mistakeType: 'concept error',
          missedStep: 'Treated Oct–Mar as winter instead of Southern Hemisphere summer.',
          whyWrong: 'Perth is at 31°57′S! Oct–Mar are the high-sun SUMMER months, so dry Jan (1.0 cm) is a dry summer (Cs), not a dry winter (Cw).',
          correctStep: 'In the Southern Hemisphere, Oct–Mar = summer and Apr–Sep = winter → Csa.',
        });
      } else if (q.id === 'b-q2' && /^BWh$/i.test(rawCode)) {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: 2,
          pointsPossible: 3,
          status: 'partial',
          mistakeType: 'concept error',
          missedStep: 'Used h (MAT ≥ 18°C) instead of k (MAT < 18°C).',
          whyWrong: 'Mendoza has MAT = 16.5°C, which is < 18°C → BWk.',
          correctStep: 'Check MAT < 18°C → YES → BWk.',
        });
      } else {
        partResults.push({
          partId: 'letters',
          label: 'Climate Letters',
          studentAnswer: rawCode,
          expectedAnswer: expectedCode,
          pointsEarned: rawCode[0]?.toUpperCase() === expectedCode[0] ? 1 : 0,
          pointsPossible: 3,
          status: rawCode[0]?.toUpperCase() === expectedCode[0] ? 'partial' : 'incorrect',
          mistakeType: 'concept error',
          missedStep: `Entered "${rawCode}" instead of ${expectedCode}.`,
          whyWrong: 'Check Southern Hemisphere high-sun (Oct–Mar) vs. low-sun (Apr–Sep) before applying Graph 1 and dry-season ratios.',
          correctStep: `Walk flowchart carefully to ${expectedCode}.`,
        });
      }

      const nameOk =
        q.id === 'a-q2'
          ? /mediterranean/i.test(rawName)
          : /(arid|desert)/i.test(rawName) && /(18|below|<|cold|cool)/i.test(rawName);
      partResults.push({
        partId: 'name',
        label: 'Climate Name',
        studentAnswer: rawName || '(blank)',
        expectedAnswer: expectedName,
        pointsEarned: nameOk ? 2 : rawName && /arid|dry/i.test(rawName) ? 1 : 0,
        pointsPossible: 2,
        status: nameOk ? 'correct' : rawName && /arid|dry/i.test(rawName) ? 'partial' : 'incorrect',
        mistakeType: !rawName ? 'ran out of time' : nameOk ? undefined : 'concept error',
        missedStep: nameOk ? undefined : `Expected "${expectedName}".`,
        whyWrong: nameOk ? undefined : `Full climate name for ${expectedCode} is "${expectedName}".`,
        correctStep: nameOk ? undefined : `Write "${expectedName}".`,
      });
    } else if (q.id === 'a-q3' || q.id === 'b-q3') {
      const m = q.triangleMarker!;
      const expClass = q.id === 'a-q3' ? 'Silt loam' : 'Sandy clay loam';
      const expWater = q.id === 'a-q3' ? 'Silt' : 'Sand';
      const checks: [string, string, number][] = [
        ['sand', '% Sand', m.sand],
        ['silt', '% Silt', m.silt],
        ['clay', '% Clay', m.clay],
      ];
      let sumUser = 0;
      let validNums = 0;
      for (const [pid, lbl, exp] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const num = parseFirstNumber(raw);
        if (num !== null) {
          sumUser += num;
          validNums++;
        }
        const ok = num !== null && Math.abs(num - exp) <= 3;
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: `${exp}%`,
          pointsEarned: ok ? 1 : 0,
          pointsPossible: 1,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'setup error',
          missedStep: ok ? undefined : `Read ${raw || '(blank)'} instead of ${exp}%.`,
          whyWrong: ok
            ? undefined
            : 'Trace along the axis tick direction (% Clay horizontal, % Sand parallel to right edge, % Silt parallel to left edge).',
          correctStep: ok ? undefined : `${lbl} = ${exp}%.`,
        });
      }
      if (validNums === 3 && Math.abs(sumUser - 100) > 2) {
        for (const pr of partResults) {
          if (pr.status === 'incorrect') {
            pr.whyWrong = `Your three readings sum to ${sumUser}% instead of 100%—always verify Sand + Silt + Clay = 100%.`;
          }
        }
      }
      const rawClass = (ans.class ?? '').trim();
      const classOk = rawClass.toLowerCase().includes(expClass.toLowerCase());
      partResults.push({
        partId: 'class',
        label: 'Textural Class',
        studentAnswer: rawClass || '(blank)',
        expectedAnswer: expClass,
        pointsEarned: classOk ? 1 : 0,
        pointsPossible: 1,
        status: classOk ? 'correct' : 'incorrect',
        mistakeType: !rawClass ? 'ran out of time' : classOk ? undefined : 'concept error',
        missedStep: classOk ? undefined : `Wrote "${rawClass || '(blank)'}" instead of ${expClass}.`,
        whyWrong: classOk ? undefined : `${m.sand}% sand, ${m.silt}% silt, ${m.clay}% clay falls inside ${expClass}.`,
        correctStep: classOk ? undefined : `Textural class = ${expClass}.`,
      });
      const rawWater = (ans.waterProp ?? '').trim();
      const waterOk = rawWater.toLowerCase() === expWater.toLowerCase();
      partResults.push({
        partId: 'waterProp',
        label: q.parts[4].label,
        studentAnswer: rawWater || '(blank)',
        expectedAnswer: expWater,
        pointsEarned: waterOk ? 1 : 0,
        pointsPossible: 1,
        status: waterOk ? 'correct' : 'incorrect',
        mistakeType: !rawWater ? 'ran out of time' : waterOk ? undefined : 'concept error',
        missedStep: waterOk ? undefined : `Selected "${rawWater || '(blank)'}" instead of ${expWater}.`,
        whyWrong: waterOk
          ? undefined
          : q.id === 'a-q3'
            ? 'Clay stores the most total water, but capillary tension holds it tightly—Silt stores the most PLANT-AVAILABLE water.'
            : 'Sand has the largest, best-connected pore spaces, making it the most permeable.',
        correctStep: waterOk ? undefined : `Answer: ${expWater}.`,
      });
    } else if (q.id === 'a-q4') {
      const h = (ans.humusSite ?? '').trim();
      const hasSiteA = /site\s*a|\ba\b/i.test(h);
      const hasValue = /value/i.test(h);
      partResults.push({
        partId: 'humusSite',
        label: 'Most humus site & Munsell criterion',
        studentAnswer: h || '(blank)',
        expectedAnswer: 'Site A — Value',
        pointsEarned: hasSiteA && hasValue ? 2 : hasSiteA || hasValue ? 1 : 0,
        pointsPossible: 2,
        status: hasSiteA && hasValue ? 'correct' : hasSiteA || hasValue ? 'partial' : 'incorrect',
        mistakeType: !h ? 'ran out of time' : hasSiteA && hasValue ? undefined : 'concept error',
        missedStep:
          hasSiteA && hasValue
            ? undefined
            : !hasSiteA && hasValue
              ? 'Identified Value correctly, but missed Site A (lowest Value = 2).'
              : hasSiteA && !hasValue
                ? 'Picked Site A correctly, but missed naming Value as the criterion.'
                : 'Did not identify Site A or Value.',
        whyWrong: hasSiteA && hasValue ? undefined : 'Lowest Value (2 in 10YR 2/1, Black) indicates the highest humus content.',
        correctStep: hasSiteA && hasValue ? undefined : 'Write "Site A — Value".',
      });
      const ic = (ans.ironCriterion ?? '').trim();
      const icOk = /^chroma$/i.test(ic);
      partResults.push({
        partId: 'ironCriterion',
        label: 'Criterion for amount of iron oxides',
        studentAnswer: ic || '(blank)',
        expectedAnswer: 'Chroma',
        pointsEarned: icOk ? 1 : 0,
        pointsPossible: 1,
        status: icOk ? 'correct' : 'incorrect',
        mistakeType: !ic ? 'ran out of time' : icOk ? undefined : 'concept error',
        missedStep: icOk ? undefined : `Picked "${ic || '(blank)'}" instead of Chroma.`,
        whyWrong: icOk ? undefined : 'Hue = type of iron oxide; Chroma = concentration/amount of iron oxides; Value = humus.',
        correctStep: icOk ? undefined : 'Select Chroma.',
      });
      const ws = (ans.wasteSite ?? '').trim();
      const wsOk = /site\s*c/i.test(ws);
      partResults.push({
        partId: 'wasteSite',
        label: 'Best site for hazardous waste',
        studentAnswer: ws || '(blank)',
        expectedAnswer: 'Site C',
        pointsEarned: wsOk ? 2 : 0,
        pointsPossible: 2,
        status: wsOk ? 'correct' : 'incorrect',
        mistakeType: !ws ? 'ran out of time' : wsOk ? undefined : 'concept error',
        missedStep: wsOk ? undefined : `Chose "${ws || '(blank)'}" instead of Site C.`,
        whyWrong: wsOk ? undefined : 'Hazardous waste requires the most clayey, least permeable soil (aquiclude) to block leachate from reaching groundwater.',
        correctStep: wsOk ? undefined : 'Select Site C (Silty clay, least permeable).',
      });
    } else if (q.id === 'a-q5') {
      const pairs: [string, string, string][] = [
        ['boreal', 'Conifer / Boreal forest', 'Df'],
        ['grassland', 'Temperate grassland', 'BS'],
        ['tundra', 'Arctic tundra', 'ET'],
      ];
      for (const [pid, lbl, exp] of pairs) {
        const raw = (ans[pid] ?? '').trim();
        const ok = raw.toLowerCase() === exp.toLowerCase();
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: ok ? 1 : 0,
          pointsPossible: 1,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'concept error',
          missedStep: ok ? undefined : `Matched ${lbl} to "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: ok ? undefined : `Practice Q5 & Lab 6 pair ${lbl} with ${exp}.`,
          correctStep: ok ? undefined : `Select ${exp}.`,
        });
      }
      const mc = (ans.medControl ?? '').trim();
      const mcOk = /subtropical\s*high|descending\s*air|high\s*pressure/i.test(mc);
      partResults.push({
        partId: 'medControl',
        label: 'Coastal California / Baja drying control',
        studentAnswer: mc || '(blank)',
        expectedAnswer: 'Subtropical High Pressure (descending air)',
        pointsEarned: mcOk ? 2 : 0,
        pointsPossible: 2,
        status: mcOk ? 'correct' : 'incorrect',
        mistakeType: !mc ? 'ran out of time' : mcOk ? undefined : 'concept error',
        missedStep: mcOk ? undefined : 'Did not identify Subtropical High Pressure / descending air.',
        whyWrong: mcOk ? undefined : 'Lab 6 Q20 specifically identifies Subtropical High Pressure (descending air) as the controlling factor.',
        correctStep: mcOk ? undefined : 'State "Subtropical High Pressure (descending air)".',
      });
    } else if (q.id === 'a-q6' || q.id === 'b-q6') {
      const isA = q.id === 'a-q6';
      partResults.push(
        gradeNumericWithUnits(
          ans.qVal ?? '',
          isA ? 10.1 : 6.3,
          0.11,
          isA ? '10.1 m³/s' : '6.3 m³/s',
          'discharge',
          2,
          'a) Discharge Q',
          'qVal',
          work,
          isA ? 'Q = 14.0 m × 1.6 m × 0.45 m/s = 10.08 → 10.1 m³/s' : 'Q = 9.0 m × 2.0 m × 0.35 m/s = 6.3 m³/s',
        ),
      );
      partResults.push(
        gradeNumericWithUnits(
          ans.newV ?? '',
          isA ? 0.75 : 0.53,
          0.02,
          isA ? '0.75 m/s' : '0.53 m/s',
          'velocity',
          2,
          'b) New velocity V',
          'newV',
          work,
          isA ? 'v = 10.1 / (8.4 × 1.6) = 0.75 m/s' : 'v = 6.3 / (6.0 × 2.0) = 0.525 → 0.53 m/s',
          isA ? 1.92 : 2.1, // if student typed Q / w * d without parentheses!
        ),
      );
      partResults.push(
        gradeNumericWithUnits(
          ans.newD ?? '',
          isA ? 0.6 : 0.5,
          0.06,
          isA ? '0.6 m' : '0.5 m',
          'length',
          2,
          'c) New depth D',
          'newD',
          work,
          isA ? 'd = 10.1 / (14.0 × 1.2) = 0.6 m' : 'd = 6.3 / (9.0 × 1.4) = 0.5 m',
          isA ? 0.87 : 0.98,
        ),
      );
    } else if (q.id === 'a-q7') {
      const g = (ans.gradedType ?? '').trim();
      const gOk = /^ungraded$/i.test(g);
      partResults.push({
        partId: 'gradedType',
        label: 'Steep canyon stream type',
        studentAnswer: g || '(blank)',
        expectedAnswer: 'Ungraded',
        pointsEarned: gOk ? 1 : 0,
        pointsPossible: 1,
        status: gOk ? 'correct' : 'incorrect',
        mistakeType: !g ? 'ran out of time' : gOk ? undefined : 'concept error',
        missedStep: gOk ? undefined : `Selected "${g || '(blank)'}" instead of Ungraded.`,
        whyWrong: gOk ? undefined : 'Ungraded streams have excess power and actively downcut canyons without floodplains.',
        correctStep: gOk ? undefined : 'Select Ungraded.',
      });
      const tc = (ans.terraceCause ?? '').trim();
      const tcOk = /rejuvenat|downcut|incis|entrench/i.test(tc);
      partResults.push({
        partId: 'terraceCause',
        label: 'Alluvial terrace formation',
        studentAnswer: tc || '(blank)',
        expectedAnswer: 'Stream rejuvenation and downcutting/incision into former floodplain',
        pointsEarned: tcOk ? 1 : 0,
        pointsPossible: 1,
        status: tcOk ? 'correct' : 'incorrect',
        mistakeType: !tc ? 'ran out of time' : tcOk ? undefined : 'concept error',
        missedStep: tcOk ? undefined : 'Missing rejuvenation / downcutting mechanism.',
        whyWrong: tcOk ? undefined : 'Terraces are abandoned floodplains left behind when a rejuvenated stream downcuts into its floodplain.',
        correctStep: tcOk ? undefined : 'Explain stream rejuvenation (excess power) + downcutting/incision.',
      });
      const bc = (ans.braidedCause ?? '').trim();
      const bcOk = /excess\s*sediment|sediment\s*load|reduc.*discharge|too\s*much\s*sediment/i.test(bc);
      partResults.push({
        partId: 'braidedCause',
        label: 'Braided stream cause',
        studentAnswer: bc || '(blank)',
        expectedAnswer: 'Excess sediment load (or reduced discharge)',
        pointsEarned: bcOk ? 1 : 0,
        pointsPossible: 1,
        status: bcOk ? 'correct' : 'incorrect',
        mistakeType: !bc ? 'ran out of time' : bcOk ? undefined : 'concept error',
        missedStep: bcOk ? undefined : 'Missing excess sediment load / reduced discharge.',
        whyWrong: bcOk ? undefined : 'Braiding occurs when sediment load exceeds transporting ability (or discharge drops).',
        correctStep: bcOk ? undefined : 'State excess sediment load or reduced discharge.',
      });
      const rb = (ans.riprapBank ?? '').trim();
      const rbOk = /^cutbank$/i.test(rb);
      partResults.push({
        partId: 'riprapBank',
        label: 'UWEC south bank riprap feature',
        studentAnswer: rb || '(blank)',
        expectedAnswer: 'Cutbank',
        pointsEarned: rbOk ? 1 : 0,
        pointsPossible: 1,
        status: rbOk ? 'correct' : 'incorrect',
        mistakeType: !rb ? 'ran out of time' : rbOk ? undefined : 'concept error',
        missedStep: rbOk ? undefined : `Selected "${rb || '(blank)'}" instead of Cutbank.`,
        whyWrong: rbOk ? undefined : 'The outside bend eroding toward main campus is a cutbank (point bar is the depositional inside bend across the river).',
        correctStep: rbOk ? undefined : 'Select Cutbank.',
      });
    } else if (q.id === 'a-q8' || q.id === 'b-q8') {
      const isA = q.id === 'a-q8';
      const expRi = isA ? 20 : 25;
      const expPct = isA ? 5 : 4;
      const expCount = isA ? 12 : 5;

      const riNum = parseFirstNumber(ans.ri ?? '');
      const riOk = riNum !== null && Math.abs(riNum - expRi) <= 0.25;
      partResults.push({
        partId: 'ri',
        label: 'a) Estimated RI',
        studentAnswer: (ans.ri ?? '').trim() || '(blank)',
        expectedAnswer: `${expRi} yrs`,
        pointsEarned: riOk ? 1.5 : 0,
        pointsPossible: 1.5,
        status: riOk ? 'correct' : 'incorrect',
        mistakeType: !(ans.ri ?? '').trim() ? 'ran out of time' : riOk ? undefined : 'setup error',
        missedStep: riOk ? undefined : `Got "${(ans.ri ?? '').trim() || '(blank)'}" instead of ${expRi} yrs.`,
        whyWrong: riOk ? undefined : 'Remember RI = (n + 1) / m (add 1 to n before dividing by rank m).',
        correctStep: riOk ? undefined : isA ? 'RI = (79 + 1) / 4 = 20 yrs.' : 'RI = (49 + 1) / 2 = 25 yrs.',
      });

      const pctNum = parseFirstNumber(ans.pctP ?? '');
      const pctOk = pctNum !== null && Math.abs(pctNum - expPct) <= 0.05;
      const forgot100 = pctNum !== null && Math.abs(pctNum - expPct / 100) <= 0.005;
      partResults.push({
        partId: 'pctP',
        label: 'b) Exceedance probability (%P)',
        studentAnswer: (ans.pctP ?? '').trim() || '(blank)',
        expectedAnswer: `${expPct.toFixed(2)}%`,
        pointsEarned: pctOk ? 1.5 : forgot100 ? 0.75 : 0,
        pointsPossible: 1.5,
        status: pctOk ? 'correct' : forgot100 ? 'partial' : 'incorrect',
        mistakeType: !(ans.pctP ?? '').trim()
          ? 'ran out of time'
          : pctOk
            ? undefined
            : forgot100
              ? 'units error'
              : 'math error',
        missedStep: pctOk
          ? undefined
          : forgot100
            ? `Wrote decimal (${pctNum}) without multiplying by 100 for percent.`
            : `Got "${(ans.pctP ?? '').trim() || '(blank)'}" instead of ${expPct.toFixed(2)}%.`,
        whyWrong: pctOk ? undefined : 'Formula is %P = (1 / RI) × 100.',
        correctStep: pctOk ? undefined : `%P = (1 / ${expRi}) × 100 = ${expPct.toFixed(2)}%.`,
      });

      const meanNum = parseFirstNumber(ans.meanRi ?? '');
      const meanOk = meanNum !== null && Math.abs(meanNum - 2.33) <= 0.03;
      partResults.push({
        partId: 'meanRi',
        label: 'c) Mean annual flood RI',
        studentAnswer: (ans.meanRi ?? '').trim() || '(blank)',
        expectedAnswer: '2.33 yrs',
        pointsEarned: meanOk ? 1 : 0,
        pointsPossible: 1,
        status: meanOk ? 'correct' : 'incorrect',
        mistakeType: !(ans.meanRi ?? '').trim() ? 'ran out of time' : meanOk ? undefined : 'concept error',
        missedStep: meanOk ? undefined : `Entered "${(ans.meanRi ?? '').trim() || '(blank)'}" instead of 2.33 yrs.`,
        whyWrong: meanOk ? undefined : 'Statistical theory (Lab 9 Q15 & Practice Q11) puts the mean annual flood at RI = 2.33 years.',
        correctStep: meanOk ? undefined : 'Write 2.33 years.',
      });

      const cntNum = parseFirstNumber(ans.expected30 ?? '');
      const cntOk = cntNum !== null && Math.abs(cntNum - expCount) <= 0.5;
      partResults.push({
        partId: 'expected30',
        label: 'd) Expected overtoppings',
        studentAnswer: (ans.expected30 ?? '').trim() || '(blank)',
        expectedAnswer: `${expCount} times`,
        pointsEarned: cntOk ? 1 : 0,
        pointsPossible: 1,
        status: cntOk ? 'correct' : 'incorrect',
        mistakeType: !(ans.expected30 ?? '').trim() ? 'ran out of time' : cntOk ? undefined : 'math error',
        missedStep: cntOk ? undefined : `Calculated "${(ans.expected30 ?? '').trim() || '(blank)'}" instead of ${expCount}.`,
        whyWrong: cntOk ? undefined : 'Divide total time span by RI: T / RI.',
        correctStep: cntOk ? undefined : isA ? '30 yrs / 2.5 yrs = 12 times.' : '20 yrs / 4.0 yrs = 5 times.',
      });
    } else if (q.id === 'a-q9' || q.id === 'b-q9') {
      const isA = q.id === 'a-q9';
      const expectedSeq = isA ? ['W', 'X', 'Y', 'Z', 'F'] : ['J', 'L', 'K', 'M', 'F'];
      const rawOrder = (ans.order ?? '').trim();
      const letters = rawOrder.toUpperCase().replace(/[^A-Z]/g, '').split('');
      const exactMatch = letters.join('') === expectedSeq.join('');
      const reversedMatch = letters.join('') === [...expectedSeq].reverse().join('');
      const bTrapMatch = !isA && letters.join('') === 'JLMKF';

      partResults.push({
        partId: 'order',
        label: 'a) Geologic order (Oldest → Youngest)',
        studentAnswer: rawOrder || '(blank)',
        expectedAnswer: expectedSeq.join(', '),
        pointsEarned: exactMatch ? 3 : reversedMatch || bTrapMatch ? 1.5 : 0,
        pointsPossible: 3,
        status: exactMatch ? 'correct' : reversedMatch || bTrapMatch ? 'partial' : 'incorrect',
        mistakeType: !rawOrder ? 'ran out of time' : exactMatch ? undefined : 'concept error',
        missedStep: exactMatch
          ? undefined
          : reversedMatch
            ? 'Listed YOUNGEST → OLDEST instead of OLDEST → YOUNGEST.'
            : bTrapMatch
              ? 'Placed basalt K after sandstone M, but K stops cleanly below M.'
              : `Order "${rawOrder || '(blank)'}" does not match Superposition + Cross-Cutting.`,
        whyWrong: exactMatch
          ? undefined
          : reversedMatch
            ? 'Your relative sequence is right, but the prompt specifically asked for OLDEST to YOUNGEST.'
            : bTrapMatch
              ? 'Because intrusion K does not cut M, M was deposited AFTER K intruded into J and L.'
              : 'Order sedimentary beds bottom-up (Superposition), then place dikes/faults younger than every unit they cut.',
        correctStep: exactMatch ? undefined : `Oldest → Youngest: ${expectedSeq.join(', ')}.`,
      });

      const expEvent = isA ? 'Landslide' : 'North';
      const rawEvent = (ans.mshFirst ?? '').trim();
      const eventOk = rawEvent.toLowerCase() === expEvent.toLowerCase();
      partResults.push({
        partId: 'mshFirst',
        label: isA ? 'b) Mt. St. Helens first event' : 'b) Mt. St. Helens blast direction',
        studentAnswer: rawEvent || '(blank)',
        expectedAnswer: expEvent,
        pointsEarned: eventOk ? 1 : 0,
        pointsPossible: 1,
        status: eventOk ? 'correct' : 'incorrect',
        mistakeType: !rawEvent ? 'ran out of time' : eventOk ? undefined : 'concept error',
        missedStep: eventOk ? undefined : `Selected "${rawEvent || '(blank)'}" instead of ${expEvent}.`,
        whyWrong: eventOk
          ? undefined
          : isA
            ? 'Pre-lab 8 Q21: The landslide happened first, uncapping the lateral blast.'
            : 'Pre-lab 8 Q20: Mt. St. Helens exploded to the North.',
        correctStep: eventOk ? undefined : `Select ${expEvent}.`,
      });

      const expVolc = isA ? 'Shield volcano' : 'SO2 (Sulphur Dioxide)';
      const rawVolc = (ans.kilaueaType ?? '').trim();
      const volcOk = rawVolc.toLowerCase().includes(isA ? 'shield' : 'so2');
      partResults.push({
        partId: 'kilaueaType',
        label: isA ? 'c) Kīlauea volcano type' : 'c) Kīlauea 2008 gas increase',
        studentAnswer: rawVolc || '(blank)',
        expectedAnswer: expVolc,
        pointsEarned: volcOk ? 1 : 0,
        pointsPossible: 1,
        status: volcOk ? 'correct' : 'incorrect',
        mistakeType: !rawVolc ? 'ran out of time' : volcOk ? undefined : 'concept error',
        missedStep: volcOk ? undefined : `Selected "${rawVolc || '(blank)'}" instead of ${expVolc}.`,
        whyWrong: volcOk ? undefined : `Pre-lab 8 p. 6 identifies ${expVolc}.`,
        correctStep: volcOk ? undefined : `Select ${expVolc}.`,
      });
    } else if (q.id === 'a-q10' || q.id === 'b-q10') {
      const isA = q.id === 'a-q10';
      const rawT = (ans.timeOfDay ?? '').trim();
      if (isA) {
        const hasAft = /afternoon|pm/i.test(rawT);
        const hasShad = /shadow/i.test(rawT);
        partResults.push({
          partId: 'timeOfDay',
          label: 'a) Time of day & useful property',
          studentAnswer: rawT || '(blank)',
          expectedAnswer: 'Mid-afternoon — Shadow',
          pointsEarned: hasAft && hasShad ? 2 : hasAft || hasShad ? 1 : 0,
          pointsPossible: 2,
          status: hasAft && hasShad ? 'correct' : hasAft || hasShad ? 'partial' : 'incorrect',
          mistakeType: !rawT ? 'ran out of time' : hasAft && hasShad ? undefined : 'concept error',
          missedStep:
            hasAft && hasShad
              ? undefined
              : !hasAft
                ? 'Missed time of day: NE shadows mean the sun is in the SW sky (mid-afternoon).'
                : 'Named mid-afternoon correctly, but missed naming Shadow as the useful property.',
          whyWrong: hasAft && hasShad ? undefined : 'Shadows point opposite the sun: NE shadows = SW sun = mid-afternoon (property: Shadow).',
          correctStep: hasAft && hasShad ? undefined : 'Write "Mid-afternoon — Shadow".',
        });
      } else {
        const hasTone = /tone/i.test(rawT);
        const hasLight = /light|bright|pale|white/i.test(rawT);
        partResults.push({
          partId: 'timeOfDay',
          label: 'a) Suspended sediment property & appearance',
          studentAnswer: rawT || '(blank)',
          expectedAnswer: 'Tone — lighter gray',
          pointsEarned: hasTone && hasLight ? 2 : hasTone || hasLight ? 1 : 0,
          pointsPossible: 2,
          status: hasTone && hasLight ? 'correct' : hasTone || hasLight ? 'partial' : 'incorrect',
          mistakeType: !rawT ? 'ran out of time' : hasTone && hasLight ? undefined : 'concept error',
          missedStep: hasTone && hasLight ? undefined : !hasTone ? 'Missed naming Tone.' : 'Missed explaining that suspended sediment looks lighter.',
          whyWrong: hasTone && hasLight ? undefined : 'Lab 8 Q16–17: Suspended sediment reflects light, giving muddy water a lighter Tone.',
          correctStep: hasTone && hasLight ? undefined : 'Write "Tone — lighter gray".',
        });
      }

      const rawDiff = (ans.mapDiff ?? '').trim();
      const diffOk = isA
        ? /scale|symbol|legend|contour|elevat|north|arrow|date|time|title|author|color/i.test(rawDiff)
        : /60/.test(rawDiff);
      partResults.push({
        partId: 'mapDiff',
        label: isA ? 'b) Map component lacking on air photo' : 'b) Stereo flight-line overlap %',
        studentAnswer: rawDiff || '(blank)',
        expectedAnswer: isA ? 'Contour lines / clear scale / symbol legend / north arrow' : '60%',
        pointsEarned: diffOk ? 1 : 0,
        pointsPossible: 1,
        status: diffOk ? 'correct' : 'incorrect',
        mistakeType: !rawDiff ? 'ran out of time' : diffOk ? undefined : 'concept error',
        missedStep: diffOk ? undefined : `Entered "${rawDiff || '(blank)'}".`,
        whyWrong: diffOk
          ? undefined
          : isA
            ? 'Lab 8 Q2 lists: clear scale, explanation of symbols, contour lines/elevation, north arrow, title, date, or author.'
            : 'Lab 8 p. 2 specifies ~60% overlap between adjacent flight-line aerial photos.',
        correctStep: diffOk ? undefined : isA ? 'Cite contour lines, clear scale, symbol legend, or north arrow.' : 'Write 60%.',
      });

      const rawRf = (ans.rfWidth ?? '').trim();
      const rfNum = parseFirstNumber(rawRf);
      const expNum = isA ? 1250 : 3000;
      const unconvertedNum = isA ? 125000 : 36000;
      const unitOk = isA ? /\bm\b|meter/i.test(rawRf) && !/cm/i.test(rawRf) : /ft|feet|foot/i.test(rawRf);
      const valOk = rfNum !== null && Math.abs(rfNum - expNum) <= 25;
      const forgotConvert = rfNum !== null && Math.abs(rfNum - unconvertedNum) <= 500;
      partResults.push({
        partId: 'rfWidth',
        label: isA ? 'c) Crater ground width (meters)' : 'c) Canyon ground width (feet)',
        studentAnswer: rawRf || '(blank)',
        expectedAnswer: isA ? '1,250 m' : '3,000 ft',
        pointsEarned: valOk && unitOk ? 2 : valOk ? 1.5 : forgotConvert ? 1 : 0,
        pointsPossible: 2,
        status: valOk && unitOk ? 'correct' : valOk || forgotConvert ? 'partial' : 'incorrect',
        mistakeType: !rawRf
          ? 'ran out of time'
          : valOk && unitOk
            ? undefined
            : valOk || forgotConvert
              ? 'units error'
              : 'math error',
        missedStep:
          valOk && unitOk
            ? undefined
            : forgotConvert
              ? `Multiplied by RF (${unconvertedNum}) but forgot to convert ${isA ? 'cm → m (÷ 100)' : 'in → ft (÷ 12)'}.`
              : valOk
                ? `Numeric value ${rfNum} is right, but units (${isA ? 'm' : 'ft'}) are missing.`
                : findWorkErrorLine(work, [/\*/, /\//, /=/]) ?? `Got "${rawRf}" instead of ${expNum}.`,
        whyWrong:
          valOk && unitOk
            ? undefined
            : isA
              ? '2.5 cm × 50,000 = 125,000 cm; divide by 100 cm/m = 1,250 m.'
              : '1.5 in × 24,000 = 36,000 in; divide by 12 in/ft = 3,000 ft.',
        correctStep: valOk && unitOk ? undefined : isA ? '1,250 m' : '3,000 ft',
      });
    } else if (q.id === 'a-q11' || q.id === 'b-q11') {
      const isA = q.id === 'a-q11';
      const expPct = isA ? 15.0 : 12.0;
      const expDeg = isA ? 8.5 : 6.8;
      const radTrap = isA ? 0.15 : 0.12;
      const pctInputTrap = isA ? 86.2 : 85.2;

      const rawPct = (ans.pctSlope ?? '').trim();
      const pctNum = parseFirstNumber(rawPct);
      const pctOk = pctNum !== null && Math.abs(pctNum - expPct) <= 0.2;
      const forgot100 = pctNum !== null && Math.abs(pctNum - expPct / 100) <= 0.01;
      partResults.push({
        partId: 'pctSlope',
        label: 'a) % slope',
        studentAnswer: rawPct || '(blank)',
        expectedAnswer: `${expPct.toFixed(1)}%`,
        pointsEarned: pctOk ? 1.5 : forgot100 ? 0.75 : 0,
        pointsPossible: 1.5,
        status: pctOk ? 'correct' : forgot100 ? 'partial' : 'incorrect',
        mistakeType: !rawPct ? 'ran out of time' : pctOk ? undefined : forgot100 ? 'units error' : 'math error',
        missedStep: pctOk
          ? undefined
          : forgot100
            ? `Wrote decimal ratio (${pctNum}) without multiplying by 100 for %.`
            : `Got "${rawPct || '(blank)'}" instead of ${expPct.toFixed(1)}%.`,
        whyWrong: pctOk
          ? undefined
          : isA
            ? '% slope = (300 m / 2,000 m) × 100 = 15.0%.'
            : 'Convert run first (0.50 in × 24,000 ÷ 12 = 1,000 ft), then (120 / 1,000) × 100 = 12.0%.',
        correctStep: pctOk ? undefined : `${expPct.toFixed(1)}%`,
      });

      const rawDeg = (ans.degSlope ?? '').trim();
      const degNum = parseFirstNumber(rawDeg);
      const degOk = degNum !== null && Math.abs(degNum - expDeg) <= 0.2;
      const usedRadians = degNum !== null && Math.abs(degNum - radTrap) <= 0.03;
      const usedPctInAtan = degNum !== null && Math.abs(degNum - pctInputTrap) <= 1.0;
      partResults.push({
        partId: 'degSlope',
        label: 'b) ° slope (degrees)',
        studentAnswer: rawDeg || '(blank)',
        expectedAnswer: `${expDeg.toFixed(1)}°`,
        pointsEarned: degOk ? 1.5 : usedRadians ? 0.5 : 0,
        pointsPossible: 1.5,
        status: degOk ? 'correct' : usedRadians ? 'partial' : 'incorrect',
        mistakeType: !rawDeg ? 'ran out of time' : degOk ? undefined : usedRadians ? 'units error' : 'setup error',
        missedStep: degOk
          ? undefined
          : usedRadians
            ? `Result (${degNum}) is in RADIANS—switch calculator to DEGREES mode!`
            : usedPctInAtan
              ? `Plugged % slope (${expPct}) into invtan instead of decimal rise/run (${radTrap}).`
              : `Got "${rawDeg || '(blank)'}" instead of ${expDeg.toFixed(1)}°.`,
        whyWrong: degOk ? undefined : `° slope = invtan(${radTrap}) = ${expDeg.toFixed(1)}° in DEGREES mode.`,
        correctStep: degOk ? undefined : `${expDeg.toFixed(1)}°`,
      });

      const rawK = (ans.knickpoint ?? '').trim();
      const kOk = isA
        ? /abrupt|change.*gradient|steep|drop|waterfall|rapid/i.test(rawK)
        : /lowest|cannot\s*erode|below\s*which|erode/i.test(rawK);
      partResults.push({
        partId: 'knickpoint',
        label: isA ? 'c) (K)nickpoint definition' : 'c) Base level definition',
        studentAnswer: rawK || '(blank)',
        expectedAnswer: isA
          ? 'Abrupt change in gradient along a longitudinal profile'
          : 'Lowest level below which a stream cannot erode its valley',
        pointsEarned: kOk ? 1 : 0,
        pointsPossible: 1,
        status: kOk ? 'correct' : 'incorrect',
        mistakeType: !rawK ? 'ran out of time' : kOk ? undefined : 'concept error',
        missedStep: kOk ? undefined : `Missing core definition from Nov 24 lecture slides.`,
        whyWrong: kOk
          ? undefined
          : isA
            ? 'Nov 24 Slide 85 defines a (k)nickpoint as an abrupt change in gradient along a longitudinal profile.'
            : 'Nov 24 Slide 91 defines base level as the level below which a stream cannot erode its valley.',
        correctStep: kOk
          ? undefined
          : isA
            ? 'An abrupt change in gradient along a longitudinal profile.'
            : 'Level below which a stream cannot erode its valley.',
      });

      const rawTs = (ans.tsunamiTrigger ?? '').trim();
      const tsOk = isA ? /earthquake|seismic/i.test(rawTs) : /31/i.test(rawTs);
      partResults.push({
        partId: 'tsunamiTrigger',
        label: isA ? 'd) Tsunami trigger' : 'd) Richter +1.0 energy factor',
        studentAnswer: rawTs || '(blank)',
        expectedAnswer: isA ? 'Submarine earthquake (seismic sea wave)' : '~31× more energy',
        pointsEarned: tsOk ? 1 : 0,
        pointsPossible: 1,
        status: tsOk ? 'correct' : 'incorrect',
        mistakeType: !rawTs ? 'ran out of time' : tsOk ? undefined : 'concept error',
        missedStep: tsOk ? undefined : `Selected "${rawTs || '(blank)'}".`,
        whyWrong: tsOk ? undefined : 'Review Nov 19 Lecture Slides 39 & 50–61.',
        correctStep: tsOk ? undefined : isA ? 'Submarine earthquake (seismic sea wave).' : '~31× more energy.',
      });
    } else if (q.id === 'p-q1') {
      const expected: [string, string, string][] = [
        ['ifalls', 'International Falls, MN', 'Dfb'],
        ['presque', 'Presque Isle, ME', 'Dfb'],
        ['paducah', 'Paducah, KY', 'Cfa'],
        ['brownsville', 'Brownsville, TX', 'Cfa'],
      ];
      for (const [pid, lbl, exp] of expected) {
        const raw = (ans[pid] ?? '').trim();
        const exact = raw === exp;
        const caseOnly = !exact && raw.toLowerCase() === exp.toLowerCase();
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: exact ? 2 : caseOnly ? 1 : 0,
          pointsPossible: 2,
          status: exact ? 'correct' : caseOnly ? 'partial' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : exact ? undefined : caseOnly ? 'setup error' : 'concept error',
          missedStep: exact ? undefined : caseOnly ? `Right letters, wrong CASE ("${raw}" instead of "${exp}").` : `Entered "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: exact ? undefined : `Walk the flowchart for ${lbl}: exact case is ${exp}.`,
          correctStep: exact ? undefined : exp,
        });
      }
    } else if (q.id === 'p-q2') {
      const checks: [string, string, RegExp, string, number][] = [
        ['texClass', 'a) Textural class', /^clay$/i, 'Clay', 2],
        ['consist', 'b) Most variable consistence measure', /plasticity/i, 'Plasticity (worm test)', 2],
        ['use', 'c) Best land use', /hazardous|landfill/i, 'Hazardous waste / landfill liner', 1],
      ];
      for (const [pid, lbl, rx, exp, pts] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const ok = rx.test(raw);
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: ok ? pts : 0,
          pointsPossible: pts,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'concept error',
          missedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: ok ? undefined : `Long smooth ribbon + very plastic 2 mm worms = Clay → Plasticity predicts sinking → best as impermeable landfill liner.`,
          correctStep: ok ? undefined : exp,
        });
      }
    } else if (q.id === 'p-q3') {
      const checks: [string, string, number, number][] = [
        ['sand', '% Sand', 20, 1.5],
        ['silt', '% Silt', 40, 1.5],
        ['clay', '% Clay', 40, 2],
      ];
      for (const [pid, lbl, exp, pts] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const n = parseFirstNumber(raw);
        const ok = n !== null && Math.abs(n - exp) <= 2;
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: `${exp}%`,
          pointsEarned: ok ? pts : 0,
          pointsPossible: pts,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'setup error',
          missedStep: ok ? undefined : `Read ${raw || '(blank)'} instead of ${exp}%.`,
          whyWrong: ok ? undefined : 'Star on Practice Q3 sits at 20% Sand, 40% Silt, 40% Clay (sum = 100%).',
          correctStep: ok ? undefined : `${exp}%`,
        });
      }
    } else if (q.id === 'p-q4') {
      const checks: [string, string, string][] = [
        ['ironType', 'a) Type of iron oxide', 'Hue'],
        ['ironAmt', 'b) Amount (concentration) of iron oxide', 'Chroma'],
        ['humus', 'c) Organic matter / humus', 'Value'],
      ];
      for (const [pid, lbl, exp] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const ok = raw.toLowerCase() === exp.toLowerCase();
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: ok ? 1 : 0,
          pointsPossible: 1,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'concept error',
          missedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: ok ? undefined : 'Practice Q4: Hue = type of iron oxide, Chroma = concentration of iron oxide, Value = humus.',
          correctStep: ok ? undefined : exp,
        });
      }
    } else if (q.id === 'p-q5') {
      const checks: [string, string, string][] = [
        ['tundra', 'Tundra', 'ET'],
        ['grassland', 'Grassland', 'BS'],
        ['rainforest', 'Tropical Rainforest', 'Af'],
        ['desert', 'Desert', 'BW'],
        ['broadleaf', 'Broadleaf deciduous forest', 'Cf'],
        ['boreal', 'Conifer / boreal forest', 'Df'],
      ];
      for (const [pid, lbl, exp] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const ok = raw.toLowerCase() === exp.toLowerCase();
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: ok ? 1 : 0,
          pointsPossible: 1,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'concept error',
          missedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: ok ? undefined : `${lbl} aligns with ${exp}.`,
          correctStep: ok ? undefined : exp,
        });
      }
    } else if (q.id === 'p-q6') {
      const rawOrd = (ans.order ?? '').trim();
      const seq = rawOrd.toUpperCase().replace(/[^A-Z]/g, '');
      const okOrd = seq === 'WXYZF';
      const revOrd = seq === 'FZYXW';
      partResults.push({
        partId: 'order',
        label: 'a) Oldest → Youngest order',
        studentAnswer: rawOrd || '(blank)',
        expectedAnswer: 'W, X, Y, Z, F',
        pointsEarned: okOrd ? 3 : revOrd ? 1.5 : 0,
        pointsPossible: 3,
        status: okOrd ? 'correct' : revOrd ? 'partial' : 'incorrect',
        mistakeType: !rawOrd ? 'ran out of time' : okOrd ? undefined : 'concept error',
        missedStep: okOrd ? undefined : revOrd ? 'Listed Youngest → Oldest instead of Oldest → Youngest!' : `Entered "${rawOrd || '(blank)'}" instead of W, X, Y, Z, F.`,
        whyWrong: okOrd ? undefined : 'Bottom bed W is oldest → X → Y → dike Z cuts all 3 → fault F offsets Z last.',
        correctStep: okOrd ? undefined : 'W, X, Y, Z, F',
      });
      const rawP = (ans.principle ?? '').trim();
      const okP = /cross-?cutting/i.test(rawP);
      partResults.push({
        partId: 'principle',
        label: 'b) Principle placing fault F last',
        studentAnswer: rawP || '(blank)',
        expectedAnswer: 'Law of Cross-Cutting Relationships',
        pointsEarned: okP ? 2 : 0,
        pointsPossible: 2,
        status: okP ? 'correct' : 'incorrect',
        mistakeType: !rawP ? 'ran out of time' : okP ? undefined : 'concept error',
        missedStep: okP ? undefined : `Selected "${rawP || '(blank)'}".`,
        whyWrong: okP ? undefined : 'Any fault or intrusion cutting across rock units is younger than everything it cuts (Cross-Cutting Relationships).',
        correctStep: okP ? undefined : 'Law of Cross-Cutting Relationships',
      });
    } else if (q.id === 'p-q7') {
      const rawD = (ans.twoDiffs ?? '').trim();
      const hits = [/contour|elevat/i, /legend|symbol/i, /scale/i, /north|arrow/i, /title|author|date|label|word|text/i].filter((rx) => rx.test(rawD)).length;
      partResults.push({
        partId: 'twoDiffs',
        label: 'a) Two map features lacking on aerial photos',
        studentAnswer: rawD || '(blank)',
        expectedAnswer: 'Any 2 of: contour lines, symbol legend, clear printed scale, north arrow, title/date/labels',
        pointsEarned: hits >= 2 ? 3 : hits === 1 ? 1.5 : 0,
        pointsPossible: 3,
        status: hits >= 2 ? 'correct' : hits === 1 ? 'partial' : 'incorrect',
        mistakeType: !rawD ? 'ran out of time' : hits >= 2 ? undefined : 'concept error',
        missedStep: hits >= 2 ? undefined : hits === 1 ? 'Named 1 valid map feature — need at least 2.' : 'Did not identify official map components.',
        whyWrong: hits >= 2 ? undefined : 'Lab 8 Q2 lists contour lines, symbol legend, clear scale, north arrow, title, author, date, and source.',
        correctStep: hits >= 2 ? undefined : 'Give 2 (e.g., contour lines and symbol legend / clear printed scale).',
      });
      const rawS = (ans.scaleCheck ?? '').trim();
      const okS = /^false/i.test(rawS);
      partResults.push({
        partId: 'scaleCheck',
        label: 'b) Aerial photo scale check',
        studentAnswer: rawS || '(blank)',
        expectedAnswer: 'False — air photos DO have a scale, just no clear printed scale',
        pointsEarned: okS ? 1 : 0,
        pointsPossible: 1,
        status: okS ? 'correct' : 'incorrect',
        mistakeType: !rawS ? 'ran out of time' : okS ? undefined : 'concept error',
        missedStep: okS ? undefined : 'Aerial photos DO have a scale—you just have to calculate it.',
        whyWrong: okS ? undefined : 'Lab 8 Q2 specifically warns that aerial photos DO have a scale, just no clear printed scale indication.',
        correctStep: okS ? undefined : 'False — air photos DO have a scale.',
      });
    } else if (q.id === 'p-q8') {
      const rawOv = (ans.overlap ?? '').trim();
      const okOv = /60/.test(rawOv);
      partResults.push({
        partId: 'overlap',
        label: 'a) Stereo flight-line overlap %',
        studentAnswer: rawOv || '(blank)',
        expectedAnswer: '60%',
        pointsEarned: okOv ? 1 : 0,
        pointsPossible: 1,
        status: okOv ? 'correct' : 'incorrect',
        mistakeType: !rawOv ? 'ran out of time' : okOv ? undefined : 'concept error',
        missedStep: okOv ? undefined : `Entered "${rawOv || '(blank)'}" instead of 60%.`,
        whyWrong: okOv ? undefined : 'Lab 8 p. 2 specifies ~60% sequential overlap for 3-D stereovision.',
        correctStep: okOv ? undefined : '60%',
      });
      const rawT = (ans.timeShadow ?? '').trim();
      const okM = /morning/i.test(rawT);
      const okSh = /shadow/i.test(rawT);
      partResults.push({
        partId: 'timeShadow',
        label: 'b) Time of day + property (NW shadows)',
        studentAnswer: rawT || '(blank)',
        expectedAnswer: 'Mid-morning — Shadow',
        pointsEarned: okM && okSh ? 2 : okM || okSh ? 1 : 0,
        pointsPossible: 2,
        status: okM && okSh ? 'correct' : okM || okSh ? 'partial' : 'incorrect',
        mistakeType: !rawT ? 'ran out of time' : okM && okSh ? undefined : 'concept error',
        missedStep: okM && okSh ? undefined : !okM ? 'NW shadows mean sun is in SE → mid-morning.' : 'Include "Shadow" as the useful property.',
        whyWrong: okM && okSh ? undefined : 'Shadows point opposite the sun: NW shadows = SE sun = mid-morning (property: Shadow).',
        correctStep: okM && okSh ? undefined : 'Mid-morning — Shadow',
      });
      const rawSed = (ans.sedProp ?? '').trim();
      const okSed = /^tone$/i.test(rawSed);
      partResults.push({
        partId: 'sedProp',
        label: 'c) Property for suspended sediment & basalt age',
        studentAnswer: rawSed || '(blank)',
        expectedAnswer: 'Tone',
        pointsEarned: okSed ? 2 : 0,
        pointsPossible: 2,
        status: okSed ? 'correct' : 'incorrect',
        mistakeType: !rawSed ? 'ran out of time' : okSed ? undefined : 'concept error',
        missedStep: okSed ? undefined : `Selected "${rawSed || '(blank)'}" instead of Tone.`,
        whyWrong: okSed ? undefined : 'Suspended river sediment and older weathered basalt both appear lighter in Tone.',
        correctStep: okSed ? undefined : 'Tone',
      });
    } else if (q.id === 'p-q9') {
      const rawK = (ans.knickpoint ?? '').trim();
      const okK = /abrupt|gradient|steep|drop|waterfall|rapid/i.test(rawK);
      partResults.push({
        partId: 'knickpoint',
        label: 'a) (K)nickpoint definition',
        studentAnswer: rawK || '(blank)',
        expectedAnswer: 'Abrupt change in gradient along a stream’s longitudinal profile',
        pointsEarned: okK ? 1.5 : 0,
        pointsPossible: 1.5,
        status: okK ? 'correct' : 'incorrect',
        mistakeType: !rawK ? 'ran out of time' : okK ? undefined : 'concept error',
        missedStep: okK ? undefined : 'Missing abrupt change in gradient (Nov 24 Slide 85).',
        whyWrong: okK ? undefined : 'Nov 24 Slide 85: (K)nickpoint = abrupt change in gradient along a longitudinal profile.',
        correctStep: okK ? undefined : 'Abrupt change in gradient along a longitudinal profile.',
      });
      const rawC = (ans.campus ?? '').trim();
      const okC = /riprap|south|footbridge|mcintyre|library|pillar|floodplain|terrace|half\s*moon/i.test(rawC);
      partResults.push({
        partId: 'campus',
        label: 'b) UWEC campus fluvial & flood-hazard examples',
        studentAnswer: rawC || '(blank)',
        expectedAnswer: 'South bank by footbridge (cutbank/riprap); McIntyre Library raised on pillars (floodplain)',
        pointsEarned: okC ? 1.5 : 0,
        pointsPossible: 1.5,
        status: okC ? 'correct' : 'incorrect',
        mistakeType: !rawC ? 'ran out of time' : okC ? undefined : 'concept error',
        missedStep: okC ? undefined : 'Cite UWEC south bank riprap / McIntyre Library pillars / Upper Campus terrace.',
        whyWrong: okC ? undefined : 'Pre-lab 9 pp. 1–2: south bank = cutbank/riprap; McIntyre Library = raised on pillars on floodplain.',
        correctStep: okC ? undefined : 'South bank by footbridge (riprap) & McIntyre Library on pillars.',
      });
      const rawMsh = (ans.msh ?? '').trim();
      const okMsh = /landslide/i.test(rawMsh);
      partResults.push({
        partId: 'msh',
        label: 'c) Mt. St. Helens first event',
        studentAnswer: rawMsh || '(blank)',
        expectedAnswer: 'Landslide',
        pointsEarned: okMsh ? 1 : 0,
        pointsPossible: 1,
        status: okMsh ? 'correct' : 'incorrect',
        mistakeType: !rawMsh ? 'ran out of time' : okMsh ? undefined : 'concept error',
        missedStep: okMsh ? undefined : 'Landslide happened FIRST, triggering the lateral blast.',
        whyWrong: okMsh ? undefined : 'Pre-lab 8 Q21: North-flank landslide uncapped pressure and unleashed the lateral blast.',
        correctStep: okMsh ? undefined : 'Landslide',
      });
      const rawTs = (ans.tsunami ?? '').trim();
      const okTs = /earthquake/i.test(rawTs);
      partResults.push({
        partId: 'tsunami',
        label: 'd) Tsunami trigger',
        studentAnswer: rawTs || '(blank)',
        expectedAnswer: 'Submarine earthquake displacing ocean water',
        pointsEarned: okTs ? 1 : 0,
        pointsPossible: 1,
        status: okTs ? 'correct' : 'incorrect',
        mistakeType: !rawTs ? 'ran out of time' : okTs ? undefined : 'concept error',
        missedStep: okTs ? undefined : 'Tsunamis are seismic sea waves triggered by submarine earthquakes.',
        whyWrong: okTs ? undefined : 'Nov 19 Slides 50–61: Underwater earthquakes displace ocean water to generate tsunamis.',
        correctStep: okTs ? undefined : 'Submarine earthquake displacing ocean water.',
      });
    } else if (q.id === 'p-q10') {
      partResults.push(
        gradeNumericWithUnits(ans.q1 ?? '', 1.0, 0.05, '1.0 m³/s', 'discharge', 1.5, 'a) Q (10×0.4×0.25)', 'q1', work, 'Q = 10 × 0.4 × 0.25 = 1.0 m³/s'),
      );
      partResults.push(
        gradeNumericWithUnits(ans.q2 ?? '', 9.0, 0.05, '9.0 m³/s', 'discharge', 1.5, 'b) Q (6×3×0.5)', 'q2', work, 'Q = 6 × 3 × 0.5 = 9.0 m³/s'),
      );
      partResults.push(
        gradeNumericWithUnits(ans.v3 ?? '', 0.44, 0.02, '0.44 m/s', 'velocity', 2, 'c) V (Q=4, W=3, D=3)', 'v3', work, 'V = 4 / (3 × 3) = 0.44 m/s', 4.0),
      );
      const rawSc = (ans.scale ?? '').trim();
      const okSc = /double/i.test(rawSc);
      partResults.push({
        partId: 'scale',
        label: 'd) Scaling check (doubling W)',
        studentAnswer: rawSc || '(blank)',
        expectedAnswer: 'Q doubles (2×)',
        pointsEarned: okSc ? 1 : 0,
        pointsPossible: 1,
        status: okSc ? 'correct' : 'incorrect',
        mistakeType: !rawSc ? 'ran out of time' : okSc ? undefined : 'concept error',
        missedStep: okSc ? undefined : `Selected "${rawSc || '(blank)'}".`,
        whyWrong: okSc ? undefined : 'Q = w·d·v is directly proportional to W, so doubling W doubles Q.',
        correctStep: okSc ? undefined : 'Q doubles (2×)',
      });
    } else if (q.id === 'p-q11') {
      const mNum = parseFirstNumber(ans.meanRi ?? '');
      const okMean = mNum !== null && Math.abs(mNum - 2.33) <= 0.02;
      partResults.push({
        partId: 'meanRi',
        label: 'a) Mean Annual Flood RI',
        studentAnswer: (ans.meanRi ?? '').trim() || '(blank)',
        expectedAnswer: '2.33 years',
        pointsEarned: okMean ? 1.5 : 0,
        pointsPossible: 1.5,
        status: okMean ? 'correct' : 'incorrect',
        mistakeType: !(ans.meanRi ?? '').trim() ? 'ran out of time' : okMean ? undefined : 'concept error',
        missedStep: okMean ? undefined : `Entered "${(ans.meanRi ?? '').trim() || '(blank)'}" instead of 2.33 years.`,
        whyWrong: okMean ? undefined : 'Statistical theory (Practice Q11 & Lab 9 Q15): Mean Annual Flood RI = 2.33 years.',
        correctStep: okMean ? undefined : '2.33 years',
      });
      const pNum = parseFirstNumber(ans.pctP ?? '');
      const okP = pNum !== null && Math.abs(pNum - 5) <= 0.1;
      const decP = pNum !== null && Math.abs(pNum - 0.05) <= 0.005;
      partResults.push({
        partId: 'pctP',
        label: 'b) %P of a 20-year flood',
        studentAnswer: (ans.pctP ?? '').trim() || '(blank)',
        expectedAnswer: '5.00%',
        pointsEarned: okP ? 1.5 : decP ? 0.75 : 0,
        pointsPossible: 1.5,
        status: okP ? 'correct' : decP ? 'partial' : 'incorrect',
        mistakeType: !(ans.pctP ?? '').trim() ? 'ran out of time' : okP ? undefined : decP ? 'units error' : 'math error',
        missedStep: okP ? undefined : decP ? 'Forgot × 100 (0.05 → 5.00%).' : `Got "${(ans.pctP ?? '').trim() || '(blank)'}" instead of 5.00%.`,
        whyWrong: okP ? undefined : '%P = (1 / 20) × 100 = 5.00%.',
        correctStep: okP ? undefined : '5.00%',
      });
      const rNum = parseFirstNumber(ans.riFormula ?? '');
      const okR = rNum !== null && Math.abs(rNum - 97) <= 0.5;
      partResults.push({
        partId: 'riFormula',
        label: 'c) Largest flood RI (n=96, m=1)',
        studentAnswer: (ans.riFormula ?? '').trim() || '(blank)',
        expectedAnswer: '97 years',
        pointsEarned: okR ? 1 : 0,
        pointsPossible: 1,
        status: okR ? 'correct' : 'incorrect',
        mistakeType: !(ans.riFormula ?? '').trim() ? 'ran out of time' : okR ? undefined : 'setup error',
        missedStep: okR ? undefined : `Got "${(ans.riFormula ?? '').trim() || '(blank)'}" — remember (n + 1) / m = 97 / 1.`,
        whyWrong: okR ? undefined : 'RI = (n + 1) / m = (96 + 1) / 1 = 97 years.',
        correctStep: okR ? undefined : '97 years',
      });
    } else if (q.id === 'p-q12') {
      const checks: [string, string, RegExp, string][] = [
        ['terrace', 'a) Stepped abandoned floodplains', /terrace/i, 'Alluvial terraces'],
        ['braided', 'b) Excess sediment intertwining channels', /braided/i, 'Braided stream'],
        ['entrenched', 'c) Deep meandering canyon (no floodplain)', /entrenched/i, 'Entrenched meanders (ungraded)'],
        ['oxbow', 'd) Dark still cutoff crescent lake', /oxbow/i, 'Oxbow lake'],
      ];
      for (const [pid, lbl, rx, exp] of checks) {
        const raw = (ans[pid] ?? '').trim();
        const ok = rx.test(raw);
        partResults.push({
          partId: pid,
          label: lbl,
          studentAnswer: raw || '(blank)',
          expectedAnswer: exp,
          pointsEarned: ok ? 1 : 0,
          pointsPossible: 1,
          status: ok ? 'correct' : 'incorrect',
          mistakeType: !raw ? 'ran out of time' : ok ? undefined : 'concept error',
          missedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of ${exp}.`,
          whyWrong: ok ? undefined : `Lab 9 Section 2 identifies this landform as ${exp}.`,
          correctStep: ok ? undefined : exp,
        });
      }
    }

    // Normalize blank/unanswered parts cleanly: only label "ran out of time" if timer actually ran down (<=60s),
    // and never emit noisy "Missed step: Entered (blank)..." text for skipped parts.
    const timedOut = attempt.remainingSeconds <= 60;
    for (const pr of partResults) {
      const isBlank = !pr.studentAnswer || pr.studentAnswer === '(blank)';
      if (isBlank && pr.status === 'incorrect') {
        pr.studentAnswer = 'Not answered';
        pr.mistakeType = timedOut ? 'ran out of time' : 'unanswered';
        pr.missedStep = undefined;
        pr.whyWrong = undefined;
      }
    }

    const qEarned = Math.round(partResults.reduce((s, p) => s + p.pointsEarned, 0) * 100) / 100;
    const qPossible = q.points;
    totalEarned += qEarned;
    totalPossible += qPossible;

    const mistakeTypes = Array.from(
      new Set(partResults.map((p) => p.mistakeType).filter((m): m is MistakeType => Boolean(m))),
    );
    const firstMissed = partResults.find((p) => p.status !== 'correct');

    questionResults.push({
      questionId: q.id,
      questionNumber: q.number,
      topicId: q.topicId,
      title: q.title,
      pointsEarned: qEarned,
      pointsPossible: qPossible,
      partResults,
      mistakeTypes,
      missedLineNote: firstMissed?.missedStep,
      photoOnlyNote:
        hasPhoto && allBlank
          ? 'Handwritten photo attached without typed answers — compare your photo step-by-step against the worked solution below (offline browser grading cannot OCR handwriting).'
          : hasPhoto
            ? 'Handwritten work photo saved alongside your typed answers for side-by-side review.'
            : undefined,
      workedSolution: q.solutionSteps,
    });
  }

  // Determine weakest topic in this exam attempt
  const topicPerf: Record<string, { earned: number; possible: number }> = {};
  for (const r of questionResults) {
    if (!topicPerf[r.topicId]) topicPerf[r.topicId] = { earned: 0, possible: 0 };
    topicPerf[r.topicId].earned += r.pointsEarned;
    topicPerf[r.topicId].possible += r.pointsPossible;
  }
  let weakestTopicId: string | null = null;
  let worstRatio = 1;
  for (const [tid, stats] of Object.entries(topicPerf)) {
    const ratio = stats.possible > 0 ? stats.earned / stats.possible : 1;
    if (ratio < worstRatio) {
      worstRatio = ratio;
      weakestTopicId = tid;
    }
  }

  return {
    ...attempt,
    status: 'submitted',
    submittedAt: Date.now(),
    graded: {
      totalEarned: Math.round(totalEarned * 100) / 100,
      totalPossible,
      isEstimatedScore: true,
      rubricNote:
        'Estimated Score — No professor exam rubric was included in the uploaded files. Point weights mirror Labs 6, 7, 8, and 9.',
      questionResults,
      weakestTopicId,
    },
  };
}

export function gradeSingleExamQuestion(
  attempt: PracticeExamAttempt,
  questionId: string,
): GradedQuestionResult | undefined {
  const graded = gradePracticeExam({ ...attempt, remainingSeconds: Math.max(attempt.remainingSeconds, 300) });
  return graded.graded?.questionResults.find((r) => r.questionId === questionId);
}

// Fresh drill bank (4 problems per topic so 3-in-a-row mastery tests genuine recall!)
export const DRILL_BANK: Record<string, DrillProblem[]> = {
  'koppen-classification': [
    {
      id: 'dk-0a',
      topicId: 'koppen-classification',
      prompt: 'Graded Lab 6 Fix (TA marked "case", -4 pts): Type the TWO 3-letter Köppen codes for desert/xeric shrublands AND the 2-letter code for semi-arid steppe with EXACT capitalization (comma-separated).',
      hintNote: 'Capitalization rule: 1st letter ALWAYS CAPS. 2nd letter CAPS ONLY for B (BW, BS) and E (ET, EF). 3rd letter ALWAYS lowercase (h, k).',
      inputLabel: 'Exact-Case Codes (3 codes, comma-separated)',
      placeholder: 'e.g., ___, ___, __',
      checkAnswer: (raw) => {
        const tokens = raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
        const hasBWh = tokens.includes('BWh');
        const hasBWk = tokens.includes('BWk');
        const hasBS = tokens.includes('BS');
        const ok = hasBWh && hasBWk && hasBS;
        const caseOnlyErr = !ok && /bwh/i.test(raw) && /bwk/i.test(raw) && /\bbs\b/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'setup error',
          exactMissedStep: ok
            ? undefined
            : caseOnlyErr
              ? 'Right letters, wrong CASE! In B climates, W and S MUST be UPPERCASE and h/k lowercase.'
              : `Got "${raw || '(blank)'}" — need BWh, BWk, and BS in exact case.`,
          whyWrong: ok ? undefined : 'On Lab 6 Q21–22 you lost -3 pts writing "Bwh, Bwk" and "Bs". Both W and S are capitalized in B climates.',
          correctStep: 'BWh, BWk, BS.',
          workedSolution: [
            '1st letter: ALWAYS uppercase (A, B, C, D, E).',
            '2nd letter: UPPERCASE ONLY for B (BW, BS) and E (ET, EF); lowercase for A, C, D (f, m, w, s).',
            '3rd letter: ALWAYS lowercase (a, b, c, d, h, k).',
          ],
        };
      },
      citation: { sourceId: 'graded-lab6', pdfPage: 10, label: 'Your Graded Lab 6 · p. 5 (Q21–Q22)' },
    },
    {
      id: 'dk-0b',
      topicId: 'koppen-classification',
      prompt: 'Graded Lab 6 Fix (Q1 & Q9): In the Köppen code Dfc (Yellowknife, Canada), what do the lowercase letters "f" and "c" mean?',
      hintNote: 'Remember why "Subarctic, no dry summer" lost credit on Lab 6 Q9: f means no dry SEASON (year-round), and c specifies the summer temperature tier.',
      inputLabel: 'Meaning of "f" and "c"',
      placeholder: 'Select one',
      options: [
        'f = no dry season; c = short cool summer (fewer than 4 months ≥ 10°C)',
        'f = no dry summer; c = cold winter (< -38°C)',
        'f = dry winter; c = mild summer (≥ 4 months ≥ 10°C)',
        'f = hot summer; c = continental',
      ],
      checkAnswer: (raw) => {
        const ok = /no dry season/i.test(raw) && /cool summer/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Do not confuse "f" (no dry season) with "no dry summer", and always include the "c" (short cool summer) modifier.',
          whyWrong: ok ? undefined : 'On Lab 6 Q1 (Dwc) and Q9 (Dfc), missing the c modifier and writing "no dry summer" cost -2 pts.',
          correctStep: 'f = no dry season; c = short cool summer (< 4 months ≥ 10°C).',
          workedSolution: ['f = no dry season (year-round moisture).', 'c = short cool summer (< 4 months ≥ 10°C).'],
        };
      },
      citation: { sourceId: 'graded-lab6', pdfPage: 7, label: 'Your Graded Lab 6 · p. 2 (Q9)' },
    },
    {
      id: 'dk-1',
      topicId: 'koppen-classification',
      prompt: 'Key out the exact 3-letter Köppen climate code for Duluth, MN (46°50′N, 92°11′W).',
      hintNote: 'Northern Hemisphere: check E (<10°C) → B (Graph 1) → coldest T < -3°C (D) → driest winter vs. 1/10 wettest summer → check if hottest T ≥ 22°C and count months ≥ 10°C.',
      climateTable: {
        cityLabel: 'Duluth, MN',
        coords: '46° 50′ N, 92° 11′ W',
        temps: [-12.1, -9.3, -3.1, 3.9, 10.6, 15.8, 19.1, 18.2, 13.4, 6.7, -1.7, -9.2, 4.4],
        precip: [2.5, 2.1, 4.3, 6.1, 8.2, 10.8, 9.7, 9.6, 10.4, 6.9, 5.2, 3.1, 78.9],
      },
      inputLabel: 'Köppen Climate Letters',
      placeholder: 'Enter 3-letter code (exact case)',
      checkAnswer: (raw) => {
        const v = raw.trim();
        if (v === 'Dfb') {
          return {
            correct: true,
            correctStep: 'Dfb — Humid continental, mild summers.',
            workedSolution: [
              '1. 46°50′N (Northern Hemisphere): Apr–Sep P = 54.8 cm (69.5% → Graph 1A). At MAT = 4.4°C, MAP = 78.9 cm is clearly HUMID.',
              '2. Coldest T = -12.1°C < -3°C → D climate.',
              '3. Driest winter P = 2.1 cm (Feb) is NOT < 1/10 of 10.8 cm (1.08 cm) → f.',
              '4. Hottest T = 19.1°C (< 22°C), 5 months ≥ 10°C (May–Sep) → b → Dfb.',
            ],
          };
        }
        return {
          correct: false,
          mistakeType: 'concept error',
          exactMissedStep: v.startsWith('Df')
            ? `3rd letter "${v[2] ?? ''}" missed the hottest T ≥ 22°C cutoff (Duluth max is 19.1°C).`
            : `Entered "${v || '(blank)'}" instead of Dfb.`,
          whyWrong: 'Coldest T is -12.1°C (< -3°C → D), no dry winter (f), hottest T = 19.1°C < 22°C with 5 months ≥ 10°C (b).',
          correctStep: 'Answer: Dfb.',
          workedSolution: [
            '1. Humid (MAP = 78.9 cm at MAT = 4.4°C).',
            '2. Coldest T = -12.1°C < -3°C → D.',
            '3. Driest winter P = 2.1 cm vs 1.08 cm → f.',
            '4. Hottest T = 19.1°C < 22°C; May–Sep ≥ 10°C (5 mos) → b → Dfb.',
          ],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
    },
    {
      id: 'dk-2',
      topicId: 'koppen-classification',
      prompt: 'A station at 34°S has MAT = 17.0°C, MAP = 62 cm (78% falls in Apr–Sep), coldest month = 11.5°C (Jul), hottest = 21.8°C (Jan), driest month = 1.2 cm (Jan), wettest = 11.4 cm (Jun). Key its exact 3-letter code.',
      hintNote: 'Watch the hemisphere (34°S)! Oct–Mar is SUMMER (high-sun) and Apr–Sep is WINTER (low-sun). Compare driest summer P to 1/3 of wettest winter P, then check the 22.0°C hottest-month cutoff.',
      inputLabel: 'Köppen Climate Letters',
      placeholder: 'Enter 3-letter code (exact case)',
      checkAnswer: (raw) => {
        const v = raw.trim();
        if (v === 'Csb') {
          return {
            correct: true,
            correctStep: 'Csb — Southern Hemisphere dry-summer Mediterranean (mild summer).',
            workedSolution: [
              '1. 34°S = Southern Hemisphere → Apr–Sep is WINTER (low-sun, 78% → Graph 1C). At MAT = 17°C, MAP = 62 cm > ~34 cm → HUMID.',
              '2. Coldest T = 11.5°C (≥ -3°C and < 18°C) → C.',
              '3. Driest summer P = 1.2 cm (Jan) < 1/3 of wettest winter P (11.4 / 3 = 3.8 cm) → s.',
              '4. Hottest T = 21.8°C (< 22°C), > 4 months ≥ 10°C → b → Csb.',
            ],
          };
        }
        return {
          correct: false,
          mistakeType: 'concept error',
          exactMissedStep: v.startsWith('Cw')
            ? 'Flipped Southern Hemisphere seasons (Apr–Sep is winter at 34°S!).'
            : v === 'Csa'
              ? 'Hottest month is 21.8°C, just under the 22.0°C threshold for a.'
              : `Entered "${v || '(blank)'}" instead of Csb.`,
          whyWrong: 'At 34°S, Jan is summer (dry → s) and hottest T = 21.8°C < 22°C (b).',
          correctStep: 'Answer: Csb.',
          workedSolution: [
            '1. Southern Hemisphere: Apr–Sep = winter (78% rain → Graph 1C → humid).',
            '2. Coldest T = 11.5°C → C.',
            '3. Driest summer P (1.2 cm) < 1/3 wettest winter P (3.8 cm) → s.',
            '4. Hottest T = 21.8°C < 22°C → b → Csb.',
          ],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 1, label: 'Pre-lab 6 · p. 1 (Seasonality)' },
    },
    {
      id: 'dk-3',
      topicId: 'koppen-classification',
      prompt: 'A desert station at 28°N has MAT = 21.5°C and MAP = 9.4 cm (evenly distributed). What is its 3-letter Köppen code?',
      hintNote: 'Even precipitation distribution uses Graph 1A. Once inside BW (arid) vs. BS (semi-arid), check MAT < 18°C (k) vs. MAT ≥ 18°C (h).',
      inputLabel: 'Köppen Climate Letters',
      placeholder: 'Enter 3-letter code (exact case)',
      checkAnswer: (raw) => {
        const v = raw.trim();
        if (v === 'BWh') {
          return {
            correct: true,
            correctStep: 'BWh — Arid desert, MAT ≥ 18°C.',
            workedSolution: [
              '1. Even distribution → Graph 1A. At MAT = 21.5°C, BW/BS boundary ≈ 28.5 cm. MAP = 9.4 cm << 28.5 cm → BW.',
              '2. Is MAT < 18°C? No (21.5°C ≥ 18°C) → h → BWh.',
            ],
          };
        }
        return {
          correct: false,
          mistakeType: 'concept error',
          exactMissedStep: v === 'BWk' ? 'Used k (< 18°C) when MAT = 21.5°C.' : `Entered "${v || '(blank)'}" instead of BWh.`,
          whyWrong: 'Very low MAP (9.4 cm) puts it well inside BW, and MAT = 21.5°C ≥ 18°C → h.',
          correctStep: 'Answer: BWh.',
          workedSolution: ['1. Graph 1A at (21.5°C, 9.4 cm) → BW.', '2. MAT = 21.5°C ≥ 18°C → h → BWh.'],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 5, label: 'Pre-lab 6 · p. 5 (Graph 1A)' },
    },
    {
      id: 'dk-4',
      topicId: 'koppen-classification',
      prompt: 'A high-latitude station at 71°N has warmest month July = 6.2°C and coldest month Feb = -24.5°C. What is its 2-letter Köppen code?',
      hintNote: 'Start at the very top of the flowchart: is EVERY monthly T < 10°C? Then check whether EVERY monthly T < 0°C (EF) or at least one month is ≥ 0°C (ET).',
      inputLabel: 'Köppen Climate Letters',
      placeholder: 'Enter 2-letter code (exact case)',
      checkAnswer: (raw) => {
        const v = raw.trim();
        if (v === 'ET') {
          return {
            correct: true,
            correctStep: 'ET — Tundra (every T < 10°C, but not every T < 0°C).',
            workedSolution: [
              '1. Top of flowchart: Is every T < 10°C? YES (max is 6.2°C) → E climate.',
              '2. Is every T < 0°C? NO (July = 6.2°C) → ET (Tundra).',
            ],
          };
        }
        return {
          correct: false,
          mistakeType: 'concept error',
          exactMissedStep: v === 'EF' ? 'EF requires EVERY month < 0°C; July is +6.2°C.' : `Entered "${v || '(blank)'}" instead of ET.`,
          whyWrong: 'Always test E at the very top of the flowchart: all T < 10°C with at least one month ≥ 0°C = ET.',
          correctStep: 'Answer: ET.',
          workedSolution: ['1. All T < 10°C → YES.', '2. All T < 0°C → NO (6.2°C) → ET.'],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 8, label: 'Lab 6 · p. 3 (Qaanaaq ET)' },
    },
  ],
  'stream-discharge': [
    {
      id: 'ds-1',
      topicId: 'stream-discharge',
      prompt: 'A stream has width W = 8.0 m, depth D = 1.5 m, and velocity V = 0.40 m/s. Compute discharge Q (round to 0.1, include units).',
      hintNote: 'Use Q = w × d × v. Multiply the three numbers and check discharge units: m × m × (m/s) = m³/s.',
      inputLabel: 'Discharge Q (with units)',
      placeholder: 'Enter value with units (m^3/s)',
      unitHint: 'm³/s',
      checkAnswer: (raw) => {
        const res = gradeNumericWithUnits(raw, 4.8, 0.05, '4.8 m³/s', 'discharge', 1, 'Q', 'q', '', 'Q = 8.0 × 1.5 × 0.40 = 4.8 m³/s');
        return {
          correct: res.status === 'correct',
          mistakeType: res.mistakeType,
          exactMissedStep: res.missedStep,
          whyWrong: res.whyWrong,
          correctStep: res.correctStep ?? '4.8 m³/s',
          workedSolution: ['Q = w × d × v = 8.0 m × 1.5 m × 0.40 m/s = 4.8 m³/s.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q2)' },
    },
    {
      id: 'ds-2',
      topicId: 'stream-discharge',
      prompt: 'A stream with Q = 9.0 m³/s narrows to width W = 5.0 m while depth stays D = 1.5 m. Find the new velocity V (round to 0.01, include units).',
      hintNote: 'Rearrange Q = w × d × v to v = Q / (w × d). Compute cross-sectional area (w × d) in the denominator first!',
      inputLabel: 'New Velocity V (with units)',
      placeholder: 'Enter value with units (m/s)',
      unitHint: 'm/s',
      checkAnswer: (raw) => {
        const res = gradeNumericWithUnits(raw, 1.2, 0.02, '1.20 m/s', 'velocity', 1, 'V', 'v', '', 'v = Q / (w × d) = 9.0 / (5.0 × 1.5) = 1.20 m/s', 2.7);
        return {
          correct: res.status === 'correct',
          mistakeType: res.mistakeType,
          exactMissedStep: res.missedStep,
          whyWrong: res.whyWrong,
          correctStep: res.correctStep ?? '1.20 m/s',
          workedSolution: ['A = w × d = 5.0 m × 1.5 m = 7.5 m².', 'v = Q / A = 9.0 m³/s ÷ 7.5 m² = 1.20 m/s.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q3)' },
    },
    {
      id: 'ds-3',
      topicId: 'stream-discharge',
      prompt: 'A stream with Q = 12.0 m³/s and width W = 10.0 m speeds up to V = 1.5 m/s on a steeper slope. Find the new depth D (round to 0.1, include units).',
      hintNote: 'Rearrange Q = w × d × v to d = Q / (w × v). Multiply (w × v) first, then divide Q by that product.',
      inputLabel: 'New Depth D (with units)',
      placeholder: 'Enter value with units (m)',
      unitHint: 'm',
      checkAnswer: (raw) => {
        const res = gradeNumericWithUnits(raw, 0.8, 0.05, '0.8 m', 'length', 1, 'D', 'd', '', 'd = Q / (w × v) = 12.0 / (10.0 × 1.5) = 0.8 m', 1.8);
        return {
          correct: res.status === 'correct',
          mistakeType: res.mistakeType,
          exactMissedStep: res.missedStep,
          whyWrong: res.whyWrong,
          correctStep: res.correctStep ?? '0.8 m',
          workedSolution: ['d = Q / (w × v) = 12.0 m³/s ÷ (10.0 m × 1.5 m/s) = 12.0 ÷ 15.0 = 0.8 m.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q4)' },
    },
    {
      id: 'ds-4',
      topicId: 'stream-discharge',
      prompt: 'If a stream has cross-sectional area A = 6.5 m² and average velocity V = 0.40 m/s, what is Q (round to 0.1, include units)?',
      hintNote: 'Area A is already given, so use Q = A × V and attach m³/s.',
      inputLabel: 'Discharge Q (with units)',
      placeholder: 'Enter value with units (m^3/s)',
      unitHint: 'm³/s',
      checkAnswer: (raw) => {
        const res = gradeNumericWithUnits(raw, 2.6, 0.05, '2.6 m³/s', 'discharge', 1, 'Q', 'q', '', 'Q = A × V = 6.5 m² × 0.40 m/s = 2.6 m³/s');
        return {
          correct: res.status === 'correct',
          mistakeType: res.mistakeType,
          exactMissedStep: res.missedStep,
          whyWrong: res.whyWrong,
          correctStep: res.correctStep ?? '2.6 m³/s',
          workedSolution: ['Q = A × V = 6.5 m² × 0.40 m/s = 2.6 m³/s.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 6, label: 'Lab 9 · p. 1 (Q1)' },
    },
  ],
  'soil-texture-consistence': [
    {
      id: 'dst-0a',
      topicId: 'soil-texture-consistence',
      prompt: 'Graded Lab 7 Fix (Q15a, -1 pt): Complete the soil consistence generalization — "As _____ content increases, rupture resistance, stickiness, and plasticity all increase."',
      hintNote: 'On Lab 7 Q15a you wrote "silt" for rupture resistance and lost 1 pt. Think of which microscopic, cohesive particle binds soil peds together.',
      inputLabel: 'Particle Size Class',
      placeholder: 'Select one',
      options: ['Clay', 'Silt', 'Sand'],
      checkAnswer: (raw) => {
        const ok = /^clay$/i.test(raw.trim());
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" — silt is NOT cohesive enough to drive rupture resistance.`,
          whyWrong: ok ? undefined : 'Clay particles are chemically active and cohesive, so increasing CLAY increases rupture resistance, stickiness, AND plasticity.',
          correctStep: 'Clay.',
          workedSolution: ['Lab 7 Q15a–c: As CLAY content increases, rupture resistance, stickiness, and plasticity all increase.'],
        };
      },
      citation: { sourceId: 'graded-lab7', pdfPage: 9, label: 'Your Graded Lab 7 · p. 4 (Q15a)' },
    },
    {
      id: 'dst-0b',
      topicId: 'soil-texture-consistence',
      prompt: 'Graded Lab 7 Fix (Q16–Q18, TA wrote "see key", -3 pts): Which soil consistence measure varied the MOST across Lab 7 samples AND best predicts whether building foundations will sink or ooze downhill when saturated?',
      hintNote: 'On Lab 7 Q16–18 you picked rupture resistance. Check the 4-level worm test (non-plastic → very plastic) that warns engineers about foundation failure under pressure.',
      inputLabel: 'Consistence Measure',
      placeholder: 'Select one',
      options: ['Plasticity (worm test)', 'Rupture resistance (squish test)', 'Stickiness (squeeze & release)'],
      checkAnswer: (raw) => {
        const ok = /plast/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Plasticity.`,
          whyWrong: ok ? undefined : 'Plasticity spanned the full 4-level scale (non-plastic to very plastic) and shows when saturated soils will deform, sink under foundations, or flow downhill.',
          correctStep: 'Plasticity (worm test).',
          workedSolution: [
            'Lab 7 Q16: Plasticity varied most across samples.',
            'Lab 7 Q17–18: Very plastic saturated soils let foundations sink and ooze downhill—critical for the urban park vs. waste-storage decision.',
          ],
        };
      },
      citation: { sourceId: 'graded-lab7', pdfPage: 9, label: 'Your Graded Lab 7 · p. 4 (Q16–Q18)' },
    },
    {
      id: 'dst-0c',
      topicId: 'soil-texture-consistence',
      prompt: 'Graded Lab 7 Fix (Q11, -1 pt): Between Soil Sample 1 (Clay), Soil Sample 2 (Sandy loam), and Soil Sample 3 (Sandy clay loam), which sample is the MOST PERMEABLE?',
      hintNote: 'On Lab 7 Q11 you circled Sample 3 (Sandy clay loam). Compare which texture has MORE sand and LESS clay so water drains through fastest.',
      inputLabel: 'Most Permeable Soil Sample',
      placeholder: 'Select one',
      options: ['Soil Sample 2 (Sandy loam)', 'Soil Sample 3 (Sandy clay loam)', 'Soil Sample 1 (Clay)'],
      checkAnswer: (raw) => {
        const ok = /sample\s*2|sandy loam/i.test(raw) && !/clay/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Sandy clay loam contains more clay (smaller pores) than Sandy loam.',
          whyWrong: ok ? undefined : 'Permeability tracks sand content (largest pores): Sandy loam (Sample 2) has less clay and drains faster than Sandy clay loam (Sample 3) or Clay (Sample 1).',
          correctStep: 'Soil Sample 2 (Sandy loam).',
          workedSolution: ['Permeability order: Sample 2 (Sandy loam) > Sample 3 (Sandy clay loam) > Sample 1 (Clay).'],
        };
      },
      citation: { sourceId: 'graded-lab7', pdfPage: 8, label: 'Your Graded Lab 7 · p. 3 (Q11)' },
    },
    {
      id: 'dst-1',
      topicId: 'soil-texture-consistence',
      prompt: 'Which soil particle size class is the MOST POROUS (stores the most total water when saturated)?',
      hintNote: 'Distinguish porosity (total pore space) from permeability (how easily water flows through). Tiny flat particles pack with huge total pore volume.',
      inputLabel: 'Particle Size',
      placeholder: 'Select one',
      options: ['Sand', 'Silt', 'Clay'],
      checkAnswer: (raw) => {
        const ok = raw.trim().toLowerCase() === 'clay';
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Clay.`,
          whyWrong: ok ? undefined : 'Clay has the highest total pore volume (most porous), even though its tiny pores make it the least permeable.',
          correctStep: 'Clay is the most porous.',
          workedSolution: ['Most porous = Clay; most permeable = Sand; most plant-available water = Silt.'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 2, label: 'Pre-lab 7 · p. 2 (Q6)' },
    },
    {
      id: 'dst-2',
      topicId: 'soil-texture-consistence',
      prompt: 'Which soil particle size class holds the MOST PLANT-AVAILABLE water at field capacity?',
      hintNote: 'Clay holds the most total water, but capillary tension locks most of it away from roots. Look for the intermediate particle size.',
      inputLabel: 'Particle Size',
      placeholder: 'Select one',
      options: ['Sand', 'Silt', 'Clay'],
      checkAnswer: (raw) => {
        const ok = raw.trim().toLowerCase() === 'silt';
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Silt.`,
          whyWrong: ok ? undefined : 'Clay traps water too tightly via capillary forces; Silt has intermediate porosity & permeability, storing the most plant-available water.',
          correctStep: 'Silt holds the most plant-available water.',
          workedSolution: ['Pre-lab 7 Q8: Silt stores the greatest amount of plant-available water at field capacity.'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Q8)' },
    },
    {
      id: 'dst-3',
      topicId: 'soil-texture-consistence',
      prompt: 'A soil sample is 30% sand and 20% clay. What must its % silt be, and which consistence test (worm test, squish test, or squeeze-and-release) varies most with clay content?',
      hintNote: 'Sand + Silt + Clay always equals 100%. For the consistence test, recall Lab 7 Q16–18: rolling a moist ped into 6 mm / 4 mm / 2 mm worms.',
      inputLabel: 'Enter % silt and consistence test name',
      placeholder: 'e.g., __% silt, ______ test',
      checkAnswer: (raw) => {
        const has50 = /50/.test(raw);
        const hasPlast = /plast|worm/i.test(raw);
        const ok = has50 && hasPlast;
        return {
          correct: ok,
          mistakeType: ok ? undefined : !has50 ? 'math error' : 'concept error',
          exactMissedStep: ok ? undefined : !has50 ? 'Percentages must sum to 100% (100 - 30 - 20 = 50% silt).' : 'Did not identify plasticity / worm test.',
          whyWrong: ok ? undefined : 'Sand + Silt + Clay = 100% (so 50% silt), and Lab 7 Q16–18 identify Plasticity (worm test) as varying most with clay content.',
          correctStep: '50% silt, plasticity (worm test).',
          workedSolution: ['1. % Silt = 100% - 30% - 20% = 50%.', '2. Plasticity (worm test) varies most across samples and best tracks clay content.'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 9, label: 'Lab 7 · p. 4 (Q16–Q18)' },
    },
    {
      id: 'dst-4',
      topicId: 'soil-texture-consistence',
      prompt: 'In Eau Claire County (Lab 7 Section 5), which sand parent material is well-sorted, subrounded-to-rounded quartz (good for frac sand)?',
      hintNote: 'Compare Lab 7 Samples 4 & 5: one is poorly sorted mixed minerals (radon hazard) and the other is well-sorted rounded quartz.',
      inputLabel: 'Parent Material Source',
      placeholder: 'Select one',
      options: ['Weathered local sandstone bedrock', 'Glacial outwash deposits'],
      checkAnswer: (raw) => {
        const ok = /sandstone|local/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Glacial outwash is poorly sorted, coarser, more angular, and a radon source.',
          whyWrong: ok ? undefined : 'Local sandstone bedrock weathers into fine-to-medium, well-sorted, rounded quartz grains ideal for frac sand.',
          correctStep: 'Weathered local sandstone bedrock.',
          workedSolution: ['Local sandstone bedrock = well-sorted, rounded quartz (frac sand).', 'Glacial outwash = poorly sorted, mixed minerals (radon hazard).'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 11, label: 'Lab 7 · p. 6 (Q32–Q33)' },
    },
  ],
  'soil-horizons-color': [
    {
      id: 'dsh-0a',
      topicId: 'soil-horizons-color',
      prompt: 'Graded Pre-lab 7 Fix (Q4, -1 pt): You already wrote that humus is decomposed plant/animal organic matter and colloidal (microscopic) in size. What is the THIRD required property of humus you omitted?',
      hintNote: 'Check Pre-lab 7 p. 1–2: the TA slashed "Describe how chemically reactive it is." in the prompt.',
      inputLabel: 'Missing Humus Property',
      placeholder: 'Select one',
      options: [
        'Highly chemically reactive (and mobile)',
        'Chemically inert and coarse-grained',
        'High color value (light gray)',
        'Impermeable aquiclude',
      ],
      checkAnswer: (raw) => {
        const ok = /chemically reactive/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Must state that humus is highly chemically reactive.',
          whyWrong: ok ? undefined : 'Pre-lab 7 Q4 awards 3 points: (1) decomposed organic matter, (2) colloidal/microscopic size, (3) highly chemically reactive.',
          correctStep: 'Highly chemically reactive.',
          workedSolution: ['Pre-lab 7 Q4 full 3-pt answer: decomposed plant/animal organic matter + colloidal (microscopic) size + highly chemically reactive.'],
        };
      },
      citation: { sourceId: 'graded-lab7', pdfPage: 2, label: 'Your Graded Pre-lab 7 · p. 2 (Q4)' },
    },
    {
      id: 'dsh-1',
      topicId: 'soil-horizons-color',
      prompt: 'Which Munsell soil color criterion best indicates organic matter / humus content?',
      hintNote: 'Think of the vertical black-to-white lightness scale on a Munsell page—dark brown to black soils have a low number here.',
      inputLabel: 'Munsell Criterion',
      placeholder: 'Select one',
      options: ['Hue', 'Value', 'Chroma'],
      checkAnswer: (raw) => {
        const ok = /^value$/i.test(raw.trim());
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Value.`,
          whyWrong: ok ? undefined : 'Value is the lightness/darkness scale (low Value = dark/black = high humus).',
          correctStep: 'Value.',
          workedSolution: ['Practice Q4: Value = humus; Chroma = concentration of iron oxides; Hue = type of iron oxide.'],
        };
      },
      citation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    },
    {
      id: 'dsh-2',
      topicId: 'soil-horizons-color',
      prompt: 'Which master soil horizon is characterized by WEATHERED MATERIAL LOST (eluviated) to underlying horizons?',
      hintNote: 'Match the first letter of "Eluviation" (material Exiting downward) vs. "Illuviation" (gains in the B horizon).',
      inputLabel: 'Master Horizon Letter',
      placeholder: 'Select one',
      options: ['O', 'A', 'E', 'B', 'C', 'R'],
      checkAnswer: (raw) => {
        const ok = /^E$/i.test(raw.trim());
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of E.`,
          whyWrong: ok ? undefined : 'E = Eluviation (Exit/loss of clay, oxides, cations); B = Illuviation (gains).',
          correctStep: 'E horizon.',
          workedSolution: ['O=organic, A=topsoil/humus+mineral, E=eluviated/lost, B=illuviated/gained, C=parent material, R=bedrock.'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 2, label: 'Pre-lab 7 · p. 2 (Q2e)' },
    },
    {
      id: 'dsh-3',
      topicId: 'soil-horizons-color',
      prompt: 'Two soils share Hue 10YR: Soil X is 10YR 4/2 and Soil Y is 10YR 4/6. Which soil likely has MORE iron oxides (better drained)?',
      hintNote: 'In "Hue Value/Chroma", the number after the slash is Chroma—higher Chroma means stronger pigment from oxidized iron.',
      inputLabel: 'Better-Drained Soil',
      placeholder: 'Select one',
      options: ['Soil X (10YR 4/2)', 'Soil Y (10YR 4/6)'],
      checkAnswer: (raw) => {
        const ok = /soil\s*y|4\/6/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : '4/2 has lower Chroma than 4/6.',
          whyWrong: ok ? undefined : 'Higher Chroma (6 vs. 2) indicates higher concentration of oxidized iron (well-drained conditions).',
          correctStep: 'Soil Y (10YR 4/6) — higher Chroma.',
          workedSolution: ['In Hue Value/Chroma, the number after the slash is Chroma. 6 > 2 → more iron oxides / better drained.'],
        };
      },
      citation: { sourceId: 'lab7-key', pdfPage: 7, label: 'Lab 7 · p. 2 (Q4–Q5)' },
    },
    {
      id: 'dsh-4',
      topicId: 'soil-horizons-color',
      prompt: 'Which Munsell criterion represents the TYPE of iron oxide minerals present?',
      hintNote: 'Chroma tracks the AMOUNT (concentration) of iron oxide; look for the criterion that identifies the actual color page (red vs. yellow-red).',
      inputLabel: 'Munsell Criterion',
      placeholder: 'Select one',
      options: ['Hue', 'Value', 'Chroma'],
      checkAnswer: (raw) => {
        const ok = /^hue$/i.test(raw.trim());
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Hue.`,
          whyWrong: ok ? undefined : 'Hue is the actual color page (red vs. yellow-red), reflecting the TYPE of iron oxide mineral; Chroma reflects its AMOUNT.',
          correctStep: 'Hue.',
          workedSolution: ['Hue = type of iron oxide · Chroma = concentration of iron oxide · Value = humus.'],
        };
      },
      citation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    },
  ],
  'climate-biomes': [
    {
      id: 'dcb-0a',
      topicId: 'climate-biomes',
      prompt: 'Graded Lab 6 Fix (Q18, -1 pt): On Lab 6 Q18 you wrote "orographic lifting" + "prevailing westerlies" and lost 1 pt. What should replace "prevailing westerlies" as the second atmospheric condition required for precipitation anywhere?',
      hintNote: 'Prevailing westerlies are a wind belt, not one of the two atmospheric prerequisites for rain. Think: Lifting mechanism + ____.',
      inputLabel: 'Second Atmospheric Condition',
      placeholder: 'Select one',
      options: [
        'Moist air masses (abundant water vapor from the Pacific)',
        'Prevailing westerlies',
        'Subtropical high pressure',
        'Permafrost',
      ],
      checkAnswer: (raw) => {
        const ok = /moist air/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Wind belts alone do not guarantee precipitation—you need moist air masses (water vapor) + a lifting mechanism.',
          whyWrong: ok ? undefined : 'Lab 6 Q18 asks for the TWO atmospheric conditions for precipitation anywhere: (1) Moist air masses and (2) Lifting mechanisms (orographic lifting).',
          correctStep: 'Moist air masses (water vapor) + Orographic lifting.',
          workedSolution: ['Lab 6 Q18 Key: Factor 1 = Moist air masses; Factor 2 = Lifting mechanisms (orographic lifting).'],
        };
      },
      citation: { sourceId: 'graded-lab6', pdfPage: 10, label: 'Your Graded Lab 6 · p. 5 (Q18)' },
    },
    {
      id: 'dcb-0b',
      topicId: 'climate-biomes',
      prompt: 'Graded Pre-lab 6 Fix (Q8, -1 pt): On Geosystems pp. 588–589, Eau Claire sits on the boundary of Midlatitude broadleaf & mixed forest and WHICH second biome?',
      hintNote: 'On Pre-lab 6 Q8 you wrote "midlatitude grasslands" and lost 1 pt. Think of the conifer/northern forest biome just north of Eau Claire.',
      inputLabel: 'Second Eau Claire Ecotone Biome',
      placeholder: 'Select one',
      options: [
        'Boreal / needleleaf and montane forest',
        'Midlatitude grasslands',
        'Mediterranean shrubland',
        'Warm desert and semidesert',
      ],
      checkAnswer: (raw) => {
        const ok = /boreal|needleleaf|montane/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Boreal/needleleaf and montane forest.`,
          whyWrong: ok ? undefined : 'Pre-lab 6 Q8 Key: Eau Claire lies on the transition between Midlatitude broadleaf & mixed forest and Boreal/needleleaf & montane forest.',
          correctStep: 'Boreal / needleleaf and montane forest.',
          workedSolution: ['Pre-lab 6 Q8: Eau Claire sits on the ecotone between Midlatitude broadleaf & mixed forest and Boreal/needleleaf & montane forest.'],
        };
      },
      citation: { sourceId: 'graded-lab6', pdfPage: 3, label: 'Your Graded Pre-lab 6 · p. 3 (Q8)' },
    },
    {
      id: 'dcb-1',
      topicId: 'climate-biomes',
      prompt: 'Match Tropical Rainforest to its 2-letter Köppen climate class (Practice Exam Q5).',
      hintNote: 'Tropical climates start with A, and year-round rain (no dry season, every P ≥ 6 cm) uses the modifier f.',
      inputLabel: '2-Letter Code',
      placeholder: 'Select one',
      options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'],
      checkAnswer: (raw) => {
        const ok = raw.trim().toLowerCase() === 'af';
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Af.`,
          whyWrong: ok ? undefined : 'Tropical rainforest aligns with Af (every T ≥ 18°C, every P ≥ 6 cm).',
          correctStep: 'Af.',
          workedSolution: ['Practice Q5: Rainforest = Af, Grassland = BS, Desert = BW, Broadleaf = Cf, Boreal = Df, Tundra = ET.'],
        };
      },
      citation: { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q5' },
    },
    {
      id: 'dcb-2',
      topicId: 'climate-biomes',
      prompt: 'Name the two atmospheric controlling factors that make the Pacific Northwest coast (Cfb/Cfc) so wet.',
      hintNote: 'Remember from lecture & Lab 6 Q18: precipitation anywhere requires (1) a source of moisture and (2) a mechanism that forces air upward over mountains.',
      inputLabel: 'Two controlling factors',
      placeholder: 'Enter both atmospheric factors',
      checkAnswer: (raw) => {
        const hasMoist = /moist|humid|water\s*vapor|air\s*mass/i.test(raw);
        const hasLift = /lift|orographic/i.test(raw);
        const ok = hasMoist && hasLift;
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : !hasMoist ? 'Missing "moist air masses".' : 'Missing "lifting mechanisms (orographic)".',
          whyWrong: ok ? undefined : 'Precipitation anywhere requires BOTH (1) moist air masses and (2) a lifting mechanism (orographic lifting here).',
          correctStep: 'Moist air masses + Lifting mechanisms (orographic lifting).',
          workedSolution: ['Lab 6 Q18: Factor 1 = Moist air masses; Factor 2 = Lifting mechanisms (orographic).'],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q18)' },
    },
    {
      id: 'dcb-3',
      topicId: 'climate-biomes',
      prompt: 'Match Broadleaf deciduous forest to its 2-letter Köppen climate class (Practice Exam Q5).',
      hintNote: 'Recall Lab 6 Q15–16: D climates pair with boreal/taiga forest, while mild mid-latitude C climates pair with broadleaf deciduous/mixed forest.',
      inputLabel: '2-Letter Code',
      placeholder: 'Select one',
      options: ['Af', 'BS', 'BW', 'Cf', 'Df', 'ET'],
      checkAnswer: (raw) => {
        const ok = raw.trim().toLowerCase() === 'cf';
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Cf.`,
          whyWrong: ok ? undefined : 'Broadleaf deciduous / temperate broadleaf forest aligns with Cf (C climates).',
          correctStep: 'Cf.',
          workedSolution: ['Lab 6 Q16 & Practice Q5: Broadleaf deciduous forest → Cf (C climates).'],
        };
      },
      citation: { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q5' },
    },
    {
      id: 'dcb-4',
      topicId: 'climate-biomes',
      prompt: 'Why is Arctic tundra (ET) NOT associated with a forest biome even though ET is a humid climate?',
      hintNote: 'Think about soil ground conditions (frozen subsoil), growing-season length, and incoming solar energy at high latitudes.',
      inputLabel: 'Plausible explanation',
      placeholder: 'Enter a plausible physical reason',
      checkAnswer: (raw) => {
        const ok = /permafrost|growing\s*season|cold|insolation|light|energy|trunk\s*shatter/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Did not mention cold/permafrost/short growing season/low insolation.',
          whyWrong: ok ? undefined : 'Lab 6 Q23 lists: short growing season, permafrost, minimal insolation/energy, cold air holding too little moisture, or trunk shatter.',
          correctStep: 'Short growing season, permafrost, and low insolation/energy prevent tree growth.',
          workedSolution: ['Lab 6 Q23: Any of permafrost, short growing season, low insolation/energy, trunk shatter, or cold dry air.'],
        };
      },
      citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q23)' },
    },
  ],
  'fluvial-landforms': [
    {
      id: 'dfl-1',
      topicId: 'fluvial-landforms',
      prompt: 'Half Moon Lake in Eau Claire is an example of which fluvial landform?',
      hintNote: 'Look at its horseshoe/crescent shape—a former meander bend of the Chippewa River that was cut off from the active channel.',
      inputLabel: 'Landform Name',
      placeholder: 'Select one',
      options: ['Oxbow lake', 'Alluvial terrace', 'Point bar', 'Delta'],
      checkAnswer: (raw) => {
        const ok = /oxbow/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Oxbow lake.`,
          whyWrong: ok ? undefined : 'Half Moon Lake is a classic cutoff meander (oxbow lake) of the Chippewa River.',
          correctStep: 'Oxbow lake.',
          workedSolution: ['Pre-lab 9 Q6: Half Moon Lake = oxbow lake.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 2, label: 'Pre-lab 9 · p. 2 (Q6)' },
    },
    {
      id: 'dfl-2',
      topicId: 'fluvial-landforms',
      prompt: 'On a black-and-white stereo photo, why is the active Yukon River a lighter shade of gray than its nearby oxbow lakes?',
      hintNote: 'Think about what moving river water carries that reflects light (and settles out in still oxbow water).',
      inputLabel: 'Explanation',
      placeholder: 'Explain what causes the lighter tone',
      checkAnswer: (raw) => {
        const ok = /suspend|sediment|mud|silt|turbid/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Did not mention suspended sediment load (muddy water).',
          whyWrong: ok ? undefined : 'Lab 9 Q8: The active river has a high suspended sediment load (muddy), reflecting more light than still oxbow lakes.',
          correctStep: 'High suspended load (muddy water).',
          workedSolution: ['Lab 9 Q8: Active river carries a high suspended sediment load (light gray); still oxbow water settles out sediment (dark gray).'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q8)' },
    },
    {
      id: 'dfl-3',
      topicId: 'fluvial-landforms',
      prompt: 'Which type of stream has JUST ENOUGH power to transport its sediment load and builds a wide floodplain by migrating laterally?',
      hintNote: 'Compare Lab 9 Q5: one type has EXCESS power and downcuts narrow canyons, while the other is in balance and shifts side-to-side.',
      inputLabel: 'Stream Type',
      placeholder: 'Select one',
      options: ['Graded stream', 'Ungraded stream'],
      checkAnswer: (raw) => {
        const ok = /^graded/i.test(raw.trim());
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Ungraded streams have EXCESS power and downcut canyons without floodplains.',
          whyWrong: ok ? undefined : 'Graded streams balance power and load, shifting laterally to build floodplains.',
          correctStep: 'Graded stream.',
          workedSolution: ['Lab 9 Q5: Graded = lateral migration + floodplain; Ungraded = excess power + downcutting canyon.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q5)' },
    },
    {
      id: 'dfl-4',
      topicId: 'fluvial-landforms',
      prompt: 'On UWEC’s campus, upper campus sits on an extensive flat surface that was once the floodplain of the Chippewa River (10,000–25,000 years ago). What landform is this?',
      hintNote: 'What do we call an abandoned floodplain left stepped above a river after downcutting?',
      inputLabel: 'Landform Name',
      placeholder: 'Select one',
      options: ['Alluvial (stream) terrace', 'Point bar', 'Cutbank', 'Braided bar'],
      checkAnswer: (raw) => {
        const ok = /terrace/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Alluvial terrace.`,
          whyWrong: ok ? undefined : 'An abandoned former floodplain elevated above the modern river is an alluvial (stream) terrace.',
          correctStep: 'Alluvial (stream) terrace.',
          workedSolution: ['Pre-lab 9 Q5: Upper campus sits on an alluvial (stream) terrace.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 2, label: 'Pre-lab 9 · p. 2 (Q5)' },
    },
  ],
  'flood-frequency': [
    {
      id: 'dff-1',
      topicId: 'flood-frequency',
      prompt: 'A gage record spans n = 99 years. Calculate the estimated recurrence interval (RI) for the m = 5th largest flood.',
      hintNote: 'Use est. RI = (n + 1) / m. Remember to add 1 to n before dividing by rank m.',
      inputLabel: 'Recurrence Interval (years)',
      placeholder: 'Enter number of years',
      unitHint: 'yrs',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 20) <= 0.1;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : 'setup error',
          exactMissedStep: ok ? undefined : `Got ${raw || '(blank)'} instead of 20 years.`,
          whyWrong: ok ? undefined : 'Use est. RI = (n + 1) / m = (99 + 1) / 5 = 100 / 5 = 20 years.',
          correctStep: '20 years.',
          workedSolution: ['est. RI = (n + 1) / m = (99 + 1) / 5 = 20 years.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (RI Formula)' },
    },
    {
      id: 'dff-2',
      topicId: 'flood-frequency',
      prompt: 'A flood discharge has a recurrence interval RI = 25 years. What is its exceedance probability (%P, round to 0.01%)?',
      hintNote: 'Use %P = (1 / RI) × 100. Don’t forget to multiply by 100 so your answer is a percentage!',
      inputLabel: 'Exceedance Probability (%P)',
      placeholder: 'Enter percentage (e.g., _.__%)',
      unitHint: '%',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 4) <= 0.05;
        const dec = num !== null && Math.abs(num - 0.04) <= 0.005;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : dec ? 'units error' : 'math error',
          exactMissedStep: ok ? undefined : dec ? 'Forgot × 100 to convert 0.04 into 4.00%.' : `Got ${raw || '(blank)'} instead of 4.00%.`,
          whyWrong: ok ? undefined : '%P = (1 / RI) × 100 = (1 / 25) × 100 = 4.00%.',
          correctStep: '4.00%.',
          workedSolution: ['%P = (1 / 25) × 100 = 4.00%.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (Q17)' },
    },
    {
      id: 'dff-3',
      topicId: 'flood-frequency',
      prompt: 'According to statistical theory, what is the recurrence interval (RI) of the mean annual flood?',
      hintNote: 'Practice Exam Q11 calls this constant out specifically from Lab 9 Q15—it is a number slightly above 2 years (to two decimal places).',
      inputLabel: 'Mean Annual Flood RI (years)',
      placeholder: 'Enter years (to 0.01)',
      unitHint: 'yrs',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 2.33) <= 0.02;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Entered ${raw || '(blank)'} instead of 2.33 years.`,
          whyWrong: ok ? undefined : 'Lab 9 Q15 and Practice Q11 specify that the mean annual flood has RI = 2.33 years.',
          correctStep: '2.33 years.',
          workedSolution: ['Theoretical RI of the mean annual flood = 2.33 years.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (Q15)' },
    },
    {
      id: 'dff-4',
      topicId: 'flood-frequency',
      prompt: 'A town’s park floods whenever river discharge reaches an RI of 2.0 years. On average, how many times in 24 years should the park expect to flood?',
      hintNote: 'Expected occurrences = Total time span ÷ Recurrence Interval (T / RI).',
      inputLabel: 'Expected Floods (whole number)',
      placeholder: 'Enter whole number',
      unitHint: 'times',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 12) <= 0.1;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : 'math error',
          exactMissedStep: ok ? undefined : `Calculated ${raw || '(blank)'} instead of 12.`,
          whyWrong: ok ? undefined : 'Expected occurrences = Time span ÷ RI = 24 ÷ 2.0 = 12 times.',
          correctStep: '12 times.',
          workedSolution: ['Expected times = 24 years ÷ 2.0 years = 12 times.'],
        };
      },
      citation: { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (Q19)' },
    },
  ],
  'aerial-photo-interpretation': [
    {
      id: 'da-0a',
      topicId: 'aerial-photo-interpretation',
      prompt: 'Graded Lab 8 Exam Watchout (Q29): Using ALTITUDE ZONATION, why are trees more abundant on the higher Southwest portion of Black Mesa, AZ than the lower Northeast portion?',
      hintNote: 'On Lab 8 Q29 you mentioned "glaciers", which don’t drive modern Arizona vegetation! Think of how temperature and orographic precipitation change as elevation increases.',
      inputLabel: 'Correct Altitude Zonation Explanation',
      placeholder: 'Select one',
      options: [
        'Higher elevation is cooler (less evaporation) and gets more orographic precipitation, keeping soil wetter for trees',
        'Higher elevation is less affected by glaciers and receives less precipitation',
        'Lower elevation has permafrost that blocks tree roots',
        'Lower elevation receives more consistent precipitation',
      ],
      checkAnswer: (raw) => {
        const ok = /cooler/i.test(raw) && /orographic/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Altitude zonation in the semi-arid SW is driven by cooler temperatures + more orographic precipitation at higher elevations.',
          whyWrong: ok ? undefined : 'Higher elevations are cooler (lower evaporation) and force air up (orographic precipitation), supplying enough moisture for forest.',
          correctStep: 'Higher elevation = cooler + more orographic precipitation → wetter soils supporting trees.',
          workedSolution: ['Lab 8 Q29 Key: Higher SW elevation is cooler and gets more orographic rainfall, leaving wetter soils that support trees.'],
        };
      },
      citation: { sourceId: 'graded-lab8', pdfPage: 12, label: 'Your Graded Lab 8 · p. 7 (Q29)' },
    },
    {
      id: 'da-0b',
      topicId: 'aerial-photo-interpretation',
      prompt: 'Graded Lab 8 Exam Watchout (Q1f & Q25): In the Northern Hemisphere (north at TOP), which direction do building shadows point at MID-MORNING, and why aren’t Mammoth Cave valleys completely forested?',
      hintNote: 'Mid-morning sun is in the SE (shadows fall OPPOSITE the sun!). Near Mammoth Cave, compare steep hills vs. flat fertile valley floors.',
      inputLabel: 'Shadow Direction & Mammoth Cave Reason',
      placeholder: 'Select one',
      options: [
        'Shadows point NW (sun in SE); flat fertile valleys were cleared for farming while steep hills stayed forested',
        'Shadows point NE (sun in SE); valleys lack consistent precipitation',
        'Shadows point SE (sun in NW); valleys have permafrost',
        'Shadows point NE (sun in SW); steep hills are farmed',
      ],
      checkAnswer: (raw) => {
        const ok = /point NW/i.test(raw) && /farming/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Morning sun in SE casts shadows to the NW (not NE!), and Mammoth Cave valleys are cleared for farming.',
          whyWrong: ok ? undefined : 'Shadows always fall directly opposite the sun (SE sun → NW shadows), and human agriculture cleared the flat Mammoth Cave valleys.',
          correctStep: 'Shadows point NW; flat valleys cleared for farming while steep hills stay forested.',
          workedSolution: [
            'Lab 8 Q1f: Mid-morning sun is in the SE → shadows point NW (NE shadows mean mid-afternoon!).',
            'Lab 8 Q25: Flat fertile valleys are farmed; steep rocky hills/ridges remain forested.',
          ],
        };
      },
      citation: { sourceId: 'graded-lab8', pdfPage: 6, label: 'Your Graded Lab 8 · p. 1 (Q1f)' },
    },
    {
      id: 'da-1',
      topicId: 'aerial-photo-interpretation',
      prompt: 'North is to the TOP of an aerial photo and building shadows fall on the NORTHWEST sides of buildings. What time of day was the photo taken?',
      hintNote: 'Shadows always fall directly OPPOSITE the sun. If shadows point NW, where is the sun in the sky?',
      inputLabel: 'Time of Day',
      placeholder: 'Select one',
      options: ['Sunrise', 'Mid-morning', 'Noon', 'Mid-afternoon', 'Sunset'],
      checkAnswer: (raw) => {
        const ok = /mid-morning/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Mid-morning.`,
          whyWrong: ok ? undefined : 'Shadows on the NW sides mean the sun is in the SE sky, which is mid-morning (Lab 8 Q1d–f).',
          correctStep: 'Mid-morning (property: Shadow).',
          workedSolution: ['Lab 8 Q1d–f: NW shadows → sun in SE sky → mid-morning.'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 7, label: 'Lab 8 · p. 1 (Q1d–f)' },
    },
    {
      id: 'da-2',
      topicId: 'aerial-photo-interpretation',
      prompt: 'Approximately what percentage of overlap between adjacent aerial photos along a flight line is required for 3-D stereoscopic viewing?',
      hintNote: 'Check Lab 8 p. 2 (Stereoscopic Viewing, Fig. 1): it is just over half of each photograph.',
      inputLabel: 'Overlap Percentage',
      placeholder: 'Enter percentage',
      checkAnswer: (raw) => {
        const ok = /60/.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Entered "${raw || '(blank)'}" instead of 60%.`,
          whyWrong: ok ? undefined : 'Lab 8 p. 2 specifies adjacent aerial photos along a flight line overlap by approximately 60%.',
          correctStep: '60% overlap.',
          workedSolution: ['Lab 8 p. 2: Adjacent photos overlap ~60% so a stereoscope fuses them into a 3-D relief view.'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Stereovision)' },
    },
    {
      id: 'da-3',
      topicId: 'aerial-photo-interpretation',
      prompt: 'Why are erosion channels carved by flowing water more extensive and visible across Death Valley than across central Pennsylvania on aerial stereo pairs?',
      hintNote: 'Compare plant cover in an arid desert vs. a humid forest—how does bare ground affect infiltration vs. surface runoff?',
      inputLabel: 'Explanation',
      placeholder: 'Explain the role of vegetation & runoff',
      checkAnswer: (raw) => {
        const ok = /vegetat|plant|bare|infiltrat|runoff|arid|dry/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Did not mention lack of vegetation / less infiltration / more runoff.',
          whyWrong: ok ? undefined : 'Lab 8 Q37: Death Valley lacks vegetation, causing less infiltration and more surface runoff across bare ground.',
          correctStep: 'Lack of vegetation leads to less infiltration and more surface runoff across bare ground.',
          workedSolution: ['Lab 8 Q35–37: Death Valley has bare ground (no vegetation) → less infiltration, more runoff, and clear channel tone/pattern.'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 14, label: 'Lab 8 · p. 8 (Q35–Q37)' },
    },
    {
      id: 'da-4',
      topicId: 'aerial-photo-interpretation',
      prompt: 'A meteorite crater measures 3.0 cm wide on a 1:40,000 aerial stereogram. Compute its real ground width in METERS (include units).',
      hintNote: 'Multiply photo cm × RF denominator (40,000) to get real cm, then divide by 100 cm/m to convert to meters.',
      inputLabel: 'Crater Width (meters)',
      placeholder: 'Enter value with units (m)',
      unitHint: 'm',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const unitOk = /\bm\b|meter/i.test(raw) && !/cm/i.test(raw);
        const ok = num !== null && Math.abs(num - 1200) <= 20 && unitOk;
        const forgotDiv = num !== null && Math.abs(num - 120000) <= 500;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : forgotDiv || !unitOk ? 'units error' : 'math error',
          exactMissedStep: ok
            ? undefined
            : forgotDiv
              ? 'Forgot to convert 120,000 cm to meters (÷ 100).'
              : !unitOk
                ? 'Include meters (m) as units.'
                : `Calculated "${raw}" instead of 1,200 m.`,
          whyWrong: ok ? undefined : '3.0 cm × 40,000 = 120,000 cm ÷ 100 cm/m = 1,200 m.',
          correctStep: '1,200 m.',
          workedSolution: ['3.0 cm × 40,000 = 120,000 cm.', '120,000 cm ÷ 100 cm/m = 1,200 m.'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 10, label: 'Lab 8 · p. 4 (Q10)' },
    },
  ],
  'geologic-time-hazards': [
    {
      id: 'dg-0a',
      topicId: 'geologic-time-hazards',
      prompt: 'Graded Lab 8 Fix (Q19 & Q33, -2 pts): Using a 1:24,000 USGS topographic map (NOT a 1:33,000 photo!), a drumlin measures 0.75 inches wide from BASE to BASE across its highest point. Calculate its ground width in FEET (include units).',
      hintNote: 'On Lab 8 Q19 you accidentally used the 1:33,000 photo scale on a topo map, and on Q33 you measured only the tiny 0.2 in crest loop! Compute 0.75 in × 24,000 ÷ 12 in/ft.',
      inputLabel: 'Drumlin Width (feet)',
      placeholder: 'Enter value with units (ft)',
      unitHint: 'ft',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const unitOk = /ft|feet|foot/i.test(raw);
        const ok = num !== null && Math.abs(num - 1500) <= 15 && unitOk;
        const forgotDiv = num !== null && Math.abs(num - 18000) <= 100;
        const wrongScale = num !== null && Math.abs(num - 2062.5) <= 25;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : wrongScale ? 'setup error' : forgotDiv || !unitOk ? 'units error' : 'math error',
          exactMissedStep: ok
            ? undefined
            : wrongScale
              ? 'Used 1:33,000 instead of the 1:24,000 topographic map scale!'
              : forgotDiv
                ? 'Forgot to convert 18,000 inches to feet (÷ 12).'
                : !unitOk
                  ? 'Include feet (ft) as units.'
                  : `Calculated "${raw}" instead of 1,500 ft.`,
          whyWrong: ok ? undefined : '0.75 in × 24,000 = 18,000 inches; 18,000 in ÷ 12 in/ft = 1,500 ft.',
          correctStep: '1,500 ft.',
          workedSolution: [
            '1. Use the topographic map scale (1:24,000): 0.75 in × 24,000 = 18,000 inches.',
            '2. Convert inches to feet: 18,000 in ÷ 12 in/ft = 1,500 ft.',
          ],
        };
      },
      citation: { sourceId: 'graded-lab8', pdfPage: 10, label: 'Your Graded Lab 8 · p. 5 (Q19)' },
    },
    {
      id: 'dg-0b',
      topicId: 'geologic-time-hazards',
      prompt: 'Graded Pre-lab 8 Fix (Q21, -1 pt): During the May 18, 1980 eruption of Mt. St. Helens, which occurred FIRST?',
      hintNote: 'On Pre-lab 8 Q21 you circled "Lateral Blast" and lost 1 pt. Remember what uncapped the volcano’s north flank to release the pressurized blast.',
      inputLabel: 'First Event',
      placeholder: 'Select one',
      options: ['Landslide (debris avalanche)', 'Lateral blast', 'Ash cloud collapse', 'Lava dome eruption'],
      checkAnswer: (raw) => {
        const ok = /landslide/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'The north-flank LANDSLIDE happened first, depressurizing the magma chamber and triggering the lateral blast.',
          whyWrong: ok ? undefined : 'Pre-lab 8 Q21: A M5.1 quake triggered the north-flank landslide FIRST, which then unleashed the northward lateral blast.',
          correctStep: 'Landslide occurred first.',
          workedSolution: ['May 18, 1980 sequence: Earthquake → North-flank LANDSLIDE → depressurization → Northward LATERAL BLAST.'],
        };
      },
      citation: { sourceId: 'graded-lab8', pdfPage: 5, label: 'Your Graded Pre-lab 8 · p. 6 (Q21)' },
    },
    {
      id: 'dg-1',
      topicId: 'geologic-time-hazards',
      prompt: 'In an undisturbed stack, shale (C) lies beneath limestone (B), which lies beneath sandstone (A). A basalt dike (D) cuts C, B, and A, and a fault (E) offsets C, B, A, and D. List them from OLDEST to YOUNGEST.',
      hintNote: 'Superposition: bottom bed is oldest → stack upward. Cross-Cutting: any dike or fault is younger than every feature it cuts. Double-check the direction requested (Oldest → Youngest)!',
      inputLabel: 'Oldest → Youngest (comma-separated letters)',
      placeholder: 'Enter 5 letters oldest to youngest',
      checkAnswer: (raw) => {
        const seq = raw.toUpperCase().replace(/[^A-Z]/g, '');
        const ok = seq === 'CBADE';
        const rev = seq === 'EDABC';
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : rev ? 'Listed youngest → oldest instead of oldest → youngest!' : `Entered "${raw}" instead of C, B, A, D, E.`,
          whyWrong: ok ? undefined : 'Bottom bed C is oldest (Superposition), then B, then A; dike D cuts all 3; fault E cuts D last (Cross-Cutting).',
          correctStep: 'C, B, A, D, E.',
          workedSolution: ['Superposition: C → B → A.', 'Cross-Cutting: D cuts C/B/A; E cuts everything → C, B, A, D, E.'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Q11)' },
    },
    {
      id: 'dg-2',
      topicId: 'geologic-time-hazards',
      prompt: 'Which ocean are the majority of global earthquakes and active volcanic eruptions located around?',
      hintNote: 'Think of the "Ring of Fire" subduction zones from Pre-lab 8 Sections 3 & 4.',
      inputLabel: 'Ocean Name',
      placeholder: 'Select one',
      options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
      checkAnswer: (raw) => {
        const ok = /pacific/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of Pacific Ocean.`,
          whyWrong: ok ? undefined : 'Pre-lab 8 Q12 & Q18: Most global seismic and volcanic activity rings the Pacific Ocean.',
          correctStep: 'Pacific Ocean.',
          workedSolution: ['Pre-lab 8 Q12 & Q18: Pacific Ocean (Ring of Fire).'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 5, label: 'Pre-lab 8 · p. 5 (Q12)' },
    },
    {
      id: 'dg-3',
      topicId: 'geologic-time-hazards',
      prompt: 'On a topographic map, a cinder cone rim reaches 8,165 ft and the Visitor Center below sits at 7,250 ft. What is the topographic relief (include units)?',
      hintNote: 'Topographic relief = Highest elevation − Lowest elevation. Remember to include feet (ft).',
      inputLabel: 'Topographic Relief (feet)',
      placeholder: 'Enter value with units (ft)',
      unitHint: 'ft',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const unitOk = /ft|feet|foot/i.test(raw);
        const ok = num !== null && Math.abs(num - 915) <= 5 && unitOk;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : num === 915 && !unitOk ? 'units error' : 'math error',
          exactMissedStep: ok ? undefined : num === 915 ? 'Missing units (feet / ft).' : `Got "${raw}" instead of 915 ft.`,
          whyWrong: ok ? undefined : 'Relief = Highest elevation − Lowest elevation = 8,165 ft − 7,250 ft = 915 ft.',
          correctStep: '915 ft.',
          workedSolution: ['Relief = 8,165 ft − 7,250 ft = 915 ft (Lab 8 Q3).'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 9, label: 'Lab 8 · p. 3 (Q3)' },
    },
    {
      id: 'dg-4',
      topicId: 'geologic-time-hazards',
      prompt: 'On the USGS volcano types list (Pre-lab 8 Q23), a cinder cone is one type. Which pair names the other two main types of volcanoes?',
      hintNote: 'Think of Mt. St. Helens (steep layered volcano) and Kīlauea (broad gently sloping Hawaiian volcano).',
      inputLabel: 'Other Two Volcano Types',
      placeholder: 'Select one',
      options: [
        'Composite volcano (Stratovolcano) & Shield volcano',
        'Caldera & Drumlin',
        'Rift valley & Oxbow',
        'Batholith & Alluvial terrace',
      ],
      checkAnswer: (raw) => {
        const ok = /composite/i.test(raw) && /shield/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}".`,
          whyWrong: ok ? undefined : 'Pre-lab 8 Q23: Cinder cone, Composite Volcano (Stratovolcano), and Shield Volcano (or Lava Dome).',
          correctStep: 'Composite volcano (Stratovolcano) & Shield volcano (or Lava Dome).',
          workedSolution: ['Pre-lab 8 Q23: Cinder cone, Composite (Stratovolcano), Shield (or Lava Dome).'],
        };
      },
      citation: { sourceId: 'lab8-key', pdfPage: 6, label: 'Pre-lab 8 · p. 6 (Q23)' },
    },
  ],
  'slope-gradient-knickpoints': [
    {
      id: 'dsl-1',
      topicId: 'slope-gradient-knickpoints',
      prompt: 'A ski run starts at 3,400 m elevation and ends at 2,400 m over a horizontal run of 4,000 m. Compute the % slope (round to nearest 0.1%).',
      hintNote: 'Find rise = 3,400 − 2,400, confirm rise and run are both in meters, then compute (rise / run) × 100.',
      inputLabel: 'Percent Slope (%)',
      placeholder: 'Enter % slope',
      unitHint: '%',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 25) <= 0.2;
        const dec = num !== null && Math.abs(num - 0.25) <= 0.01;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : dec ? 'units error' : 'math error',
          exactMissedStep: ok ? undefined : dec ? 'Forgot × 100 to convert 0.25 to 25.0%.' : `Got "${raw}" instead of 25.0%.`,
          whyWrong: ok ? undefined : 'rise = 1,000 m, run = 4,000 m → (1,000 / 4,000) × 100 = 25.0%.',
          correctStep: '25.0%.',
          workedSolution: ['rise = 3,400 − 2,400 = 1,000 m.', '% slope = (1,000 / 4,000) × 100 = 25.0%.'],
        };
      },
      citation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Q10)' },
    },
    {
      id: 'dsl-2',
      topicId: 'slope-gradient-knickpoints',
      prompt: 'A hillslope has a rise of 100 ft and a horizontal run of 100 ft. What is its slope in DEGREES (°)?',
      hintNote: 'Use ° slope = invtan(rise / run) in DEGREES mode—this is Lab 5’s calculator degree-mode sanity check!',
      inputLabel: 'Degree Slope (°)',
      placeholder: 'Enter degrees',
      unitHint: '°',
      checkAnswer: (raw) => {
        const num = parseFirstNumber(raw);
        const ok = num !== null && Math.abs(num - 45) <= 0.2;
        const rad = num !== null && Math.abs(num - 0.785) <= 0.05;
        return {
          correct: ok,
          mistakeType: !raw.trim() ? 'ran out of time' : ok ? undefined : rad ? 'units error' : 'setup error',
          exactMissedStep: ok ? undefined : rad ? '0.785 is in RADIANS—switch calculator to DEGREES mode!' : `Got "${raw}" instead of 45°.`,
          whyWrong: ok ? undefined : 'invtan(100 / 100) = invtan(1) = 45° (a 100% slope is 45°).',
          correctStep: '45°.',
          workedSolution: ['° slope = invtan(100 ft / 100 ft) = invtan(1) = 45°.'],
        };
      },
      citation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Degree Mode Note)' },
    },
    {
      id: 'dsl-3',
      topicId: 'slope-gradient-knickpoints',
      prompt: 'How can you tell which of two slopes on a topographic map is steeper WITHOUT doing any math (Lab 5 Q15)?',
      hintNote: 'Look at the spacing between adjacent contour lines on the map.',
      inputLabel: 'Explanation',
      placeholder: 'Explain what contour spacing shows',
      checkAnswer: (raw) => {
        const ok = /contour|closer|tight|near|packed/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : 'Did not mention that closer contour lines indicate a steeper slope.',
          whyWrong: ok ? undefined : 'Lab 5 Q15: Contour lines that are closer together indicate a steeper slope.',
          correctStep: 'Contour lines that are closer together indicate a steeper slope.',
          workedSolution: ['Lab 5 Q15: Closer contour lines mean elevation changes rapidly over a short run → steeper slope.'],
        };
      },
      citation: { sourceId: 'lab5-key', pdfPage: 12, label: 'Lab 5 · p. 8 (Q15)' },
    },
    {
      id: 'dsl-4',
      topicId: 'slope-gradient-knickpoints',
      prompt: 'In Prof. Jol’s Nov 24 lecture (Slides 85 & 91), what is the term for an abrupt change in gradient along a stream’s longitudinal profile?',
      hintNote: 'Starts with k (or n) — also mentioned on Practice Exam Q9!',
      inputLabel: 'Fluvial Term',
      placeholder: 'Select one',
      options: ['(K)nickpoint', 'Base level', 'Point bar', 'Alluvial terrace'],
      checkAnswer: (raw) => {
        const ok = /nickpoint/i.test(raw);
        return {
          correct: ok,
          mistakeType: ok ? undefined : 'concept error',
          exactMissedStep: ok ? undefined : `Selected "${raw || '(blank)'}" instead of (K)nickpoint.`,
          whyWrong: ok ? undefined : 'Nov 24 Slide 85 defines a (k)nickpoint as an abrupt change in gradient along a longitudinal profile.',
          correctStep: '(K)nickpoint.',
          workedSolution: ['Nov 24 Slide 85: (k)nickpoint = abrupt change in gradient along a longitudinal profile.'],
        };
      },
      citation: { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slides 80–85' },
    },
  ],
};
