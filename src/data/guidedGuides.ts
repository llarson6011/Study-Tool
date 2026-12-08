export interface TopicGuidedScaffold {
  whatFiguringOut: string;
  symbolsAndTerms: { term: string; meaning: string }[];
  howToSpotNumbers: string;
  whyMethodWorks: string;
  originalDiagramNote: {
    label: string;
    sourceId: string;
    pdfPage: number;
    description: string;
  };
  prerequisiteBackToBasics: {
    title: string;
    plainIdea: string;
    microSteps: string[];
  };
}

export const TOPIC_GUIDED_SCAFFOLDS: Record<string, TopicGuidedScaffold> = {
  'koppen-classification': {
    whatFiguringOut:
      'Turning a 12-month table of temperature and precipitation into a 2- or 3-letter climate code by answering Yes/No questions in exact order on your professor’s flowchart.',
    symbolsAndTerms: [
      { term: 'T (MMT)', meaning: 'Mean Monthly Temperature (°C) — one single month in the top row.' },
      { term: 'P (MMP)', meaning: 'Mean Monthly Precipitation (cm) — one single month in the bottom row.' },
      { term: 'MAT / MAP', meaning: 'Annual temperature average / annual precipitation SUM (far-right Year column).' },
      { term: 'w / s / f', meaning: 'w = dry winter (< 1/10 wettest summer) · s = dry summer (< 1/3 wettest winter, C only) · f = no dry season.' },
    ],
    howToSpotNumbers:
      'Step 0: Circle N or S latitude to lock in Summer vs. Winter. Then scan ONLY the single coldest T, single hottest T, count of months ≥ 10°C, and the single driest/wettest monthly P values—never average or sum months for w or s!',
    whyMethodWorks:
      'Plants don’t care about yearly averages alone—they live or die by extremes (freezing winters, hot growing seasons, and severe seasonal droughts). Dividing wettest summer by 10 (for w) vs. wettest winter by 3 (for s) accounts for higher evaporation in summer.',
    originalDiagramNote: {
      label: 'Professor’s Köppen Flowchart (Pre-lab 6 · p. 4)',
      sourceId: 'lab6-key',
      pdfPage: 4,
      description: 'Exact Yes/No decision tree used on Lab Exam 2 (plus Graphs 1 & 2 on p. 5).',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Two Single Months, One Comparison',
      plainIdea:
        'Forget all 12 months at once. First find which 6 months are Summer and which 6 are Winter. Then circle just ONE bar in Winter (the shortest) and ONE bar in Summer (the tallest).',
      microSteps: [
        'Northern Hemisphere: Summer = Apr–Sep, Winter = Oct–Mar (Southern flips them!).',
        'For dry winter (w): take the tallest Summer bar, divide by 10, and ask: is the shortest Winter bar strictly smaller (<)?',
        'If YES → w. If NO (on C climates), test dry summer (s): divide tallest Winter bar by 3 and ask if shortest Summer bar is strictly smaller (<). If both fail → f!',
      ],
    },
  },
  'climate-biomes': {
    whatFiguringOut:
      'Connecting regional climate codes (Af, BW, BS, Cf, Df, ET) to the major plant communities (biomes) they support—and explaining WHY coastal climates shift from wet rainforest to dry Mediterranean scrub.',
    symbolsAndTerms: [
      { term: 'Moist Air Masses', meaning: 'Condition #1 for precipitation: air must actually carry water vapor (e.g., off the Pacific).' },
      { term: 'Lifting Mechanism', meaning: 'Condition #2 for precipitation: air must rise, cool, and condense (e.g., orographic mountains).' },
      { term: 'Subtropical High', meaning: 'Sinking/descending high-pressure air (~30°N) that warms and dries air, blocking summer rain in California.' },
      { term: 'ET (Tundra)', meaning: 'Humid climate with NO forest because every month is < 10°C (short growing season, permafrost, low energy).' },
    ],
    howToSpotNumbers:
      'Look for latitude (polar ~65°N+ vs. midlatitude 30–50°N vs. equator 0°) and whether the question asks for a 2-letter biome match (ET, BS, BW, Af, Cf, Df) or a West Coast control (Moist Air + Lifting vs. Subtropical High).',
    whyMethodWorks:
      'Air can only rain when it rises and cools (condensation). Sinking air under the Subtropical High warms up as it compresses, evaporating clouds—creating Mediterranean dry summers (Csa/Csb) and deserts (BWh).',
    originalDiagramNote: {
      label: 'Lab 6 Biomes & Controls Key (Lab 6 · p. 5)',
      sourceId: 'lab6-key',
      pdfPage: 10,
      description: 'Official answers for Q17–Q23 (West Coast transect, deserts, grasslands, and tundra).',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Rising Air = Rain, Sinking Air = Dry',
      plainIdea:
        'Precipitation always needs TWO ingredients: wet air + something pushing it upward. Take away the lift (or push air downward with Subtropical High Pressure) and the rain stops.',
      microSteps: [
        'Pacific NW (Oregon/WA) = Moist ocean air + mountains lifting it → wet conifer rainforest (Cfb/Cfc).',
        'Coastal California = Subtropical High Pressure pushes air DOWN → dry summers, drought scrub (Csa/Csb).',
        'Memorize the 6 biome pairs: Tundra=ET, Grassland=BS, Rainforest=Af, Desert=BW, Broadleaf=Cf, Conifer=Df.',
      ],
    },
  },
  'soil-horizons-color': {
    whatFiguringOut:
      'Reading a soil profile from top to bottom (O → A → E → B → C → R) and decoding a Munsell color code (like 10YR 3/4) into humus and iron oxide clues.',
    symbolsAndTerms: [
      { term: 'Hue (e.g. 10YR)', meaning: 'Which color page — tells you the TYPE of iron oxide mineral.' },
      { term: 'Value (e.g. 3/)', meaning: 'Darkness to lightness (vertical) — low number = dark = rich ORGANIC MATTER (humus).' },
      { term: 'Chroma (e.g. /4)', meaning: 'Color vividness/purity (horizontal) — high number = high AMOUNT (concentration) of iron oxide.' },
      { term: 'Eluviation vs. Illuviation', meaning: 'E horizon = Exit/leached pale zone; B horizon = Bank/accumulated clay & iron zone.' },
    ],
    howToSpotNumbers:
      'In a Munsell code like 10YR 3/4, split it into 3 pieces: Page = Hue (10YR), Numerator = Value (3), Denominator = Chroma (4). Remember: Humus darkens Value; Iron oxides tint Hue and strengthen Chroma.',
    whyMethodWorks:
      'Rainwater percolates downward, dissolving organic acids in O/A, stripping minerals out of E (leaving pale quartz sand), and depositing clay and oxidized iron into B—creating distinct color bands you can read like a story.',
    originalDiagramNote: {
      label: 'Munsell Color Criteria (Lab 7 · p. 1)',
      sourceId: 'lab7-key',
      pdfPage: 6,
      description: 'Official Lab 7 soil color table & Practice Q4 exact Munsell criteria.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: H-V-C Memory Hook',
      plainIdea:
        'Think of paint: Hue = which paint color (type of iron), Value = how much black humus is mixed in (darkness), Chroma = how strongly pigmented (amount of iron).',
      microSteps: [
        'Low Value (2 or 3) = dark topsoil = lots of humus (A horizon).',
        'High Chroma (6 or 8) = bright rusty/ochre color = lots of iron oxide (B horizon).',
        'Pale/white E horizon = Exit zone where water washed clay and iron away.',
      ],
    },
  },
  'soil-texture-consistence': {
    whatFiguringOut:
      'Reading % Sand, % Silt, and % Clay off the USDA Textural Triangle and predicting how water and buildings behave in that soil (permeability, plasticity, and land use).',
    symbolsAndTerms: [
      { term: 'Sand (largest)', meaning: 'Gritty feel · huge pores → HIGHEST permeability (fastest drainage), zero ribbon.' },
      { term: 'Silt (medium)', meaning: 'Floury/silky feel · holds the MOST plant-available water (neither drains too fast nor locks water).' },
      { term: 'Clay (smallest)', meaning: 'Smooth long ribbon · HIGHEST porosity, HIGHEST plasticity (worm test), LOWEST permeability.' },
      { term: 'Plasticity', meaning: 'The consistence measure that varied MOST in Lab 7 — predicts if wet soil oozes/sinks under buildings.' },
    ],
    howToSpotNumbers:
      'On the triangle, look at the tilted tick marks on each edge! Clay lines go flat left (←), Silt lines go angled down-left (↙), Sand lines go angled up-left (↖). Always check that Sand + Silt + Clay = 100%.',
    whyMethodWorks:
      'Big sand grains leave wide gaps (fast flow = high permeability). Microscopic flat clay plates pack with huge total tiny pore space (high porosity) and stick together with water films—making clay waterproof and moldable (ideal landfill liner, terrible unengineered building base).',
    originalDiagramNote: {
      label: 'USDA Textural Triangle & Consistence (Pre-lab 7 · p. 3)',
      sourceId: 'lab7-key',
      pdfPage: 3,
      description: 'Official USDA triangle (Figure 1) and Practice Q3 starred point (20/40/40).',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Follow the Tilted Ticks, Check Sum = 100%',
      plainIdea:
        'Every point inside the triangle is just a 3-ingredient recipe adding up to 100%. Never guess which way a line goes—follow the tilt of the tick marks printed right on each side!',
      microSteps: [
        'Left axis (% Clay): go straight horizontal ← to read % Clay.',
        'Right axis (% Silt): follow the line slanting up-right ↗ to the Silt numbers.',
        'Bottom axis (% Sand): follow the line slanting down-right ↘ to the Sand numbers. Add all 3 → must equal 100%!',
      ],
    },
  },
  'aerial-photo-interpretation': {
    whatFiguringOut:
      'Extracting real-world clues from vertical aerial photographs—how photos differ from maps, which of the 7 properties reveals a feature, and what time of day a photo was taken from its shadows.',
    symbolsAndTerms: [
      { term: 'Tone', meaning: 'Brightness/shade of gray — lighter water = MORE suspended sediment; lighter lava = OLDER weathered basalt.' },
      { term: 'Shadow', meaning: 'Always points OPPOSITE the sun — reveals object height AND time of day.' },
      { term: '60% Overlap', meaning: 'Adjacent flight-line photos overlap ~60% so two angles create 3-D stereovision.' },
      { term: 'Scale Trap', meaning: 'Aerial photos DO have a scale—they just lack a clear PRINTED scale bar (so you calculate RF).' },
    ],
    howToSpotNumbers:
      'For time-of-day shadow questions: draw a quick compass arrow in the direction shadows point, then point the OPPOSITE direction to find the sun! Sun in SE = mid-morning; Sun in S = solar noon; Sun in SW = mid-afternoon.',
    whyMethodWorks:
      'In the Northern Hemisphere mid-latitudes (like Wisconsin/US), the sun rises in the East, arcs across the SOUTH sky at noon, and sets in the West—so shadows always sweep clockwise from West (morning) → North (noon) → East (afternoon).',
    originalDiagramNote: {
      label: 'Maps vs. Air Photos & Stereovision (Lab 8 · p. 2)',
      sourceId: 'lab8-key',
      pdfPage: 7,
      description: 'Official Lab 8 Q1–Q2 key on Putnam Park shadows, Tone, and map differences.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Flip the Shadow Arrow to Find the Sun',
      plainIdea:
        'Your shadow always falls AWAY from a flashlight. If shadows point Northwest (NW), the sun MUST be shining from the opposite corner—Southeast (SE) = mid-morning!',
      microSteps: [
        'Step 1: Note where shadows point (e.g., NW, N, or NE).',
        'Step 2: Flip 180° to find the sun (NW shadow → SE sun; NE shadow → SW sun).',
        'Step 3: East sun = morning, South sun = noon, West sun = afternoon.',
      ],
    },
  },
  'geologic-time-hazards': {
    whatFiguringOut:
      'Ordering rock layers, intrusions, and faults from oldest to youngest using relative dating laws—plus computing ground distance from Representative Fraction (RF) map/photo scale.',
    symbolsAndTerms: [
      { term: 'Superposition', meaning: 'In undisturbed sedimentary layers, the BOTTOM layer is oldest and the TOP is youngest.' },
      { term: 'Cross-Cutting', meaning: 'Any magma dike or fault that cuts across rock units MUST be YOUNGER than everything it cuts.' },
      { term: 'RF Scale (1 : X)', meaning: '1 unit on the photo/map equals X of the EXACT SAME unit on the ground.' },
      { term: '1 mi = 63,360 in', meaning: 'Essential conversion: 1 ft = 12 in, 1 mi = 5,280 ft = 63,360 in; 1 km = 100,000 cm.' },
    ],
    howToSpotNumbers:
      'For stratigraphy: start at the very bottom rock bed and climb up, then add whatever cuts across them LAST. For RF scale: multiply photo inches × scale denominator to get ground inches, THEN divide by 12 (for ft) or 63,360 (for mi).',
    whyMethodWorks:
      'You cannot stack a cake layer until the bottom layer exists (Superposition), and you cannot slice a knife through a cake until the whole cake is already baked (Cross-Cutting).',
    originalDiagramNote: {
      label: 'Superposition & Hazards Key (Pre-lab 8 · p. 4)',
      sourceId: 'lab8-key',
      pdfPage: 3,
      description: 'Official Pre-lab 8 Fig. 1 stratigraphy and Mt. St. Helens / tsunami questions.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Bottom First, Cutters Last',
      plainIdea:
        'Build the rocks from bottom to top, then look for anything slicing through them—whatever slices through EVERYTHING else had to happen dead last.',
      microSteps: [
        '1. List flat sedimentary beds from bottom (oldest) to top.',
        '2. If an igneous dike cuts through the beds, put the dike AFTER the beds.',
        '3. If a fault offsets/breaks the dike itself, put the fault LAST (youngest).',
      ],
    },
  },
  'stream-discharge': {
    whatFiguringOut:
      'Calculating how much water volume flows past a river cross-section every second (Q in m³/s), or solving backward for missing velocity, width, or depth.',
    symbolsAndTerms: [
      { term: 'Q (Discharge)', meaning: 'Volume of water passing per second — metric units: m³/s (cubic meters per second).' },
      { term: 'w (Width) & d (Depth)', meaning: 'Channel dimensions in meters (m). Multiplying w × d gives cross-sectional area (m²).' },
      { term: 'v (Velocity)', meaning: 'Average water speed in meters per second (m/s).' },
      { term: 'Continuity', meaning: 'If Q stays constant and the channel narrows (smaller w·d), water MUST speed up (larger v).' },
    ],
    howToSpotNumbers:
      'Write down the 4 letters Q, w, d, v and plug in the 3 numbers given in the problem. If Q is missing, multiply Q = w × d × v. If v is missing, divide v = Q ÷ (w × d). Always write the units!',
    whyMethodWorks:
      'Picture a rectangular water box moving past a bridge: width × depth is the face area of the box (m²), and velocity is how many meters of box pass every second (m/s). Area × speed = volume per second (m³/s).',
    originalDiagramNote: {
      label: 'Discharge Formula & Lab 9 Q2 (Formula Sheet · p. 1)',
      sourceId: 'formula-sheet',
      pdfPage: 1,
      description: 'Official Lab Exam 2 Formula Sheet showing Q = w · d · v and metric units.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Multiply All 3 for Q, Divide to Find a Piece',
      plainIdea:
        'Q is the total product of three numbers (width × depth × speed). Want Q? Multiply all three. Missing one of the three? Divide Q by the other two multiplied together.',
      microSteps: [
        'Find Q: Q = w × d × v → units are ALWAYS m³/s.',
        'Find v: v = Q ÷ (w × d) → units are ALWAYS m/s (remember parentheses around w × d!).',
        'Scaling check: double w (with d and v unchanged) → Q doubles (2×).',
      ],
    },
  },
  'fluvial-landforms': {
    whatFiguringOut:
      'Recognizing the 4 major river landform regimes (meandering/graded, ungraded V-valley, alluvial terraces, and braided streams) and reading UWEC campus flood/erosion examples.',
    symbolsAndTerms: [
      { term: 'Point Bar vs. Cutbank', meaning: 'Inside bend = slow water → sandy deposition (point bar); outside bend = fast water → erosion (cutbank / riprap).' },
      { term: 'Oxbow Lake', meaning: 'Cutoff meander loop left on the floodplain — DARK tone (still, clear water vs. lighter muddy active river).' },
      { term: 'Alluvial Terrace', meaning: 'Stepped abandoned floodplain left high and dry after stream rejuvenation downcuts (UWEC Upper Campus!).' },
      { term: 'Braided Stream', meaning: 'Excess sediment load exceeds stream power → intertwining channels around sand/gravel bars.' },
    ],
    howToSpotNumbers:
      'Ask two visual questions: (1) Is there a wide flat floodplain? (Yes = graded/meandering; No = ungraded V-valley or entrenched meanders). (2) Are there multiple split channels around bars? (Yes = braided).',
    whyMethodWorks:
      'Rivers constantly balance stream power against sediment load. Extra power cuts straight down (V-valley / terraces); balanced power swings sideways (meanders, cutbanks, oxbows); too much sediment drops bars that split the channel (braided).',
    originalDiagramNote: {
      label: 'UWEC Campus & Fluvial Landforms (Lab 9 · p. 1)',
      sourceId: 'lab9-key',
      pdfPage: 1,
      description: 'Pre-lab 9 UWEC campus cutbank/riprap, McIntyre Library pillars, and Half Moon Lake.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Outside Cuts, Inside Drops',
      plainIdea:
        'Imagine riding a rollercoaster around a curve—you get slung to the OUTSIDE edge. River water flings fast against the outside bend (eroding a cutbank) and slows on the inside (dropping sand to build a point bar).',
      microSteps: [
        'Outside bend = Cutbank (erosion, needs riprap rocks like UWEC south bank by the footbridge).',
        'Inside bend = Point bar (sand deposition).',
        'Cutoff bend = Oxbow lake (dark, still water like Half Moon Lake).',
      ],
    },
  },
  'flood-frequency': {
    whatFiguringOut:
      'Computing how often a flood of a given rank happens (Recurrence Interval T in years), its annual chance (%P), and reading flood discharge off the Chippewa River at Durand log-scale curve.',
    symbolsAndTerms: [
      { term: 'N (or n)', meaning: 'Total number of years in the flood record (e.g., 96 years at Durand).' },
      { term: 'M (or m)', meaning: 'Rank of the flood from LARGEST (M = 1) to smallest (M = N).' },
      { term: 'T (or RI)', meaning: 'Recurrence Interval = (N + 1) / M — average years between floods of that size.' },
      { term: '%P', meaning: 'Annual exceedance probability = (1 / T) × 100 — percent chance of happening in ANY single year.' },
    ],
    howToSpotNumbers:
      'Always add 1 to N FIRST before dividing by rank M: T = (N + 1) / M. For %P, divide 1 by T and ALWAYS multiply by 100 so you write 5.00% (not 0.05!). And memorize Mean Annual Flood = 2.33 years.',
    whyMethodWorks:
      'A "100-year flood" does NOT wait 100 years between appearances—it means a 1-in-100 (1%) chance EVERY SINGLE YEAR, like rolling a 100-sided die each spring.',
    originalDiagramNote: {
      label: 'Durand Flood Curve & Formulas (Lab 9 · p. 6)',
      sourceId: 'lab9-key',
      pdfPage: 6,
      description: 'Chippewa River at Durand Graph 1 (96-year record, Mean Annual 2.33 yr, 1967 max 123k cfs).',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Two Formulas + One Magic Number (2.33)',
      plainIdea:
        'Rank #1 is the biggest flood ever recorded, so it has the longest recurrence interval. Add 1 to the years of record, divide by rank—and flip it × 100 to get percent chance.',
      microSteps: [
        'Recurrence Interval: T = (N + 1) ÷ M. Example: n = 96, rank m = 1 → (96 + 1) ÷ 1 = 97 years.',
        'Annual % chance: %P = (1 ÷ T) × 100. Example: T = 20 yr → (1 ÷ 20) × 100 = 5.00%.',
        'Mean Annual Flood recurrence interval is ALWAYS 2.33 years.',
      ],
    },
  },
  'slope-gradient-knickpoints': {
    whatFiguringOut:
      'Measuring hillside or stream steepness in BOTH percent slope (%) and angle in degrees (°), and identifying (k)nickpoints and base level on a river’s longitudinal profile.',
    symbolsAndTerms: [
      { term: 'Rise', meaning: 'Vertical elevation change (highest elevation − lowest elevation).' },
      { term: 'Run', meaning: 'Horizontal map distance — MUST be converted to the EXACT SAME unit as Rise first!' },
      { term: '% Slope', meaning: '(Rise ÷ Run) × 100 — note that a 45° hill (rise = run) is 100% slope, NOT 50%!' },
      { term: '(K)nickpoint', meaning: 'An abrupt steepening/change in gradient along a stream’s longitudinal profile (waterfall or rapid).' },
    ],
    howToSpotNumbers:
      'Before touching your calculator: check if Rise is in feet and Run is in miles (multiply miles × 5,280 ft/mi!). Then check your calculator screen says DEG (never RAD!) before pressing tan⁻¹(rise ÷ run).',
    whyMethodWorks:
      'Rise and run form the two legs of a right triangle. Their ratio (rise/run) is the tangent of the slope angle—so multiplying by 100 gives % grade, and taking inverse tangent (tan⁻¹) gives the angle in degrees.',
    originalDiagramNote: {
      label: 'Slope Formulas & Knickpoints (Formula Sheet · p. 1)',
      sourceId: 'formula-sheet',
      pdfPage: 1,
      description: 'Official Formula Sheet slope equations plus Nov 24 Lecture Slides 85 & 91.',
    },
    prerequisiteBackToBasics: {
      title: 'Back to Basics: Same Units First, DEG Mode Always',
      plainIdea:
        'A slope is just "how far up" divided by "how far sideways"—like stairs. If up is in feet and sideways is in miles, convert miles to feet first or your answer will be off by 5,280×!',
      microSteps: [
        '1. Make Rise and Run the SAME unit (1 mi = 5,280 ft; 1 km = 1,000 m).',
        '2. Compute ratio = Rise ÷ Run.',
        '3. Percent slope = ratio × 100. Degree slope = tan⁻¹(ratio) with calculator in DEG mode.',
      ],
    },
  },
};
