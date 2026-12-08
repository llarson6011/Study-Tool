import type { TopicLesson } from '../types';

export const TOPIC_LESSONS: TopicLesson[] = [
  {
    id: 'koppen-classification',
    title: 'Köppen Climate Classification',
    shortTitle: 'Köppen Keying',
    labLabel: 'Lab 6',
    estimatedMinutes: 12,
    summary:
      'Use the dichotomous flowchart, hemisphere seasonality rules, and Graphs 1 & 2 to assign exact uppercase/lowercase Köppen codes and climate names.',
    citations: [
      { sourceId: 'lab6-key', pdfPage: 1, label: 'Pre-lab 6 · p. 1 (Seasonality)' },
      { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
      { sourceId: 'lab6-key', pdfPage: 5, label: 'Pre-lab 6 · p. 5 (Graphs 1 & 2)' },
      { sourceId: 'practice-table1', pdfPage: 1, label: 'Practice Table 1 (4 Cities)' },
    ],
    quick: {
      bullets: [
        'Always check hemisphere FIRST: Northern high-sun = Apr–Sep (low-sun = Oct–Mar); Southern high-sun = Oct–Mar (low-sun = Apr–Sep).',
        'Follow the flowchart top-to-bottom in strict order: E (every T < 10°C) → B (Graph 1) → A (every T ≥ 18°C) → C (every T ≥ -3°C) → D.',
        'For Graph 1 (B climates): ≥70% of MAP in high-sun → 1B; ≥70% in low-sun → 1C; otherwise → 1A.',
        'Keep letter casing exact: 1st letter CAPS (A/B/C/D/E), 2nd letter CAPS only for BW/BS/ET/EF, lowercase for f/m/w/s and 3rd letters (h/k/a/b/c/d).',
      ],
      keyFormulaOrRule:
        'Order: E (all T < 10°C) → B (Graph 1: 1B ≥70% high-sun, 1C ≥70% low-sun, else 1A) → A (all T ≥ 18°C) → C (all T ≥ -3°C) → D',
      primaryCitation: { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
    },
    standard: {
      simpleIntro:
        'The Köppen system turns a 12-month table of temperature and precipitation into a 2- or 3-letter code by walking down a Yes/No tree. You never guess from geography—you test the thresholds in the exact order on the flowchart.',
      classMethod: [
        'Step 1 — Note the hemisphere (N or S) from latitude and mark which 6 months are "summer" (high-sun) vs. "winter" (low-sun).',
        'Step 2 — Test E first: Is every monthly T < 10°C? If yes, every T < 0°C → EF; else → ET (e.g., Qaanaaq, Greenland).',
        'Step 3 — Test B second (before A, C, or D!): Sum the 6 high-sun MMP values and divide by MAP. If ≥70% use Graph 1B; if ≥70% in low-sun use Graph 1C; otherwise use Graph 1A. Plot (MAT, MAP) to see if it falls in BW, BS, or HUMID. If B, check MAT < 18°C (k) vs. ≥ 18°C (h).',
        'Step 4 — If HUMID, test A (every T ≥ 18°C; if every P ≥ 6 cm → Af, else Graph 2 → Am or Aw), then C (every T ≥ -3°C), else D.',
        'Step 5 — For C and D, test dry-season ratios (w: driest winter P < 1/10 of wettest summer P; C also tests s: driest summer P < 1/3 of wettest winter P; else f), then 3rd temperature letter (a: hottest ≥ 22°C; b: at least 4 months ≥ 10°C; c: fewer than 4; D also checks d: coldest < -38°C).',
      ],
      workedExample: {
        title: 'Brownsville, TX (25°54′N, 97°30′W) — Practice Table 1',
        given: 'MAT = 23.6°C, MAP = 69.5 cm; Jan = 16.2°C, Aug = 29.7°C; Apr–Sep P = 43.5 cm, Oct–Mar P = 26.0 cm.',
        steps: [
          {
            step: '1. Identify hemisphere & seasons',
            detail: '25°54′N is Northern Hemisphere → high-sun ("summer") is Apr–Sep; low-sun ("winter") is Oct–Mar.',
            citation: { sourceId: 'lab6-key', pdfPage: 1, label: 'Pre-lab 6 · p. 1' },
          },
          {
            step: '2. Test E, then B (Graph 1)',
            detail:
              'Not E (temps > 10°C). High-sun share = 43.5 / 69.5 = 62.6% (< 70%); low-sun share = 37.4% (< 70%) → even distribution → Graph 1A. On Graph 1A at MAT = 23.6°C, the BS/Humid boundary is ~61 cm. Since MAP = 69.5 cm > 61 cm, it is HUMID (not B).',
            citation: { sourceId: 'lab6-key', pdfPage: 5, label: 'Pre-lab 6 · p. 5 (Graph 1A)' },
          },
          {
            step: '3. Test A vs. C',
            detail:
              'Check A: Is EVERY T ≥ 18°C? No—Jan (16.2°C), Feb (17.9°C), and Dec (16.8°C) are below 18°C. Check C: Is EVERY T ≥ -3°C? Yes → C climate.',
            citation: { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
          },
          {
            step: '4. Find 2nd & 3rd letters',
            detail:
              'Driest winter P = 2.7 cm (Feb) vs. 1/10 of wettest summer P (15.0 cm in Sep → 1.5 cm): NOT < 1.5. Driest summer P = 3.9 cm (Apr) vs. 1/3 of wettest winter P (9.5 cm in Oct → 3.17 cm): NOT < 3.17 → f. Hottest T = 29.7°C ≥ 22°C → a.',
            citation: { sourceId: 'practice-table1', pdfPage: 1, label: 'Practice Table 1' },
          },
        ],
        result: 'Cfa — Humid subtropical, no dry season',
      },
      commonTraps: [
        {
          trap: 'Your Graded Lab 6 trap (-4 pts, TA wrote "case"): wrong capitalization on DFA, Bwh/Bwk, and Bs',
          fix: 'Rule: 1st letter ALWAYS CAPS (A/B/C/D/E). 2nd letter CAPS ONLY for B (BW, BS) and E (ET, EF); lowercase for A/C/D (f, m, w, s). 3rd letter ALWAYS lowercase (a, b, c, d, h, k). So write Dfa, BWh, BWk, BS.',
          citation: { sourceId: 'graded-lab6', pdfPage: 10, label: 'Your Graded Lab 6 · p. 5 (Q21–22)' },
        },
        {
          trap: 'Your Graded Lab 6 trap (-5 pts): incomplete Goode’s climate names & writing "no dry summer" for f',
          fix: 'The letter f ALWAYS means "no dry season" (not "no dry summer" as written on Yellowknife Dfc). Include the 3rd-letter modifier (e.g., "cool summer" on Dwc/Dfc) and full Goode’s names for BWh/BSk—and never leave lat./long. blanks empty (-13 pts on Lab 6!).',
          citation: { sourceId: 'graded-lab6', pdfPage: 7, label: 'Your Graded Lab 6 · p. 2 (Q4–Q9)' },
        },
        {
          trap: 'Forgetting to invert seasons in the Southern Hemisphere',
          fix: 'In cities like Rio de Janeiro (22°S), Punta Arenas (53°S), or Auckland (36°S), Apr–Sep is WINTER (low-sun) and Oct–Mar is SUMMER (high-sun).',
          citation: { sourceId: 'lab6-key', pdfPage: 7, label: 'Lab 6 · p. 2 (Punta Arenas)' },
        },
        {
          trap: 'Skipping the B-climate check and jumping straight to A, C, or D',
          fix: 'Scottsbluff, NE (coldest -3.9°C) looks like D if you skip Graph 1, but MAP = 38.7 cm with 75.2% summer rain puts it in BSk on Graph 1B!',
          citation: { sourceId: 'lab6-key', pdfPage: 7, label: 'Lab 6 · p. 2 (Scottsbluff)' },
        },
        {
          trap: 'Confusing Dfa vs. Dfb at the 22°C cutoff',
          fix: 'Madison has Jul = 22.0°C (≥ 22°C → Dfa), whereas Eau Claire has Jul = 21.9°C (< 22°C → Dfb). Watch the exact ≥ 22°C inequality.',
          citation: { sourceId: 'lab6-key', pdfPage: 2, label: 'Pre-lab 6 · p. 2 (Madison vs Eau Claire)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'On Graph 1 (Humid/Dry boundaries), the BS/Humid line shifts because summer rain evaporates faster than winter rain: Graph 1A (even) uses MAP ≈ 2·MAT + 14; Graph 1B (summer concentration) shifts right to MAP ≈ 2·MAT + 28; Graph 1C (winter concentration) shifts left to MAP ≈ 2·MAT. The BW/BS boundary is half of the BS/Humid boundary.',
        'For A climates that have at least one month with P < 6 cm, use Graph 2 (MAP vs. driest month P). Even a very wet city like Kananga (MAP = 160.5 cm) is Aw rather than Am if its driest month (2.0 cm) falls below the Am/Aw boundary line.',
        'Notice on the flowchart that C climates have a branch for dry summers (Cs: driest summer P < 1/3 wettest winter P, like Portland OR → Csb), whereas the class flowchart for D climates only checks w vs. f (dry winter vs. no dry season).',
      ],
      edgeCases: [
        {
          caseTitle: 'Coldest month exactly on -3°C or hottest exactly on 22.0°C',
          explanation:
            'The flowchart uses ≥ for every T ≥ 18°C, every T ≥ -3°C, hottest T ≥ 22°C, and at least 4 T ≥ 10°C. So 22.0°C (Madison) answers YES → a.',
          citation: { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4 (Flowchart)' },
        },
        {
          caseTitle: 'High-latitude marine climates (Cfc vs. Dfc)',
          explanation:
            'Punta Arenas (53°S) has hottest T = 10.8°C (only 2 months ≥ 10°C) and coldest T = 1.7°C (≥ -3°C), making it Cfc (Marine west coast), not Dfc.',
          citation: { sourceId: 'lab6-key', pdfPage: 7, label: 'Lab 6 · p. 2 (Punta Arenas)' },
        },
      ],
      decisionChecklist: [
        'Confirm hemisphere (N/S) and label high-sun vs. low-sun 6-month blocks.',
        'Check E: every T < 10°C?',
        'Check B: compute high-sun % and low-sun % of MAP → pick Graph 1A/1B/1C → plot (MAT, MAP).',
        'Check A (every T ≥ 18°C) → Af if all P ≥ 6 cm, else Graph 2 (Am vs Aw).',
        'Check C (every T ≥ -3°C) vs. D (< -3°C) → test dry season ratio → test hottest T ≥ 22°C and count of months ≥ 10°C.',
      ],
    },
    quickCheck: {
      prompt:
        'A city at 35°S has MAT = 16.5°C, coldest month = 9.2°C (July), hottest month = 21.4°C (Jan), MAP = 84 cm (evenly distributed), and 8 months ≥ 10°C. What is its Köppen code?',
      options: ['Cfa', 'Cfb', 'Csb', 'Dfb'],
      correctIndex: 1,
      explanation:
        'Every T ≥ -3°C (coldest is 9.2°C) and MAP = 84 cm is humid → C climate. Evenly distributed rain → f. Hottest T = 21.4°C (< 22°C) with 8 months ≥ 10°C (≥ 4) → b. Result: Cfb.',
      citation: { sourceId: 'lab6-key', pdfPage: 8, label: 'Lab 6 · p. 3 (Auckland Cfb)' },
    },
  },
  {
    id: 'climate-biomes',
    title: 'Climate–Biome Relationships & Controls',
    shortTitle: 'Biomes & Controls',
    labLabel: 'Lab 6',
    estimatedMinutes: 8,
    summary:
      'Match major terrestrial biomes to their Köppen climate classes and explain atmospheric precipitation controls (moist air masses, orographic lifting, subtropical high pressure, and tundra limits).',
    citations: [
      { sourceId: 'lab6-key', pdfPage: 9, label: 'Lab 6 · p. 4 (Biomes Q14–Q16)' },
      { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Controls Q17–Q23)' },
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q5' },
    ],
    quick: {
      bullets: [
        'Core Practice Q5 pairs: Tundra → ET, Grassland → BS, Tropical Rainforest → Af, Desert → BW, Broadleaf deciduous forest → Cf, Conifer/boreal forest → Df.',
        'Pacific NW rainforest (Cfb/Cfc) is wet due to (1) Moist Air Masses and (2) Lifting mechanisms (orographic lifting).',
        'California/Baja Mediterranean scrub (Csa/Csb) is drier due to Subtropical High Pressure (descending air).',
        'Arctic tundra (ET) is technically humid but lacks trees due to short growing season, permafrost, low insolation/energy, and cold air holding little moisture.',
      ],
      keyFormulaOrRule:
        'Tundra=ET · Grassland=BS · Rainforest=Af · Desert=BW · Broadleaf=Cf · Boreal/Taiga=Df',
      primaryCitation: { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q5' },
    },
    standard: {
      simpleIntro:
        'Köppen originally built his climate classes around the global map of natural vegetation. On the exam, you need to pair each biome with its 2- or 3-letter Köppen code and explain the atmospheric controls that make neighboring coastal biomes wet or dry.',
      classMethod: [
        'Master the 6 core biome-to-Köppen pairs tested directly in Practice Exam Q5 and Lab 6 Section 2.',
        'Remember the two universal conditions required for precipitation anywhere: (1) Moist air masses and (2) a Lifting mechanism (orographic lifting along the Pacific Northwest coast).',
        'Contrast north vs. south along the west coast of North America: Pacific NW (Cfb/Cfc temperate coniferous rainforest) gives way southward to Mediterranean scrub (Csa/Csb) because of Subtropical High Pressure (descending, warming air suppresses precipitation).',
        'Know the Eau Claire biome boundary from Pre-lab 6 Q8: Eau Claire sits on the transition between Midlatitude broadleaf & mixed forest and Boreal & montane forest.',
      ],
      workedExample: {
        title: 'West Coast North America Biome Transition (Lab 6 Q17–Q20)',
        given: 'Moving north-to-south from coastal Washington/Oregon to coastal California & northern Baja.',
        steps: [
          {
            step: '1. Northern biome & climate',
            detail: 'Temperate coniferous forest / rainforest aligns with Cfb or Cfc (Marine west coast).',
            citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q17)' },
          },
          {
            step: '2. Why the Pacific NW is wet',
            detail: 'Two atmospheric conditions for precipitation are present: (1) Moist air masses off the Pacific and (2) Orographic lifting over coastal mountains.',
            citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q18)' },
          },
          {
            step: '3. Southern biome, climate & control',
            detail: 'Vegetation shifts to drought-tolerant Mediterranean forests, woodlands, and scrub (Csa and Csb) because Subtropical High Pressure (descending air) dominates and reduces rainfall.',
            citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q19–Q20)' },
          },
        ],
        result: 'Cfb/Cfc (moist air + orographic lift) → Csa/Csb (Subtropical High Pressure)',
      },
      commonTraps: [
        {
          trap: 'Your Graded Lab 6 Q18 trap (-1 pt): naming "prevailing westerlies" instead of moist air masses',
          fix: 'When asked for the TWO atmospheric conditions required for precipitation anywhere, write (1) Moist air masses (abundant water vapor) and (2) Lifting mechanism (orographic lifting)—not the wind belt.',
          citation: { sourceId: 'graded-lab6', pdfPage: 10, label: 'Your Graded Lab 6 · p. 5 (Q18)' },
        },
        {
          trap: 'Your Graded Pre-lab 6 Q8 trap (-1 pt): listing "midlatitude grasslands" for Eau Claire’s biome boundary',
          fix: 'On Geosystems pp. 588–589, Eau Claire sits on the boundary between Midlatitude broadleaf & mixed forest and Boreal/needleleaf & montane forest (not midlatitude grasslands).',
          citation: { sourceId: 'graded-lab6', pdfPage: 3, label: 'Your Graded Pre-lab 6 · p. 3 (Q8)' },
        },
        {
          trap: 'Mixing up BS (semi-arid grasslands) vs. BW (arid deserts)',
          fix: 'BS = Steppe / semi-arid → Temperate grasslands, savannas, and shrublands. BW (BWh/BWk) = Wüste (arid) → Desert and xeric shrublands.',
          citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q21–Q22)' },
        },
        {
          trap: 'Assuming Arctic tundra (ET) has no trees because it is a desert',
          fix: 'ET is classified as a HUMID climate on the flowchart! Trees fail because of permafrost, short growing season, low insolation/energy, and trunk shatter—not lack of humid classification.',
          citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q23)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Lab 6 Q15–Q16 link broad 1-letter groups to forest biomes: D climates → Boreal forest / taiga; C climates → Temperate broadleaf and mixed forest.',
        'Pre-lab 6 Q6–Q7 note textbook biome names: Tropical rainforest is the largest biome surrounding the Equator; the Baja Peninsula lies mostly in Warm desert and semidesert.',
      ],
      edgeCases: [
        {
          caseTitle: 'Cities near biome boundaries (Lab 6 Q14)',
          explanation:
            'Cities like New Orleans, Portland, or Yellowknife sit near biome borders on Goode’s Atlas pp. 44–45, so the answer key accepts multiple bordering biome names.',
          citation: { sourceId: 'lab6-key', pdfPage: 9, label: 'Lab 6 · p. 4 (Q14)' },
        },
      ],
      decisionChecklist: [
        'Check whether the prompt asks for 1-letter (D/C), 2-letter (BS/ET/Af/BW/Cf/Df), or 3-letter (BWh/BWk, Csa/Csb, Cfb/Cfc) Köppen codes.',
        'For "why is it wet?", always give BOTH controlling factors: moist air masses + lifting mechanism.',
        'For "why is California drier?", state Subtropical High Pressure (descending air).',
      ],
    },
    quickCheck: {
      prompt: 'Which 2-letter Köppen climate class best matches Temperate grasslands, savannas, and shrublands (semi-arid)?',
      options: ['BW', 'BS', 'Df', 'Cf'],
      correctIndex: 1,
      explanation: 'BS (semi-arid / steppe) corresponds to temperate grasslands, savannas, and shrublands. BW is arid desert.',
      citation: { sourceId: 'lab6-key', pdfPage: 10, label: 'Lab 6 · p. 5 (Q22)' },
    },
  },
  {
    id: 'soil-horizons-color',
    title: 'Soil Horizons, CLORPT & Munsell Color',
    shortTitle: 'Horizons & Color',
    labLabel: 'Lab 7',
    estimatedMinutes: 10,
    summary:
      'Identify the 6 master horizons (O-A-E-B-C-R), humus properties, CLORPT factors, and how Munsell Hue, Value, and Chroma diagnose iron oxides, drainage, and organic matter.',
    citations: [
      { sourceId: 'lab7-key', pdfPage: 1, label: 'Pre-lab 7 · p. 1 (Phases & CLORPT)' },
      { sourceId: 'lab7-key', pdfPage: 2, label: 'Pre-lab 7 · p. 2 (Horizons & Humus)' },
      { sourceId: 'lab7-key', pdfPage: 6, label: 'Lab 7 · p. 1 (Munsell Criteria)' },
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    ],
    quick: {
      bullets: [
        'Master horizons top-to-bottom: O (organic/not mineral) → A (topsoil, mineral + humus) → E (eluviation/loss) → B (illuviation/gain) → C (unconsolidated parent material) → R (bedrock).',
        'Munsell notation = Hue Value/Chroma (e.g., 10YR 4/2).',
        'Practice Q4 rule: Type of iron oxide = Hue · Amount (concentration) of iron oxide = Chroma · Humus/organic matter = Value (lower value = darker = more humus).',
        'Well-drained = red/orange/brown (oxidized iron); poorly drained = blue/gray/green (reduced iron); mottles = seasonally fluctuating drainage.',
      ],
      keyFormulaOrRule:
        'Hue = type of iron oxide · Chroma = concentration of iron oxide / drainage · Value = humus (low value = black/dark)',
      primaryCitation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    },
    standard: {
      simpleIntro:
        'Soil color is a fast diagnostic window into chemistry and water movement. Instead of calling a soil "brownish," soil scientists use the Munsell chart’s three axes—Hue, Value, and Chroma—and read the vertical layers (horizons) from O down to R.',
      classMethod: [
        'CLORPT state factors: Climate, Organisms (mainly vegetation), Relief, Parent material, Time. Four soil-forming processes: Additions, Losses (depletions), Translocations, Transformations.',
        'Master horizons: O (mostly decomposed organic matter, not mineral), A ("topsoil", mineral enriched in humus), E (weathered material lost/eluviated downward), B (gains/illuviation of clays, oxides, cations, humus from above), C (unconsolidated parent material), R (bedrock).',
        'Humus definition (3 parts for full 3 pts on Pre-lab 7 Q4): decomposed/synthesized organic matter + colloidal (microscopic) size + highly chemically reactive.',
        'Munsell Color (Hue Value/Chroma): Hue = actual color / type of iron oxide (e.g. 10YR); Value = lightness from black (low) to white (high), where low value indicates high humus; Chroma = purity/strength of hue from left (gray) to right (vivid), where high chroma indicates high concentration of iron oxides and well-drained conditions.',
      ],
      workedExample: {
        title: 'Interpreting Lab 7 Soil Samples 1–3 by Munsell Color',
        given: 'Sample 1: 10YR 4/2 (grayish brown) · Sample 2: 10YR 2/1 (black) · Sample 3: 10YR 3/4 (dark yellowish brown).',
        steps: [
          {
            step: '1. Find the sample with the most humus',
            detail: 'Compare Value (number before the slash): 4, 2, 3. Sample 2 has the lowest Value (2 → black), so Sample 2 has the most humus. Criterion used: Value.',
            citation: { sourceId: 'lab7-key', pdfPage: 7, label: 'Lab 7 · p. 2 (Q6–Q7)' },
          },
          {
            step: '2. Find the sample with the most iron oxides / best drainage',
            detail: 'All three share Hue 10YR, so compare Chroma (number after the slash): 2, 1, 4. Sample 3 has the highest Chroma (3–4), indicating the highest concentration of oxidized iron (most well-drained). Criterion used: Chroma.',
            citation: { sourceId: 'lab7-key', pdfPage: 7, label: 'Lab 7 · p. 2 (Q4–Q5)' },
          },
          {
            step: '3. Interpret Sample 1’s low chroma + light gray tone',
            detail: 'Sample 1 (10YR 4–5/2) is grayish brown with low chroma, pointing to poorer drainage / absence of oxidized iron pigments.',
            citation: { sourceId: 'lab7-key', pdfPage: 6, label: 'Lab 7 · p. 1' },
          },
        ],
        result: 'Most humus: Sample 2 (lowest Value) · Most iron oxides / well-drained: Sample 3 (highest Chroma)',
      },
      commonTraps: [
        {
          trap: 'Your Graded Pre-lab 7 Q4 trap (-1 pt): omitting "highly chemically reactive" from the humus definition',
          fix: 'Always give all 3 parts for humus: (1) decomposed organic matter from plant/animal litter, (2) colloidal (microscopic) size, and (3) highly chemically reactive.',
          citation: { sourceId: 'graded-lab7', pdfPage: 2, label: 'Your Graded Pre-lab 7 · p. 2 (Q4)' },
        },
        {
          trap: 'Your Graded Lab 7 Q3 & Q5 trap (-1 pt): misreading Chroma and circling Hue on a single 10YR page',
          fix: 'Double-check the Chroma column (left→right) on the Munsell chip. When samples share the same Hue page (10YR), Chroma—NOT Hue—measures the AMOUNT/concentration of oxidized iron; Hue identifies the TYPE of iron oxide across pages.',
          citation: { sourceId: 'graded-lab7', pdfPage: 7, label: 'Your Graded Lab 7 · p. 2 (Q3–Q5)' },
        },
        {
          trap: 'Mixing up Value and Chroma when comparing humus vs. iron oxides',
          fix: 'Value is vertical (black-to-white) → low Value = dark = humus. Chroma is horizontal (gray-to-vivid) → high Chroma = concentrated iron oxides.',
          citation: { sourceId: 'lab7-key', pdfPage: 7, label: 'Lab 7 · p. 2 (Q4–Q7)' },
        },
        {
          trap: 'Swapping E (eluviation) and B (illuviation)',
          fix: 'E = Exit (material lost/leached out, often light gray/ashy). B = Bank/Built-up (illuvial gains of clay, iron/aluminum oxides, cations, salts, humus).',
          citation: { sourceId: 'lab7-key', pdfPage: 2, label: 'Pre-lab 7 · p. 2 (Q2–Q3)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'When holding a moistened 1 cm subsample behind a Munsell page, never let soil, water, or fingers touch the color chips.',
        'Mottles (bodies of red/orange/brown inside a blue/gray/green matrix) mean alternating redox conditions: seasonally well-drained (oxidized) and seasonally waterlogged (reduced).',
        'Three solid materials commonly translocated from E to B: clays, oxides of iron/aluminum, calcium carbonate, cations, nutrients/salts, colloids, and sometimes humus.',
      ],
      edgeCases: [
        {
          caseTitle: 'Why high Value + low Chroma (ashy gray) differs from dark Value (black)',
          explanation:
            'Ashy/light gray (high value, low chroma) indicates leaching/eluviation of pigments (E horizon), whereas black (low value, low chroma, e.g. 10YR 2/1) indicates abundant humus (A horizon).',
          citation: { sourceId: 'lab7-key', pdfPage: 4, label: 'Pre-lab 7 · p. 4' },
        },
      ],
      decisionChecklist: [
        'Parse Munsell string into [Hue] [Value]/[Chroma].',
        'Lowest Value → most humus; highest Chroma → most iron oxides (well-drained); Hue → type of iron oxide mineral.',
        'Check horizon verb: lost/eluviated = E; gained/illuviated = B; organic only = O; mineral + humus topsoil = A.',
      ],
    },
    quickCheck: {
      prompt: 'Which Munsell soil color criterion best represents the AMOUNT (concentration) of iron oxide minerals?',
      options: ['Hue', 'Value', 'Chroma', 'Consistency'],
      correctIndex: 2,
      explanation: 'Hue reflects the type of iron oxide mineral; Chroma reflects the amount/concentration of iron oxides; Value reflects humus/organic matter content.',
      citation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q4' },
    },
  },
  {
    id: 'soil-texture-consistence',
    title: 'Soil Texture, Textural Triangle & Consistence',
    shortTitle: 'Texture & Consistence',
    labLabel: 'Lab 7',
    estimatedMinutes: 12,
    summary:
      'Read the USDA soil textural triangle in both directions, link sand/silt/clay to porosity, permeability, and plant-available water, and apply consistence tests to land-use recommendations.',
    citations: [
      { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Textural Triangle)' },
      { sourceId: 'lab7-key', pdfPage: 5, label: 'Pre-lab 7 · p. 5 (Silt, Sand & Consistency)' },
      { sourceId: 'lab7-key', pdfPage: 9, label: 'Lab 7 · p. 4 (Consistence Q14–Q19)' },
      { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · Q3 (Starred Triangle)' },
    ],
    quick: {
      bullets: [
        'Particle-water triad (memorize!): Most permeable = Sand · Most porous / most total water at field capacity = Clay · Most PLANT-AVAILABLE water = Silt.',
        'Triangle axis directions: % Clay = horizontal (read left); % Silt = slopes down-left parallel to left edge (read right); % Sand = slopes up-left parallel to right edge (read bottom). Always verify sum = 100%.',
        'Consistence 3 tests: Rupture Resistance (squish test), Stickiness (squeeze & release), Plasticity (worm test — varies most and best tracks clay content).',
        'Land-use logic: Hazardous waste liner → most clayey/least permeable (aquiclude); Garden/Park → high humus (dark) or high silt (available water) + low plasticity for foundations.',
      ],
      keyFormulaOrRule:
        '% Sand + % Silt + % Clay = 100%  |  Permeable: Sand · Porous: Clay · Plant-Available Water: Silt',
      primaryCitation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Triangle & Q7–Q9)' },
    },
    standard: {
      simpleIntro:
        'Soil texture is the exact mix of sand, silt, and clay (the fine-earth fraction, < 2.00 mm). Texture controls how fast water drains, how much water plants can actually drink, and whether a building foundation will hold steady or ooze.',
      classMethod: [
        'Reading the Textural Triangle: (1) Trace horizontally to the left axis for % Clay. (2) Trace UP-RIGHT parallel to the left edge to the right axis for % Silt (ticks slope down-left). (3) Trace DOWN-RIGHT parallel to the right edge to the bottom axis for % Sand (ticks slope up-left). Always verify Sand + Silt + Clay = 100%.',
        'Compare the three grain sizes: Clay (cohesive, ribbons, most porous, least permeable, plastic when wet, good landfill liner/aquiclude); Silt (flour/talcum feel, intermediate porosity/permeability, MOST plant-available water, freeze/thaw heaving risk); Sand (gritty/sparkles, least porous, MOST permeable, drains fast, best for foundations).',
        'Consistence (3 field tests): Rupture resistance (squish test: loose → very rigid), Stickiness (squeeze & release: non-sticky → very sticky), Plasticity (worm test: 6 mm / 4 mm / 2 mm diameter worms). Plasticity varies most across samples and tracks clay content.',
        'Eau Claire sand parent material (Lab 7 Section 5): Local sandstone bedrock = fine-to-medium, well-sorted, subrounded-to-rounded quartz (good frac sand, low fertility). Glacial outwash = medium-to-coarse, poorly sorted, subangular, mixed rock/mineral grains (radon hazard).',
      ],
      workedExample: {
        title: 'Reading the Starred Point on Practice Exam Q3',
        given: 'The black star sits on the boundary vertex between clay, silty clay, silty clay loam, and clay loam on Practice Exam p. 1.',
        steps: [
          {
            step: '1. Read % Clay horizontally to the left axis',
            detail: 'Follow the horizontal line straight left from the star to the % clay scale → exactly 40% clay.',
            citation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · p. 1 (Q3)' },
          },
          {
            step: '2. Read % Sand down-right parallel to the right edge',
            detail: 'Follow the line dividing clay loam and silty clay loam down-right to the bottom % sand scale → 20% sand.',
            citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Figure 1)' },
          },
          {
            step: '3. Read % Silt up-right parallel to the left edge & verify sum',
            detail: 'Follow parallel to the left edge up-right to the % silt axis → 40% silt. Check sum: 20% + 40% + 40% = 100%.',
            citation: { sourceId: 'practice-questions', pdfPage: 1, label: 'Practice Exam · p. 1 (Q3)' },
          },
        ],
        result: '20% Sand, 40% Silt, 40% Clay (sum = 100%)',
      },
      commonTraps: [
        {
          trap: 'Your Graded Lab 7 Q15–Q18 trap (-4 pts, TA wrote "see key"): picking silt & rupture resistance instead of clay & plasticity',
          fix: 'All 3 consistence measures (rupture resistance, stickiness, plasticity) increase as CLAY increases (not silt!). PLASTICITY (worm test) varies the most across samples and is most helpful for building foundations because very plastic saturated soils sink and ooze downhill.',
          citation: { sourceId: 'graded-lab7', pdfPage: 9, label: 'Your Graded Lab 7 · p. 4 (Q14–Q18)' },
        },
        {
          trap: 'Your Graded Lab 7 Q11 & Q23 trap (-2 pts): permeability ranking & contradicting your own data table',
          fix: 'Between Sandy loam (Sample 2) and Sandy clay loam (Sample 3), Sandy loam has less clay and more sand → MOST permeable. For land-use explanations, verify your reasoning matches your Q14 table (Sample 2 was "very friable", NOT "highest rupture resistance"!).',
          citation: { sourceId: 'graded-lab7', pdfPage: 10, label: 'Your Graded Lab 7 · p. 5 (Q22–Q23)' },
        },
        {
          trap: 'Confusing "most total water at field capacity" with "most plant-available water"',
          fix: 'Clay holds the MOST total water (most porous), but capillary forces trap it tightly. SILT holds the most plant-available water!',
          citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Q7–Q8)' },
        },
        {
          trap: 'Reading triangle lines along the wrong slope so percentages don’t add to 100%',
          fix: 'Look at the angled tick marks on each axis! Each axis’s grid lines run in the exact direction its tick marks point, and the three readings MUST total 100%.',
          citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Figure 1)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Factors other than texture that skew field consistence (Lab 7 Q19): wrong water content (too dry/too wet), clay mineralogy, iron oxides, or high humus content (Sample 2 was ~20% humus, making it ribbon more than its sandy texture alone would suggest).',
        'Rupture-resistant soils support vertical weight well but can fail on steep slopes; very plastic saturated soils let foundations sink and tend to flow/ooze downhill.',
      ],
      edgeCases: [
        {
          caseTitle: 'Points landing directly on a textural boundary',
          explanation:
            'In Pre-lab 7 Table 1, 40% sand / 35% silt / 25% clay lands right near the boundary, so the key accepts "Loam or clay loam". Always double-check 40% clay and 20% sand boundary lines.',
          citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Table 1)' },
        },
      ],
      decisionChecklist: [
        'Check % Clay horizontally, % Silt parallel to left side, % Sand parallel to right side.',
        'Verify % Sand + % Silt + % Clay = 100%.',
        'Match property question carefully: permeable = sand; porous/total water = clay; available water = silt.',
      ],
    },
    quickCheck: {
      prompt: 'When at field capacity, which grain size holds the MOST plant-available soil water?',
      options: ['Sand', 'Silt', 'Clay', 'All hold equal plant-available water'],
      correctIndex: 1,
      explanation: 'Clay holds the most total water (most porous) but holds it too tightly via capillary forces; silt has intermediate porosity/permeability and stores the most plant-available water.',
      citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3 (Q8)' },
    },
  },
  {
    id: 'aerial-photo-interpretation',
    title: 'Aerial Photo Interpretation, 7 Properties & Stereoscopes',
    shortTitle: 'Aerial Photos & Stereo',
    labLabel: 'Lab 8',
    estimatedMinutes: 12,
    summary:
      'Apply the 7 useful properties of aerial photographs, contrast aerial photos against maps, operate pocket/mirror stereoscopes (60% overlap), and infer time of day, sediment load, vegetation, and bedrock age.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 1, label: 'Pre-lab 8 · p. 1 (Properties 1–4)' },
      { sourceId: 'lab8-key', pdfPage: 2, label: 'Pre-lab 8 · p. 2 (Properties 5–7)' },
      { sourceId: 'lab8-key', pdfPage: 7, label: 'Lab 8 · p. 1 (Putnam Park & Shadows)' },
      { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Maps vs. Air Photos & Stereo)' },
    ],
    quick: {
      bullets: [
        '7 Useful Properties of Aerial Photos: (1) Size, (2) Shape, (3) Tone, (4) Pattern, (5) Texture, (6) Shadow, (7) Location & Context.',
        'Maps vs. Aerial Photos: Maps include title, author, date, data source, symbol legend, clear scale, north arrow, and contour elevation lines—aerial photos lack these explicit labels/legends.',
        'Stereovision requires ~60% sequential overlap along a flight line. Place pocket stereoscope with your nose directly above the seam between photos and lens axis perpendicular to the seam.',
        'Key exam inferences: Time of day → Shadow (shadows to NW = sun in SE = mid-morning); Suspended sediment → Tone (lighter gray = muddier); Tallest building → Shadow + Size; Oldest Snake River basalt → Lighter tone / weathered soil (Shape/Tone).',
      ],
      keyFormulaOrRule:
        '7 Properties: Size · Shape · Tone · Pattern · Texture · Shadow · Location & Context  |  Stereo Overlap ≈ 60%',
      primaryCitation: { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Maps vs. Air Photos)' },
    },
    standard: {
      simpleIntro:
        'Unlike maps—which hand you a north arrow, scale bar, contour lines, and legend—an aerial photograph is an unlabeled vertical view of Earth. You decode it using 7 visual clues and 3-D stereoscopic overlap.',
      classMethod: [
        'Know the 7 useful properties and what each unlocks: Size (relative comparison to a known object), Shape (key evidence for landforms—boosted by 3-D stereovision), Tone (light reflection/grayness: water turbidity, soil moisture, basalt weathering), Pattern (orderly grids/subdivisions/orchards/drumlins), Texture (smooth vs. coarse land cover like savanna vs. forest), Shadow (relative heights + time of day!), and Location & Context (nearby associated features like barns near silos).',
        'Know why aerial photos can be less useful than maps (Lab 8 Q2): maps have 7 essential components (title, author, date, source, symbol explanation, clear scale, north arrow) plus contour lines for elevation—aerial photos have no explicit symbol key, no contour lines, no north arrow, no clear printed scale, and no title/date/author.',
        'Stereoscope setup (Lab 8 pp. 2–3): Adjacent flight-line photos overlap ~60%. Use a pocket stereoscope on bound stereograms (nose directly above the dividing line, lens axis perpendicular to the line; rotate slightly or adjust lens spacing to fuse 3-D) and a mirror stereoscope for loose stereo pairs.',
        'Apply to Lab 8 case studies: Shadows on NW sides of buildings or W/NW canyon walls (Marble Canyon) mean sun is in the SE/E → mid-morning. Light water tone (Eau Claire River, The Loop UT) = higher suspended sediment. Death Valley has more extensive channels than Pennsylvania because bare ground (no vegetation) means less infiltration and more runoff.',
      ],
      workedExample: {
        title: 'Inferring Time of Day & Bedrock Age on Aerial Stereo Pairs (Lab 8 Q1, Q20–22 & Q30–31)',
        given: 'North is to the top of Putnam Park / Marble Canyon photos; shadows fall on the NW sides of buildings and W/NW canyon walls. On Snake River Plain (12L/R), basalt becomes lighter and weathers into fertile soil over time.',
        steps: [
          {
            step: '1. Determine time of day from shadow direction',
            detail: 'Shadows point opposite the sun. NW shadows mean the sun is in the SE sky (mid-morning). On Marble Canyon, east-facing walls and the canyon bottom are in full sun while W/NW walls are shaded → sun is in the east and high enough to light the floor → mid-morning. Property: Shadow.',
            citation: { sourceId: 'lab8-key', pdfPage: 12, label: 'Lab 8 · p. 6 (Q20–Q22)' },
          },
          {
            step: '2. Identify forested vs. farmed areas & altitude zonation',
            detail: 'Near Mammoth Cave (16L/R), forests sit on steep hills/ridges while flat valley floors with better soils are farmed (properties: shape, tone, texture). On Black Mesa (9A/B), cooler temperatures + orographic lifting at higher SW elevations keep soils wetter to support trees (properties: tone, texture).',
            citation: { sourceId: 'lab8-key', pdfPage: 13, label: 'Lab 8 · p. 7 (Q27–Q29)' },
          },
          {
            step: '3. Identify oldest basalt & entrenched meanders',
            detail: 'On Snake River Plain (12L/R), the southern section has the oldest basalt (lightest/most weathered into fertile farmland). Comparing Colorado (4L/R) vs. Tallahatchie (17L/R) via Shape: both meander, but Colorado is entrenched in a deep narrow canyon while Tallahatchie flows on a flat floodplain.',
            citation: { sourceId: 'lab8-key', pdfPage: 14, label: 'Lab 8 · p. 8 (Q38)' },
          },
        ],
        result: 'Mid-morning (NW shadows) · Oldest basalt = Southern (weathered/light) · Colorado = entrenched meander canyon',
      },
      commonTraps: [
        {
          trap: 'Your Graded Lab 8 uncaught exam traps (Q1f, Q25, Q29, Q37): shadow compass, Mammoth Cave, Black Mesa & Death Valley explanations',
          fix: 'Check these 4 before Exam 2: (1) Mid-morning sun in SE casts shadows to the NW (not NE!). (2) Mammoth Cave valleys are cleared for farming while steep hills stay forested. (3) Black Mesa altitude zonation = higher elevation is cooler + wetter (orographic precip → trees, NOT glaciers). (4) Death Valley has sparse vegetation → bare ground & extensive runoff channels.',
          citation: { sourceId: 'graded-lab8', pdfPage: 12, label: 'Your Graded Lab 8 · p. 7 (Q27–Q29)' },
        },
        {
          trap: 'Forgetting to check which direction NORTH is on each stereo pair',
          fix: 'Lab 8 deliberately rotates north! Putnam Park, Marble Canyon, Black Mesa, and Rochester have north at the TOP, while Mt. Capulin, Mammoth Cave, and Snake River Plain have north to the LEFT.',
          citation: { sourceId: 'lab8-key', pdfPage: 10, label: 'Lab 8 · p. 4 (Mt. Capulin North Left)' },
        },
        {
          trap: 'Saying "aerial photos have no scale at all"',
          fix: 'Lab 8 Q2 notes aerial photos DO have a scale—you just have no clear printed indication of scale and must calculate/figure it out.',
          citation: { sourceId: 'lab8-key', pdfPage: 8, label: 'Lab 8 · p. 2 (Q2)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Mt. Capulin (p. 50, 1:20,000, north to left): cinder cone built ~60,000 yrs ago. Longest slope is on the East side, steepest slope on the West side → wind blew FROM the West (property: shape).',
        'Swan Pond, Cape Cod (p. 75, 1:25,150): longshore drift runs right-to-left (sand piles up on the updrift side of jetties; properties: shape, tone).',
        'Rochester, NY drumlins (15A/B): elongated glacial hills oriented north-south.',
      ],
      edgeCases: [
        {
          caseTitle: 'Why tone varies for the exact same material (e.g., water)',
          explanation:
            'Pre-lab 8 p. 1 notes water can appear either pure black or pure white depending on sun angle relative to the camera, reflectivity, weather, moisture, and suspended sediment.',
          citation: { sourceId: 'lab8-key', pdfPage: 1, label: 'Pre-lab 8 · p. 1 (Tone)' },
        },
      ],
      decisionChecklist: [
        'Check north orientation FIRST (top vs. left) before answering compass or shadow/time-of-day questions.',
        'Pick the exact Lab 8 property: Shadow (height/time of day), Tone (suspended sediment/basalt age/trees), Shape (landforms/canyons/wind asymmetry), Pattern (grid streets/baseball fields/drainage channels), Texture (forest vs. fields).',
        'For map vs. air photo differences, cite at least two of the 7 map components (clear scale, symbol legend, north arrow, title/date/author) or contour elevation lines.',
      ],
    },
    quickCheck: {
      prompt: 'North is to the TOP of an aerial photo and building shadows fall toward the NORTHWEST. At what time of day was the photo most likely taken, and which useful property tells you?',
      options: [
        'Mid-morning — Shadow',
        'Mid-afternoon — Shadow',
        'Mid-morning — Tone',
        'Sunset — Pattern',
      ],
      correctIndex: 0,
      explanation:
        'Shadows point opposite the sun: NW shadows place the sun in the southeastern sky, which corresponds to mid-morning. The useful property is Shadow.',
      citation: { sourceId: 'lab8-key', pdfPage: 7, label: 'Lab 8 · p. 1 (Q1d–f)' },
    },
  },
  {
    id: 'geologic-time-hazards',
    title: 'Superposition, Cross-Cutting, Relief/Scale & Earthquakes/Volcanoes',
    shortTitle: 'Geologic Time & Hazards',
    labLabel: 'Lab 8',
    estimatedMinutes: 10,
    summary:
      'Order geologic units oldest-to-youngest with Superposition and Cross-Cutting Relationships, compute topographic relief and representative-fraction scale widths, and review Pre-lab 8 earthquake & volcano facts.',
    citations: [
      { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Superposition Fig. 1)' },
      { sourceId: 'lab8-key', pdfPage: 6, label: 'Pre-lab 8 · p. 6 (Mt. St. Helens & Kīlauea)' },
      { sourceId: 'lec-nov19', pdfPage: 5, label: 'Nov 19 Lecture · Slides 37–42 (Richter & Waves)' },
      { sourceId: 'lec-nov19', pdfPage: 7, label: 'Nov 19 Lecture · Slides 50–55 (Tsunamis)' },
    ],
    quick: {
      bullets: [
        'Law of Superposition: In undisturbed sedimentary layers, the OLDEST layer is on the bottom and the YOUNGEST is on top.',
        'Law of Cross-Cutting Relationships: Any igneous intrusion (dike/basalt) or fault that cuts across rock layers is YOUNGER than every layer it cuts.',
        'Earthquakes & Tsunamis (Nov 19 Slides 37–61): P & S waves; Richter Scale ≈ 31× energy per +1.0 step; seismograph records vertical/horizontal motion; liquefaction; underwater quakes trigger Seismic Sea Waves (Tsunamis)—SE Asia Dec 26, 2004 (M 9.15, 275,000+ deaths) & Japan Mar 11, 2011 (M 9.0, ~16,000 deaths).',
        'Volcanoes (Pre-lab 8): Ring of Fire (Pacific Ocean) · Mt. St. Helens May 18, 1980 to North (Landslide FIRST, then lateral blast) · 3 types: Cinder cone, Composite (Stratovolcano), Shield (or Lava Dome) · Hawaiʻi = 5 overlapping volcanoes, Kīlauea = shield, Pele, Thomas Jaggar, 2008 SO₂.',
      ],
      keyFormulaOrRule:
        'Bottom = Oldest (Superposition) · Cutter = Younger (Cross-Cutting)  |  Relief = High − Low  |  Width = Map Dist × RF',
      primaryCitation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Fig. 1)' },
    },
    standard: {
      simpleIntro:
        'Relative geologic dating works like reading a stack of pages with a slice through them: bottom layers were laid down first, and anything cutting across those layers (magma or a fault) had to happen afterward.',
      classMethod: [
        'Step 1 — Order undisturbed sedimentary beds from bottom (oldest) to top (youngest) using the Law of Superposition.',
        'Step 2 — Apply the Law of Cross-Cutting Relationships: an igneous intrusion cutting through layers is younger than all layers it penetrates; a fault that offsets both the layers AND the intrusion is younger than all of them.',
        'Step 3 — Topographic Relief & RF Scale Width (Lab 8 Q3, Q10, Q18–19, Q26, Q32–33): Relief = highest elevation − lowest elevation. Width from scale 1:RF = measured distance × RF, then divide by 100 cm/m (metric) or 12 in/ft (imperial).',
        'Step 4 — Review Pre-lab 8 Earthquakes & Volcanoes: Pacific Ocean Ring of Fire; Native American oral earthquake history in Pacific Northwest (OR, WA, BC); Mt. St. Helens (May 18, 1980, north blast, landslide FIRST); 160+ US volcanoes; 3 types (cinder cone, composite/stratovolcano, shield/lava dome); Hawaiʻi (5 overlapping volcanoes, Kīlauea = shield, Pele = volcano deity, Thomas Jaggar = HVO founder, SO₂ gas increase in 2008).',
      ],
      workedExample: {
        title: 'Pre-lab 8 Figure 1 Stratigraphy + Meteor Crater Scale Width (Lab 8 Q10)',
        given: 'Fig. 1 shows horizontal layers C (shale, bottom), B (limestone, middle), A (sandstone, top), cut by basalt dike D, and ALL of them offset by fault E. On Meteor Crater (scale 1:40,000), the crater measures 3.0 cm across on the photo.',
        steps: [
          {
            step: '1. Order the horizontal sedimentary layers (Superposition)',
            detail: 'From bottom to top: C (shale, oldest) → B (limestone) → A (sandstone).',
            citation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Fig. 1)' },
          },
          {
            step: '2. Place basalt D and fault E (Cross-Cutting)',
            detail: 'Basalt dike D cuts across C, B, and A, so D is younger than A. Fault E offsets C, B, A, AND basalt D, so E is the most recent feature. Oldest → youngest: C, B, A, D, E.',
            citation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Q11)' },
          },
          {
            step: '3. Convert photo width with RF scale (Meteor Crater)',
            detail: '3 cm × 40,000 = 120,000 cm. Convert cm to meters: 120,000 cm ÷ 100 cm/m = 1,200 m (accepted range: 1,160–1,240 m).',
            citation: { sourceId: 'lab8-key', pdfPage: 10, label: 'Lab 8 · p. 4 (Q10)' },
          },
        ],
        result: 'Youngest → Oldest: E, D, A, B, C  |  Meteor Crater width = 1,200 m',
      },
      commonTraps: [
        {
          trap: 'Your Graded Lab 8 #1 point-loss pattern (-6 of 7 Lab 8 pts): wrong scale (topo vs. photo), summit spot elevations & base-to-base width',
          fix: 'On Lab 8 you lost points on Q3 (read 8,160 contour instead of summit spot elevation), Q11/Q14 (RF scale), Q19 (used 1:33,000 photo scale when prompt asked "Using the topographic map"!), Q32 (left blank -2), and Q33 (measured 0.2 in crest contour instead of full base-to-base drumlin width). Verify WHICH map/photo scale is requested and never skip a relief item!',
          citation: { sourceId: 'graded-lab8', pdfPage: 10, label: 'Your Graded Lab 8 · p. 5 (Q14 & Q19)' },
        },
        {
          trap: 'Your Graded Pre-lab 8 Q21 trap (-1 pt): circling "Lateral Blast" instead of "Landslide" first at Mt. St. Helens',
          fix: 'On May 18, 1980, the catastrophic north-flank LANDSLIDE happened FIRST, uncapping magma pressure and triggering the northward lateral blast.',
          citation: { sourceId: 'graded-lab8', pdfPage: 5, label: 'Your Graded Pre-lab 8 · p. 6 (Q21)' },
        },
        {
          trap: 'Listing youngest-to-oldest when the question asks oldest-to-youngest (or vice versa!)',
          fix: 'ALWAYS read the labels on slots 1..5! Pre-lab 8 Q11 labels #1 "most recent" and #5 "oldest", while Practice Q6 warns "from oldest to youngest (or vice versa)".',
          citation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Q11)' },
        },
        {
          trap: 'Forgetting to convert cm → m (÷ 100) or inches → feet (÷ 12) after multiplying by RF',
          fix: 'An RF like 1:40,000 is unitless: cm × 40,000 gives cm (watch trailing zeros: 3 × 40,000 = 120,000 cm!), and inches × 24,000 gives inches. Always perform the final unit conversion.',
          citation: { sourceId: 'lab8-key', pdfPage: 11, label: 'Lab 8 · p. 5 (Q19)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Interpolation for topographic relief (Lab 8 Q18, Q26, Q32): if the highest contour is 560 ft (contour interval 10 or 20 ft), the true summit lies above 560 ft (e.g., 570 ft), and the valley floor lies slightly below the lowest contour (e.g., 460 ft when lowest contour is 470 ft).',
        'Mt. St. Helens sequence (Pre-lab 8 Q21): the massive sector collapse LANDSLIDE happened FIRST, uncapping pressure and triggering the northward LATERAL BLAST.',
      ],
      edgeCases: [
        {
          caseTitle: 'When an intrusion stops below an upper layer',
          explanation:
            'If a dike cuts layers C and B but stops cleanly at the base of layer A without entering A, then the dike is YOUNGER than B but OLDER than A (C → B → dike → A).',
          citation: { sourceId: 'lab8-key', pdfPage: 4, label: 'Pre-lab 8 · p. 4 (Q11)' },
        },
      ],
      decisionChecklist: [
        'Read direction requested: Oldest → Youngest vs. Youngest → Oldest.',
        'Stack sedimentary beds bottom-up; place any cutting dike/fault AFTER every unit it breaks.',
        'For RF width: photo length × RF denominator → convert cm÷100 = m or in÷12 = ft.',
      ],
    },
    quickCheck: {
      prompt: 'During the May 18, 1980 eruption of Mt. St. Helens, which occurred FIRST—the lateral blast or the landslide?',
      options: ['Landslide', 'Lateral blast', 'Both started simultaneously', 'Lava dome collapse'],
      correctIndex: 0,
      explanation:
        'Pre-lab 8 Q21: The landslide occurred FIRST on the north flank, uncapping the magma system and triggering the northward lateral blast.',
      citation: { sourceId: 'lab8-key', pdfPage: 6, label: 'Pre-lab 8 · p. 6 (Q19–Q21)' },
    },
  },
  {
    id: 'stream-discharge',
    title: 'Stream Discharge & Channel Geometry (Q = w·d·v)',
    shortTitle: 'Discharge (Q = wdV)',
    labLabel: 'Lab 9',
    estimatedMinutes: 8,
    summary:
      'Calculate stream discharge (Q = A·V = w·d·v), rearrange cleanly for width, depth, or velocity under constant discharge, and preserve proper SI/US units and rounding.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 6, label: 'Lab 9 · p. 1 (Diagram & Q1)' },
      { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q2–Q4 Algebra)' },
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q10' },
    ],
    quick: {
      bullets: [
        'Discharge formula: Q = A · V = w · d · v (units: m³/s or ft³/s [cfs]).',
        'Rearrangements at constant Q: v = Q / (w · d),  d = Q / (w · v),  w = Q / (d · v).',
        'Physical intuition: narrow channel (w ↓) → faster flow (v ↑); steeper slope (v ↑) → shallower depth (d ↓).',
        'As drainage area increases downstream (Chippewa Falls 5,650 mi² → Durand 9,010 mi²), discharge increases.',
      ],
      keyFormulaOrRule: 'Q = A·V = w·d·v  →  v = Q/(w·d)  |  d = Q/(w·v)  |  Units: Q in m³/s, v in m/s, w & d in m',
      primaryCitation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q2–Q4)' },
    },
    standard: {
      simpleIntro:
        'Discharge (Q) is the volume of water passing a cross-section of a stream each second. Think of a garden hose: if the same volume of water flows through a narrower nozzle, the water has to speed up.',
      classMethod: [
        'Write the base equation first: Q = A × V, where cross-sectional area A = width (w) × average depth (d), so Q = w × d × v.',
        'Check whether the problem gives area A directly (like Lab 9 Q1: 5.2 m² × 0.26 m/s) or separate w and d (like Lab 9 Q2: 12 m × 1.9 m × 0.21 m/s).',
        'When a downstream reach narrows or steepens with constant discharge, isolate the unknown BEFORE plugging in numbers: v = Q / (w × d) or d = Q / (w × v).',
        'Keep parentheses around the denominator on your calculator! Round strictly to the precision requested (nearest 0.1 or 0.01) and label units (m³/s, m/s, or m).',
      ],
      workedExample: {
        title: 'Solving for New Velocity When Channel Narrows (Lab 9 Q2–Q3 Style)',
        given: 'From Practice Q10: Q = 4.0 m³/s, W = 3.0 m, D = 3.0 m. Find average velocity V (round to 0.01).',
        steps: [
          {
            step: '1. Write the rearranged formula for V',
            detail: 'Since Q = W × D × V, divide both sides by (W × D): V = Q / (W × D).',
            citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q3)' },
          },
          {
            step: '2. Compute cross-sectional area in the denominator first',
            detail: 'A = W × D = 3.0 m × 3.0 m = 9.0 m².',
            citation: { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q10' },
          },
          {
            step: '3. Divide Q by A and cancel units',
            detail: 'V = (4.0 m³/s) / (9.0 m²) = 0.4444… m/s → rounds to 0.44 m/s.',
            citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q3)' },
          },
        ],
        result: 'V = 0.44 m/s',
      },
      commonTraps: [
        {
          trap: 'Missing parentheses on calculator: typing Q / w * d instead of Q / (w * d)',
          fix: 'Multiply w × d first to get cross-sectional area A, then divide Q by A. Otherwise you multiply by d instead of dividing by it!',
          citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q3–Q4)' },
        },
        {
          trap: 'Wrong units on discharge (writing m³ or m/s instead of m³/s)',
          fix: 'Discharge is a rate of volume per time: m × m × (m/s) = m³/s (or cfs = ft³/s).',
          citation: { sourceId: 'lab9-key', pdfPage: 6, label: 'Lab 9 · p. 1 (Q1)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Notice Lab 9 Q3 & Q4 used the rounded Q = 4.8 m³/s from Q2 (rather than 4.788) when computing downstream v and d. Always show your intermediate substitution line so you earn full method credit even if rounding varies slightly.',
        'Qualitative check: if W is cut in half while Q and D stay constant, V must double; if V doubles while Q and W stay constant, D must halve.',
      ],
      edgeCases: [
        {
          caseTitle: 'Changing two variables simultaneously',
          explanation:
            'Practice Q10 asks "What would Q be if W, D, or V changed?" Because Q is directly proportional to each factor, doubling W doubles Q; halving D halves Q; doubling both W and V quadruples Q.',
          citation: { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q10' },
        },
      ],
      decisionChecklist: [
        'List knowns (Q, A or W & D, V) with units.',
        'Solve algebraically for the unknown before substituting.',
        'Compute denominator product first, divide, check sanity (narrower → faster; steeper → shallower), round, and attach units.',
      ],
    },
    quickCheck: {
      prompt: 'A stream carries Q = 6.0 m³/s through a channel 5.0 m wide and 2.0 m deep. What is its average velocity?',
      options: ['0.60 m/s', '2.40 m/s', '60.0 m/s', '0.60 m³/s'],
      correctIndex: 0,
      explanation: 'V = Q / (W × D) = 6.0 m³/s ÷ (5.0 m × 2.0 m) = 6.0 ÷ 10.0 = 0.60 m/s. Note that 0.60 m³/s has the wrong units for velocity!',
      citation: { sourceId: 'lab9-key', pdfPage: 7, label: 'Lab 9 · p. 2 (Q3)' },
    },
  },
  {
    id: 'fluvial-landforms',
    title: 'Fluvial Landforms & Aerial Stereo Interpretation',
    shortTitle: 'Fluvial Landforms',
    labLabel: 'Lab 9',
    estimatedMinutes: 10,
    summary:
      'Recognize cutbanks, point bars, floodplains, alluvial terraces, oxbow lakes, braided channels, deltas, and graded vs. ungraded streams on campus and aerial stereo pairs.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 1, label: 'Pre-lab 9 · p. 1 (Cutbank & Point Bar)' },
      { sourceId: 'lab9-key', pdfPage: 2, label: 'Pre-lab 9 · p. 2 (Terrace & Oxbow)' },
      { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Graded/Ungraded & Terraces)' },
      { sourceId: 'lab9-key', pdfPage: 9, label: 'Lab 9 · p. 4 (Braided & Delta)' },
    ],
    quick: {
      bullets: [
        'UWEC Campus examples: South bank by footbridge = Cutbank (armored with riprap to stop erosion); North side upstream = Point bar; McIntyre Library = raised on pillars on floodplain; Upper campus = Alluvial terrace; Half Moon Lake = Oxbow lake.',
        'Ungraded stream = excess stream power → active downcutting → steep canyons/V-valleys, NO floodplain. Graded stream = just enough power → lateral migration → wide floodplain.',
        'Alluvial (stream) terraces = abandoned floodplains formed when a stream is rejuvenated (excess power) and downcuts/incises into its former floodplain.',
        'Braided stream = excess sediment load (more sediment than the stream can transport) or reduced discharge. Light gray river water vs. dark oxbow = high suspended sediment load.',
      ],
      keyFormulaOrRule:
        'Ungraded = downcutting (canyon, no floodplain) · Graded = lateral shifting (floodplain) · Terrace = rejuvenated downcutting into old floodplain',
      primaryCitation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q5–Q8)' },
    },
    standard: {
      simpleIntro:
        'Rivers leave distinct signatures depending on whether they have extra energy to carve downward (ungraded) or are balanced and sweeping side-to-side (graded). You can read those landforms right off the UWEC campus and black-and-white stereo photos.',
      classMethod: [
        'Meander dynamics: Outside bend = cutbank (erosion; protected by riprap on UWEC south bank). Inside bend = point bar (mostly unvegetated sediment deposit). Cutoff meander = oxbow lake (Half Moon Lake).',
        'Flood hazard clues on campus: McIntyre Library sits lower on the floodplain (raised on pillars, windowless lower floor to resist flooding), while Schofield Hall sits higher and upper campus rests on an ancient alluvial terrace (former floodplain 10,000–25,000 yrs ago).',
        'Graded vs. Ungraded on stereo pairs: Look for a flat floodplain and meanders (graded: Yukon River 31L/R, Tallahatchie 17L/R) vs. narrow steep-sided canyon walls with no floodplain (ungraded: Idaho 3L/R, Colorado River 4L/R, Obey River).',
        'Tone & flow direction clues: Muddy rivers with high suspended sediment load look lighter gray than still, clear oxbow lakes. In a delta (distributary branches entering quiet water), follow the light-gray sediment plume discharging into the quiet water body to infer flow direction.',
      ],
      workedExample: {
        title: 'Diagnosing Stream Terraces & Water Tone on Stereo Pairs (Lab 9 Q6–Q8)',
        given: 'A stereo pair shows flat step-like surfaces rising above a river, and a second pair shows a light-gray meandering river beside dark-gray crescent lakes.',
        steps: [
          {
            step: '1. Identify the stepped flat surfaces & process',
            detail: 'These are alluvial (stream) terraces—abandoned floodplains created when a stream is rejuvenated (gains excess power) and downcuts (entrenches/incises) into its former floodplain.',
            citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q6)' },
          },
          {
            step: '2. Explain the lighter tone of the active river vs. oxbow lakes',
            detail: 'The active river carries a high suspended sediment load (muddy water reflects more light → lighter gray), whereas cutoff oxbow lakes are still water where sediment has settled out (darker gray).',
            citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q7–Q8)' },
          },
        ],
        result: 'Alluvial terraces (rejuvenation + downcutting) & lighter river tone (high suspended load)',
      },
      commonTraps: [
        {
          trap: 'Calling a terrace an "active floodplain"',
          fix: 'A terrace is an ABANDONED floodplain left high and dry after stream rejuvenation and downcutting.',
          citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q6b)' },
        },
        {
          trap: 'Saying braided streams form because of high water power',
          fix: 'The opposite! Braided streams (like North Platte River) have EXCESS SEDIMENT LOAD (more than they can transport) or a reduction in discharge.',
          citation: { sourceId: 'lab9-key', pdfPage: 9, label: 'Lab 9 · p. 4 (Q9b)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Dams & reservoirs (Pre-lab 9 Section 3): As the Missouri River enters Lake Sakakawea behind Garrison Dam, velocity drops, suspended sediment settles out (changing lake color from muddy upstream to clear downstream), building a delta at the upstream end so the reservoir will eventually fill in.',
        'Chippewa Flowage (Sawyer County, home to Lac Courte Oreilles Band of Lake Superior Chippewa / Ojibwe): created by hydroelectric/flood-control dam; flooded upstream village, trading post, graves, and wild rice beds, while affecting downstream resources; Lac Courte Oreilles Band presently controls the power plant.',
        'Environmental personhood (Pre-lab 9 Q18–Q24): New Zealand (2017) first granted legal rights to Te Awa Tupua / Whanganui River (Māori: "The river flows from the mountain to the sea. I am the river. The river is me."); Bangladesh (July 2019, nearly 100% delta land) granted all its rivers human legal status ("considered as our mother").',
      ],
      edgeCases: [
        {
          caseTitle: '(K)nickpoints & Base Level (Nov 24 Lecture Slides 85 & 91)',
          explanation:
            'A (k)nickpoint is an abrupt change in gradient along a stream’s longitudinal profile (such as rapids or a waterfall). Base level is the lowest elevation to which a stream can erode its valley.',
          citation: { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slides 80–85' },
        },
      ],
      decisionChecklist: [
        'Canyon/steep sides/no floodplain = ungraded; wide floodplain/meanders = graded.',
        'Stepped benches above river = alluvial terraces (rejuvenation + downcutting).',
        'Multiple intertwined bars/channels = braided (excess sediment load / reduced discharge).',
        'Light gray water = suspended sediment; branching into quiet water = delta.',
      ],
    },
    quickCheck: {
      prompt: 'How are alluvial (stream) terraces created?',
      options: [
        'A stream deposits excess sediment to form braided channels',
        'A stream is rejuvenated (excess power) and downcuts into its former floodplain',
        'A meander neck is cut off during a flood to leave a crescent lake',
        'Riprap prevents lateral erosion along an outside cutbank',
      ],
      correctIndex: 1,
      explanation: 'Stream terraces are abandoned floodplains formed when stream rejuvenation causes the river to downcut (incise/entrench) into its old floodplain.',
      citation: { sourceId: 'lab9-key', pdfPage: 8, label: 'Lab 9 · p. 3 (Q6b)' },
    },
  },
  {
    id: 'flood-frequency',
    title: 'Flood Frequency, Recurrence Interval & Exceedance Probability',
    shortTitle: 'Flood Frequency',
    labLabel: 'Lab 9',
    estimatedMinutes: 10,
    summary:
      'Calculate recurrence interval RI = (n+1)/m and exceedance probability %P = (1/RI)×100, read annual flood frequency curves, know the 2.33-year mean annual flood rule, and compute expected floods over multi-year spans.',
    citations: [
      { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (RI Formula & 2.33 yr)' },
      { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (%P & Multi-Year Q16–Q19)' },
      { sourceId: 'lab9-key', pdfPage: 13, label: 'Lab 9 · p. 8 (Graph 1 Flood Curve)' },
      { sourceId: 'practice-questions', pdfPage: 2, label: 'Practice Exam · Q11' },
    ],
    quick: {
      bullets: [
        'Estimated Recurrence Interval: RI = (n + 1) / m  (n = total years in record; m = rank from LARGEST = 1 to smallest = n).',
        'Exceedance Probability (%): %P = (1 / RI) × 100. Remember: RI is a probability statement, NOT a prediction schedule.',
        'Mean Annual Flood: statistical recurrence interval is ALWAYS 2.33 years (explicitly called out in Practice Exam Q11!).',
        'Expected floods in T years: Expected count = T / RI (e.g., 20 yrs ÷ 1.75 yrs = 11.4 → 11 times).',
      ],
      keyFormulaOrRule: 'RI = (n + 1) / m  |  %P = (1 / RI) × 100  |  Mean Annual Flood RI = 2.33 years',
      primaryCitation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (RI & Mean Flood)' },
    },
    standard: {
      simpleIntro:
        'A "10-year flood" does NOT wait 10 years between appearances—it means a flood of that size or larger has a 1-in-10 (10%) chance of happening in ANY single water year (Oct 1 – Sep 30).',
      classMethod: [
        'Rank annual peak discharges from largest (m = 1) to smallest (m = n) across the water-year record.',
        'Compute estimated recurrence interval: est. RI = (n + 1) / m (units: years). Note: the Chippewa River at Durand record has n = 96 years (1929–2024); spring snowmelt causes most annual peaks in April.',
        'Read the Annual Flood Frequency Curve (Graph 1) in BOTH directions: (a) given RI (log-like x-axis) → go up to the straight best-fit line → read Peak Discharge (cfs) on y-axis; (b) given discharge → go across to the line → read RI on x-axis.',
        'Compute exceedance probability: %P = (1 / RI) × 100 (round to 0.01%). For multi-year expectation (Lab 9 Q19): Expected times in T years = T / RI.',
        'Memorize the Mean Annual Flood rule (Lab 9 Q15 & Practice Q11): average of all annual peak discharges has a theoretical RI of 2.33 years.',
      ],
      workedExample: {
        title: 'Durand Flood Threshold Expectancy & Exceedance Probability (Lab 9 Q17 & Q19)',
        given: 'On Graph 1 (Durand), 95,000 cfs corresponds to RI = 33 years; downtown Durand floods at ≥ 42,000 cfs (RI ≈ 1.75 years).',
        steps: [
          {
            step: '1. Exceedance probability for 95,000 cfs (RI = 33 yrs)',
            detail: '%P = (1 / 33) × 100 = 3.0303…% → 3.03% chance in any single water year.',
            citation: { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (Q17)' },
          },
          {
            step: '2. Expected floods ≥ 42,000 cfs in 20 years',
            detail: 'Average count = 20 years ÷ 1.75 years/flood = 11.43 → rounds to 11 times in 20 years (using RI = 1.8 yrs gives 11.11 → also 11 times).',
            citation: { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (Q19)' },
          },
          {
            step: '3. Mean annual flood check',
            detail: 'At RI = 2.33 years on Graph 1, peak discharge is ~48,380 cfs (the mean of all 96 annual peaks).',
            citation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (Q15)' },
          },
        ],
        result: '95,000 cfs → %P = 3.03% · Downtown Durand (≥ 42,000 cfs) → ~11 times per 20 years · Mean annual flood RI = 2.33 yrs',
      },
      commonTraps: [
        {
          trap: 'Ranking smallest flood as m = 1 instead of largest flood as m = 1',
          fix: 'The LARGEST flood has m = 1 so it gets the LONGEST recurrence interval: RI = (n+1)/1. The smallest flood has m = n (RI ≈ 1.01 yrs).',
          citation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5' },
        },
        {
          trap: 'Forgetting × 100 when reporting %P (writing 0.03 instead of 3.03%)',
          fix: 'Formula is %P = (1 / RI) × 100. Check that RI = 10 yrs gives 10%, not 0.10%.',
          citation: { sourceId: 'lab9-key', pdfPage: 11, label: 'Lab 9 · p. 6 (Q17)' },
        },
        {
          trap: 'Misreading the nonlinear (logarithmic-probability) x-axis on Graph 1',
          fix: 'Watch tick spacing carefully between 1.01, 1.1, 1.5, 2, 5, 10, 20, 50, 100, and 200 years—the intervals are NOT uniform.',
          citation: { sourceId: 'lab9-key', pdfPage: 13, label: 'Lab 9 · p. 8 (Graph 1)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'A water year runs from October 1 through September 30 (so winter snowpack and spring snowmelt fall in the same water year).',
        'On the Chippewa River at Durand (Table 1, 1929–2024): largest flood = 123,000 cfs (April 2, 1967); smallest annual flood = 15,600 cfs (April 25, 1964); 2023 flood = 82,600 cfs (April 23, 2023, RI = 15–16 yrs, %P = 6.25–6.67%).',
      ],
      edgeCases: [
        {
          caseTitle: 'Why a 100-year flood can occur twice in 10 years',
          explanation:
            'Because each water year is treated as an independent probability trial (1% chance every year), RI is an average spacing over a very long record—never a countdown timer.',
          citation: { sourceId: 'lab9-key', pdfPage: 9, label: 'Lab 9 · p. 4 (Section 3 Intro)' },
        },
      ],
      decisionChecklist: [
        'Confirm n (total years) and m (rank from largest = 1).',
        'Calculate RI = (n + 1) / m in years.',
        'Calculate %P = (1 / RI) × 100 rounded to 0.01%.',
        'Remember Mean Annual Flood RI = 2.33 years.',
      ],
    },
    quickCheck: {
      prompt: 'According to statistical theory in Lab 9, what is the recurrence interval (RI) of the mean annual flood?',
      options: ['1.01 years', '2.00 years', '2.33 years', '10.0 years'],
      correctIndex: 2,
      explanation: 'By statistical theory (Lab 9 Q15 and Practice Exam Q11), the mean annual flood has a recurrence interval of 2.33 years.',
      citation: { sourceId: 'lab9-key', pdfPage: 10, label: 'Lab 9 · p. 5 (Q15)' },
    },
  },
  {
    id: 'slope-gradient-knickpoints',
    title: 'Topographic Slope (% & Degrees), Stream Profile & (K)nickpoints',
    shortTitle: 'Slope & Knickpoints',
    labLabel: 'Lab 5 & Lec',
    estimatedMinutes: 9,
    summary:
      'Compute topographic and stream gradient as % slope and ° slope using rise/run with matching units, interpret contour spacing, and define longitudinal profile, (k)nickpoint, and base level from your Nov 24 lecture slides.',
    citations: [
      { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Slope Formulas & Q10)' },
      { sourceId: 'lab5-key', pdfPage: 11, label: 'Lab 5 · p. 7 (Priory Rd & River Q11–12)' },
      { sourceId: 'formula-packet', pdfPage: 2, label: 'Formula Sheet · p. 2 (Slope)' },
      { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slides 80–85 (Knickpoint)' },
    ],
    quick: {
      bullets: [
        'Percent Slope: % slope = (rise / run) × 100. Degree Slope: ° slope = invtan(rise / run) [calculator MUST be in DEGREES mode!].',
        'Sanity check from Lab 5 p. 6: rise = 100 ft, run = 100 ft MUST give 100% and 45°. If you get 0.785°, your calculator is stuck in RADIANS!',
        'Rise and Run MUST be in the SAME units (both ft or both m) before dividing. On topo maps, closer contour lines = steeper slope.',
        'Nov 24 Slides 80–91: Longitudinal profile = change in gradient from stream source to outlet · (K)nickpoint = abrupt change in gradient along the longitudinal profile · Base level = lowest level to which a stream can erode its valley.',
      ],
      keyFormulaOrRule:
        '% slope = (rise / run) × 100  |  ° slope = invtan(rise / run)  [same units, DEG mode]  |  Knickpoint = abrupt change in gradient',
      primaryCitation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Section 5)' },
    },
    standard: {
      simpleIntro:
        'Slope (gradient) measures how steeply terrain or a stream drops over a horizontal distance ("rise over run"). You can read it as a percentage (like highway grades) or as an angle in degrees using inverse tangent—and an abrupt steep drop along a river’s long profile is called a knickpoint.',
      classMethod: [
        'Step 1 — Find RISE (elevation difference between the two contour lines or endpoints) in feet or meters.',
        'Step 2 — Find RUN (real-world horizontal distance) in the EXACT SAME units as rise. If measured on a 1:24,000 map in inches: run (ft) = (inches × 24,000) ÷ 12.',
        'Step 3 — Compute % slope = (rise / run) × 100. Compute ° slope = invtan(rise / run) with your calculator set to DEGREES (verify invtan(1) = 45°!).',
        'Step 4 — Visual & fluvial concepts: Closer contour lines indicate a steeper slope (Lab 5 Q15). Along a river’s longitudinal profile (source → outlet), an abrupt change in gradient (waterfalls/rapids) is a (k)nickpoint (Nov 24 Slide 85), and base level is the lowest elevation to which a stream can erode (Slide 91).',
      ],
      workedExample: {
        title: 'Priory Road Slope from Contour Lines & Map Scale (Lab 5 Q11)',
        given: 'Priory Road drops from the 1000-ft contour to the 950-ft contour over a measured map distance of 0.25 inches on a 1:24,000 topo quad.',
        steps: [
          {
            step: '1. Compute rise in feet',
            detail: 'Rise = 1,000 ft − 950 ft = 50 ft.',
            citation: { sourceId: 'lab5-key', pdfPage: 11, label: 'Lab 5 · p. 7 (Q11)' },
          },
          {
            step: '2. Convert map run to feet (same units as rise!)',
            detail: 'Run = 0.25 in × 24,000 = 6,000 inches. Convert to feet: 6,000 in ÷ 12 in/ft = 500 ft.',
            citation: { sourceId: 'lab5-key', pdfPage: 11, label: 'Lab 5 · p. 7 (Q11)' },
          },
          {
            step: '3. Compute % slope and ° slope',
            detail: '% slope = (50 ft / 500 ft) × 100 = 10.0%. ° slope = invtan(50 / 500) = invtan(0.10) = 5.71° → rounds to 5.7°.',
            citation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Formulas)' },
          },
        ],
        result: '% slope = 10.0%  ·  ° slope = 5.7°',
      },
      commonTraps: [
        {
          trap: 'Leaving calculator in RADIANS mode when computing invtan(rise/run)',
          fix: 'Always run Lab 5’s 2-second sanity check before calculating: invtan(100/100) = invtan(1) MUST equal 45° (not 0.785)!',
          citation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6 (Note)' },
        },
        {
          trap: 'Dividing rise in feet by run in miles or inches without converting to matching units',
          fix: 'Convert run into the exact same unit as rise (ft÷ft or m÷m) BEFORE computing rise/run.',
          citation: { sourceId: 'formula-packet', pdfPage: 1, label: 'Formula Sheet · p. 1 (Conversions)' },
        },
        {
          trap: 'Taking invtan(% slope) instead of invtan(rise / run)',
          fix: 'Use the raw decimal ratio (rise / run)—NOT the percentage! For 10% slope, compute invtan(0.10) = 5.7°, NOT invtan(10) = 84.3°.',
          citation: { sourceId: 'formula-packet', pdfPage: 2, label: 'Formula Sheet · p. 2 (Slope)' },
        },
      ],
    },
    deep: {
      deepNotes: [
        'Streams typically have very small slopes compared to roads: in Lab 5 Q12, the Chippewa River dropped 10 ft over 38,000 ft, giving a % slope of just 0.026%.',
        'Nov 24 Slide 103 lists the 4 processes of stream erosion: (a) hydraulic action, (b) bank caving, (c) abrasion/attrition, and (d) solution (corrosion).',
      ],
      edgeCases: [
        {
          caseTitle: 'Why a 100% slope is 45°, not 90°',
          explanation:
            '100% slope means rise = run (1:1 ratio), which forms a 45° right triangle. A vertical cliff (90°) has an undefined/infinite % slope.',
          citation: { sourceId: 'lab5-key', pdfPage: 10, label: 'Lab 5 · p. 6' },
        },
      ],
      decisionChecklist: [
        'Confirm rise and run are in identical units (both ft or both m).',
        'Check calculator is in DEGREES mode (invtan(1) = 45°).',
        'Plug decimal (rise/run) into both formulas: × 100 for %, invtan(rise/run) for °.',
      ],
    },
    quickCheck: {
      prompt: 'According to Professor Jol’s Nov 24 lecture slides (Slide 85), what is a (k)nickpoint?',
      options: [
        'An abrupt change in gradient along a stream’s longitudinal profile',
        'The lowest elevation to which a stream can erode its valley',
        'A crescent lake formed when a meander neck is cut off',
        'A poorly sorted deposit of glacial outwash sand',
      ],
      correctIndex: 0,
      explanation:
        'Nov 24 Lecture Slide 85 defines a (k)nickpoint as an abrupt change in gradient along a stream’s longitudinal profile (such as rapids or a waterfall). Base level (Slide 91) is the lowest level a stream can erode.',
      citation: { sourceId: 'lec-nov24', pdfPage: 12, label: 'Nov 24 Lecture · Slides 80–85' },
    },
  },
];

export function getTopicById(topicId: string): TopicLesson | undefined {
  return TOPIC_LESSONS.find((t) => t.id === topicId);
}
