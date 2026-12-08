export interface ExplainWhyContent {
  headline: string;
  intuition: string;
  courseText: {
    sourceLabel: string;
    quoteOrFact: string;
    sourceId: string;
    pdfPage: number;
  };
  realWorldExample: string;
  whyNotOthers?: string;
}

const BY_ITEM_ID: Record<string, ExplainWhyContent> = {
  // Exact question from Landon's screenshot (Lab 7 Q16-Q18: Plasticity!)
  'dst-0b': {
    headline: 'Why Plasticity (Worm Test) Is the Most Informative Consistence Test',
    intuition:
      'Soil consistence measures how a soil holds together—or fails—under force. In Lab 7, you ran three tests: rupture resistance (squishing a moist clod), stickiness (squeezing between fingers), and plasticity (rolling soil into 6 mm, 4 mm, and 2 mm "worms"). Plasticity is the game-changer because it tells you whether wet soil acts like rigid sand or soft modeling clay. When saturated with rain, a "very plastic" soil stops supporting vertical loads—it deforms, lets foundations sink, and slowly oozes downhill.',
    courseText: {
      sourceLabel: 'Pre-lab 7 · p. 5 & Lab 7 Key · p. 4 (Q16–Q18)',
      quoteOrFact:
        'Pre-lab 7 p. 5 explains that very plastic soils deform easily when wet—building foundations sink into them and slopes fail/ooze downhill. Across Lab 7’s three soil samples, plasticity spanned the entire 4-class scale (non-plastic in sandy Sample 2 to very plastic in clayey Sample 1), whereas stickiness only spanned 2 of 4 classes and rupture resistance spanned only 3 of 9 classes. That clear spread is why Lab 7 Q16–18 point to Plasticity for the city-planning mission.',
      sourceId: 'lab7-key',
      pdfPage: 5,
    },
    realWorldExample:
      'Imagine building a concrete picnic pavilion in an Eau Claire park. If you pinch a dry clay clod (rupture resistance), it feels rock-hard—so rupture resistance can fool you into thinking it is strong! After three days of spring rain, though, very plastic clay turns into wet Play-Doh: heavy pavilion footings sink unevenly and crack the slab. Meanwhile, landfill engineers WANT that exact plastic, low-permeability clay to line a hazardous waste pit so toxic water cannot seep into groundwater.',
    whyNotOthers:
      'Rupture resistance only tells you how much thumb force breaks an individual ped (and barely separated Samples 1 and 3 in Lab 7). Stickiness mainly tells contractors whether wet mud will gum up excavator buckets and boots—not whether a building foundation will sink.',
  },
  'dst-0a': {
    headline: 'Why Clay—Not Silt—Drives Rupture Resistance, Stickiness, and Plasticity',
    intuition:
      'Think of sand as marbles, silt as dry flour, and clay as microscopic flat magnets. Because clay particles are tiny (< 0.002 mm) with huge surface area and electrical charges, they cling tightly to water films and to each other (cohesion). Add more clay and the soil becomes harder to crush (higher rupture resistance), stickier on your fingers, and easier to roll into thin 2 mm worms (higher plasticity).',
    courseText: {
      sourceLabel: 'Pre-lab 7 · pp. 4–5 & Lab 7 Key · p. 4 (Q15a–c)',
      quoteOrFact:
        'Pre-lab 7 p. 4 states that clay particles are chemically reactive and cohesive—they bind soil peds together and form strong ribbons. Lab 7 Q15a–c establish the unified rule: as clay content increases, rupture resistance, stickiness, AND plasticity all increase (conversely, as sand increases, all three decrease).',
      sourceId: 'lab7-key',
      pdfPage: 4,
    },
    realWorldExample:
      'Wet beach sand (0% clay) crumbles apart the instant you try to roll a worm—non-plastic and loose. Wet river silt feels silky like talcum powder or flour, but still snaps quickly without holding thin ribbons. Potter’s clay (high clay) holds together tightly enough to sculpt into bowls and dries rock-hard.',
    whyNotOthers:
      'Silt feels smooth and holds the most plant-available water, which makes it easy to confuse with clay—but silt lacks clay’s electrostatic cohesion, so it does NOT strongly raise rupture resistance or plasticity (and instead creates freeze-thaw frost-heave hazards in winter).',
  },
  'dst-0c': {
    headline: 'Why Sandy Loam (Sample 2) Drains Faster Than Sandy Clay Loam (Sample 3)',
    intuition:
      'Permeability is how fast water flows THROUGH soil—it depends on the SIZE of the pores, not the total pore volume. Large sand grains leave wide open highways between them so gravity pulls water right through. As soon as you add clay ("Sandy CLAY loam"), tiny clay platelets clog those big channels and slow drainage down.',
    courseText: {
      sourceLabel: 'Pre-lab 7 · pp. 2, 5 & Lab 7 Key · p. 3 (Q11)',
      quoteOrFact:
        'Pre-lab 7 Q5 establishes that sand is the most permeable particle size (Sand > Silt > Clay). On the USDA Textural Triangle, Sandy loam sits closer to 100% sand (< 20% clay), whereas Sandy clay loam has 20–35% clay—making Sample 2 (Sandy loam) more permeable than Sample 3 (Sandy clay loam) and far more permeable than clay-rich Sample 1.',
      sourceId: 'lab7-key',
      pdfPage: 8,
    },
    realWorldExample:
      'Pour a bucket of water onto a sandbox (sandy) versus a muddy clay baseball infield after a storm. The sandbox drains in seconds (high permeability), while puddles sit on the clay infield for hours even though clay has more total microscopic pore space (higher porosity).',
    whyNotOthers:
      'Both Sample 2 and Sample 3 start with the word "Sandy", which is the trap! Always read the second word: adding "clay" in Sandy Clay Loam cuts permeability compared to Sandy Loam.',
  },
  'dk-0a': {
    headline: 'Why Köppen Letter Capitalization Changes the Meaning (and Costs Exam Points)',
    intuition:
      'In the Köppen system, capitalization is a built-in shorthand code: UPPERCASE letters represent major climate zones or major dry/polar subtypes (B + W/S, E + T/F), while lowercase letters always represent secondary seasonal moisture (f, m, w, s) or temperature details (a, b, c, d, h, k). Writing Bwh breaks the rule because W stands for Wüste (Desert)—a major dry subdivision—NOT lowercase w (which means dry winter!).',
    courseText: {
      sourceLabel: 'Pre-lab 6 · p. 4 (Flowchart) & Your Graded Lab 6 · p. 5 (Q21–22)',
      quoteOrFact:
        'The Köppen Flow Chart explicitly prints BW, BS, ET, and EF with TWO capital letters, and Af/Am/Aw, Cf/Cs/Cw, Df/Dw with a lowercase 2nd letter. All 3rd letters (a, b, c, d, h, k) are strictly lowercase. On Graded Lab 6, writing "DFA", "Bwh", "Bwk", and "Bs" cost -4 points with the TA noting "case".',
      sourceId: 'lab6-key',
      pdfPage: 4,
    },
    realWorldExample:
      'Notice the real collision if you ignore case: lowercase w means "dry winter" (like Irkutsk Dwc or Rio Aw), whereas uppercase W means "Wüste / arid desert" (like Cairo BWh). Capitalizing W and S in BW and BS prevents confusing desert/steppe with dry-winter/dry-summer!',
  },
  'dk-0b': {
    headline: 'Why "f" Means "No Dry Season" and "c" Means "Short Cool Summer"',
    intuition:
      'Köppen was German: f comes from *feucht* ("moist/humid all year")—meaning precipitation never drops below the dry-winter (w) or dry-summer (s) cutoff in ANY season. Meanwhile, the 3rd letter (a, b, c, d) measures summer warmth: a = hot summer (≥ 22°C), b = mild summer (≥ 4 months ≥ 10°C), and c = short cool summer (fewer than 4 months ≥ 10°C).',
    courseText: {
      sourceLabel: 'Pre-lab 6 · p. 4 (Flowchart) & Lab 6 Key · p. 2 (Q9 Yellowknife)',
      quoteOrFact:
        'In Lab 6 Q9, Yellowknife (62.5°N) has coldest Jan = -27.8°C (< -3°C → D), no dry winter (< 1/10 wettest summer fails → f), and only 3 months ≥ 10°C (Jun–Aug → c). Its Goode’s Atlas name is "Subarctic, no dry season, short cool summer" (writing "no dry summer" loses credit because f covers the whole year).',
      sourceId: 'lab6-key',
      pdfPage: 7,
    },
    realWorldExample:
      'Yellowknife in Canada’s Northwest Territories gets brief warm summer afternoons in June–August (13–16°C), then freezes fast by September—so boreal spruce trees survive, but crops needing a 4-month growing season (like Wisconsin’s Dfb corn/soybeans) cannot.',
  },
  'dsh-0a': {
    headline: 'Why "Highly Chemically Reactive" Matters So Much for Humus',
    intuition:
      'Humus isn’t just passive dead leaves sitting in dirt—because it is broken down to colloidal (microscopic) size, every tiny speck has enormous negative surface charge. That high chemical reactivity acts like a nutrient magnet, holding onto essential plant ions (calcium, potassium, magnesium) so rainwater doesn’t wash them away.',
    courseText: {
      sourceLabel: 'Pre-lab 7 · pp. 1–2 (Q4) & Your Graded Pre-lab 7 · p. 2',
      quoteOrFact:
        'Pre-lab 7 p. 1 defines humus as decomposed organic matter of colloidal (microscopic) size that is highly chemically reactive, highly mobile, and gives soils low color values (dark brown/black). Pre-lab 7 Q4 awards 3 separate points—1 for composition, 1 for colloidal size, and 1 for being highly chemically reactive.',
      sourceId: 'lab7-key',
      pdfPage: 1,
    },
    realWorldExample:
      'That’s why black Midwest prairie topsoil (10YR 2/1, rich in humus like Lab 7 Sample 2) makes a phenomenal community garden, whereas pure quartz sandstone sand (Lab 7 Sample 4, almost zero humus or clay reactivity) is poor for farming because water flushes nutrients straight through it.',
  },
  'dcb-0a': {
    headline: 'Why "Moist Air Masses + Lifting" Beats "Prevailing Westerlies"',
    intuition:
      'Wind by itself never makes rain—hot dry desert winds blow across the Sahara every day without a single drop falling! To make clouds and rain ANYWHERE on Earth, the atmosphere physically needs two ingredients: (1) water vapor in the air (moist maritime air masses) AND (2) a lifting mechanism that forces that air upward to expand, cool to its dew point, and condense.',
    courseText: {
      sourceLabel: 'Lab 6 Key · p. 5 (Q18)',
      quoteOrFact:
        'Lab 6 Q18 specifically reminds you: "(remember from lecture that there are two atmospheric conditions that must be in place for precipitation to occur anywhere)." The official answer key lists: 1. Moist air masses (from the Pacific Ocean), and 2. Lifting mechanisms (orographic lifting over the coastal mountains).',
      sourceId: 'lab6-key',
      pdfPage: 10,
    },
    realWorldExample:
      'Look at Olympic National Park in Washington vs. Yakima just 150 miles east: the exact same prevailing westerlies blow across both! Olympic gets ~140 inches of rain because moist Pacific air is forced UP the Olympic Mountains (orographic lifting); Yakima sits on the dry downwind side (rain shadow) and is semi-arid steppe.',
    whyNotOthers:
      'Prevailing westerlies merely explain which direction air travels—they are a wind belt, not one of the two atmospheric prerequisites (moisture + lifting) required for condensation and rainfall.',
  },
  'dcb-0b': {
    headline: 'Why Eau Claire Sits on the Broadleaf ↔ Boreal/Montane Forest Border',
    intuition:
      'Eau Claire sits at ~45°N in west-central Wisconsin—right along Wisconsin’s famous "tension zone" where warmer southern deciduous hardwoods (oak, maple, basswood) meet colder northern evergreen conifers (pine, spruce, balsam fir).',
    courseText: {
      sourceLabel: 'Pre-lab 6 Key · p. 3 (Q8 — Geosystems pp. 588–589)',
      quoteOrFact:
        'Pre-lab 6 Q8 uses Christopherson’s Geosystems pp. 588–589 global biome map, which places Eau Claire right on the ecotone between (1) Midlatitude broadleaf and mixed forest and (2) Boreal / needleleaf and montane forest.',
      sourceId: 'lab6-key',
      pdfPage: 3,
    },
    realWorldExample:
      'Drive 90 minutes north from Eau Claire toward Hayward or the Chippewa Flowage and maple-oak woods quickly shift into dense pine, spruce, and tamarack boreal forest. The midlatitude grasslands (prairies) lie farther west across Minnesota and the Dakotas.',
  },
  'da-0a': {
    headline: 'Why Higher Elevations in Arizona Have Trees (Altitude Zonation)',
    intuition:
      'As you climb up a mountain or high mesa, air expands and cools (environmental lapse rate ≈ 6.5°C per 1,000 m), AND rising air drops more orographic rain/snow. In hot, dry Arizona, low desert valleys evaporate almost all their rainfall—so only the higher, cooler, wetter mesas hold enough soil moisture for pine and juniper forests.',
    courseText: {
      sourceLabel: 'Lab 8 Key · p. 7 (Black Mesa, AZ · Q27–Q29)',
      quoteOrFact:
        'On Black Mesa (stereo pair 9A/9B, North at top), the Southwest area is higher in elevation than the Northeast. Lab 8 Q29 explains via altitude zonation that higher elevation brings cooler temperatures (less evaporation) and more orographic precipitation, keeping soil wetter so trees thrive.',
      sourceId: 'lab8-key',
      pdfPage: 13,
    },
    realWorldExample:
      'Drive two hours north from Phoenix, AZ (1,100 ft, hot saguaro desert) up to Flagstaff (7,000 ft, ponderosa pine forest and winter ski slopes). Same state, almost the same latitude—elevation alone flips desert into forest!',
    whyNotOthers:
      'Modern Arizona has no glaciers shaping Black Mesa’s tree cover—altitude zonation is driven by temperature lapse rate and orographic precipitation.',
  },
  'da-0b': {
    headline: 'Why Mid-Morning Shadows Point NW (and Why Mammoth Cave Valleys Lack Trees)',
    intuition:
      'Shadows ALWAYS point directly opposite the light source—stand with a lamp behind your right shoulder and your shadow stretches forward-left. In the Northern Hemisphere (Eau Claire, 45°N), the morning sun rises in the East and climbs through the SOUTHEAST sky, so every building casts its shadow toward the NORTHWEST. For Mammoth Cave, humans aren’t going to drive tractors up steep rocky hillsides when flat, fertile valley bottoms are right next door.',
    courseText: {
      sourceLabel: 'Lab 8 Key · p. 1 (Putnam Park Q1d–f) & p. 6 (Mammoth Cave Q24–25)',
      quoteOrFact:
        'Lab 8 Q1d–f: North is at the top of Putnam Park; shadows on the NW sides of buildings place the sun in the SE → mid-morning (property: Shadow). Lab 8 Q24–25: Near Mammoth Cave, KY (broadleaf deciduous biome), flat valleys with fertile soils were cleared for agriculture/farming, leaving forests on steep hills and ridges.',
      sourceId: 'lab8-key',
      pdfPage: 7,
    },
    realWorldExample:
      'Walk across the UWEC campus mall at 9:30 AM facing North: the sun hits your right cheek (SE), and Phillips Hall’s shadow stretches up-left (NW). By 3:00 PM (mid-afternoon), the sun has crossed to the SW and shadows flip to the NE!',
  },
  'dg-0a': {
    headline: 'Why Matching Map vs. Photo Scale (and Measuring Base-to-Base) Prevents 60% of Lab 8 Errors',
    intuition:
      'A Representative Fraction like 1:24,000 is a pure ratio—it means 1 inch on the map equals 24,000 inches on the ground (or 1 cm = 24,000 cm). The two deadliest mistakes on exam day are (1) grabbing the aerial photo’s scale when the question asks you to measure on the topographic map, and (2) measuring only the small top contour loop of a hill instead of its full base-to-base width.',
    courseText: {
      sourceLabel: 'Lab 8 Key · p. 5 (Marble Canyon Q19) & p. 8 (Rochester Drumlin Q33)',
      quoteOrFact:
        'Every standard USGS 7.5-minute topographic quadrangle uses 1:24,000 (1 in = 2,000 ft), whereas aerial stereograms have varied flight-altitude scales (e.g., 1:20,000, 1:33,000, 1:40,000). To get feet from inches: (inches × RF) ÷ 12. To get meters from cm: (cm × RF) ÷ 100.',
      sourceId: 'lab8-key',
      pdfPage: 11,
    },
    realWorldExample:
      'Think of measuring the width of a real hill like a drumlin: if you only measure the tiny flat parking lot at the summit (0.2 in = 400 ft), you completely miss the whole hillside slope! Measuring from the base contour on one side straight across the summit to the base contour on the other side gives the true landform width (~1,500 ft).',
  },
  'dg-0b': {
    headline: 'Why the Landslide Happened BEFORE the Lateral Blast at Mt. St. Helens',
    intuition:
      'Think of shaking a sealed bottle of warm soda: nothing explodes until the cap pops off. For two months before May 18, 1980, rising magma inflated the north flank of Mt. St. Helens into a giant unstable bulge. At 8:32 AM, a magnitude 5.1 earthquake shook that bulge loose—the landslide literally ripped the cap off the pressurized magma chamber, instantly unleashing the sideways lateral blast.',
    courseText: {
      sourceLabel: 'Pre-lab 8 Key · p. 6 (Q19–Q21 — Mt. St. Helens)',
      quoteOrFact:
        'Pre-lab 8 Q19–21: Mt. St. Helens erupted on May 18, 1980 to the North. Q21 asks which occurred first—the lateral blast or the landslide? Key answer: Landslide (the debris avalanche uncapped the volcano and triggered the lateral blast).',
      sourceId: 'lab8-key',
      pdfPage: 6,
    },
    realWorldExample:
      'That north-flank collapse was the largest landslide in recorded human history (~0.67 cubic miles of rock sliding away in seconds), dropping pressure so fast that superheated water flashed to steam and flattened 230 square miles of old-growth forest in a northward fan.',
  },
};

const BY_TOPIC_ID: Record<string, ExplainWhyContent> = {
  'koppen-classification': {
    headline: 'Why You Always Walk the Köppen Flowchart Top-to-Bottom (E → B → A → C → D)',
    intuition:
      'Köppen climates are nested priority rules, not guesses from a map. Polar (E) is checked first because Arctic stations have almost no rain (cold air holds almost no water vapor)—if you checked B before E, Greenland tundra (ET) would look like a desert! Next, B (dry) is checked before A/C/D because precipitation effectiveness depends on temperature: 40 cm of rain in cool Canada makes a forest (Dfc), while 40 cm of rain in hot Nebraska evaporates fast and makes semi-arid steppe (BSk).',
    courseText: {
      sourceLabel: 'Pre-lab 6 · pp. 1, 4–5 (Flowchart & Graphs 1–2)',
      quoteOrFact:
        'Order: E (every T < 10°C) → B (Graph 1A even, 1B ≥70% high-sun, 1C ≥70% low-sun) → A (every T ≥ 18°C) → C (every T ≥ -3°C) → D (coldest < -3°C). Always flip seasons in the Southern Hemisphere (Oct–Mar = summer, Apr–Sep = winter) and keep letter casing exact (BW, BS, ET, EF have 2 capitals; A/C/D 2nd & all 3rd letters are lowercase).',
      sourceId: 'lab6-key',
      pdfPage: 4,
    },
    realWorldExample:
      'Compare Scottsbluff, Nebraska (MAT 9.1°C, MAP 38.7 cm, 75% summer rain → BSk steppe) with Yellowknife, Canada (MAT -5.1°C, MAP 25.7 cm → Dfc humid boreal forest). Yellowknife actually gets LESS rain than Nebraska, yet it’s classified as HUMID because freezing temperatures drastically reduce evaporation!',
  },
  'climate-biomes': {
    headline: 'How Climate Controls Shape Global Biomes',
    intuition:
      'Natural vegetation is basically a living thermometer and rain gauge. Forests need both enough warmth (at least one month ≥ 10°C) AND enough moisture (humid A, C, or D). Drop precipitation into semi-arid BS and trees give way to drought-hardy grasslands; drop further into BW and only desert scrub survives; drop warmth below 10°C all year (ET) and permafrost + short summers block trees completely.',
    courseText: {
      sourceLabel: 'Lab 6 Key · p. 5 (Q15–Q23) & Practice Exam · Q5',
      quoteOrFact:
        'Core Practice Q5 pairs: Tundra = ET, Grassland = BS, Tropical Rainforest = Af, Desert = BW, Broadleaf deciduous forest = Cf, Conifer/boreal forest = Df. Wet Pacific NW (Cfb/Cfc) = Moist air masses + Orographic lifting; drier California/Baja (Csa/Csb) = Subtropical High Pressure (descending air).',
      sourceId: 'lab6-key',
      pdfPage: 10,
    },
    realWorldExample:
      'Look along Highway 101 from Forks, Washington (temperate rainforest dripping with moss under moist Pacific air + Olympic Mountain lifting) south to San Diego, California (dry Mediterranean chaparral scrub baked under summer Subtropical High Pressure).',
  },
  'soil-horizons-color': {
    headline: 'How Soil Horizons & Munsell Color Reveal Chemistry and Drainage',
    intuition:
      'Rainwater slowly percolating downward acts like a chemical conveyor belt: it mixes dark decayed organic matter (humus) into topsoil (A), washes clay and iron oxides OUT of the bleached E horizon ("Exit"), and deposits them into the enriched B horizon ("Bank"). Munsell color reads those exact pigments objectively: Value (light/dark) tracks dark humus, Hue (color page) tracks the *type* of iron mineral, and Chroma (vividness) tracks the *amount/concentration* of oxidized iron (good drainage).',
    courseText: {
      sourceLabel: 'Pre-lab 7 · p. 2, Lab 7 Key · pp. 1–2 & Practice Exam · Q4',
      quoteOrFact:
        'O = organic (not mineral), A = topsoil (mineral + humus), E = eluviated/lost, B = illuviated/gained, C = unconsolidated parent material, R = bedrock. Munsell Hue Value/Chroma (Practice Q4): Type of iron oxide = Hue; Amount/concentration of iron oxide = Chroma; Organic matter/humus = Value.',
      sourceId: 'lab7-key',
      pdfPage: 6,
    },
    realWorldExample:
      'Just like a steel nail rusts bright orange-brown in open air (oxygenated/well-drained → high Chroma red-brown soil) but stays dull gray underwater (waterlogged/reduced iron → low Chroma gray/blue gley soil), soil color instantly tells an engineer whether a building lot drains well or stays soggy!',
  },
  'soil-texture-consistence': {
    headline: 'Why Sand, Silt, and Clay Behave Completely Differently with Water & Weight',
    intuition:
      'Particle size controls both pore geometry and cohesion. Sand has huge pores → highest permeability (fastest drainage) and strong support for foundations. Clay has microscopic flat plates → highest porosity (most total pore space & water) and highest plasticity/rupture resistance/stickiness, making it terrible for building foundations when wet (sinks/oozes) yet awesome as a watertight landfill liner. Silt sits right in the Goldilocks middle → holds the most plant-available water.',
    courseText: {
      sourceLabel: 'Pre-lab 7 · pp. 2–5 & Lab 7 Key · pp. 3–6',
      quoteOrFact:
        'Pre-lab 7 Q5–Q8: Most permeable = Sand; Most porous / most total water at field capacity = Clay; Most plant-available water = Silt. Lab 7 Section 3: Increasing clay increases rupture resistance, stickiness, and plasticity; Plasticity (worm test) varies most across samples. Lab 7 Section 5: Local sandstone bedrock = well-sorted rounded quartz (frac sand); Glacial outwash = poorly sorted mixed minerals (radon hazard).',
      sourceId: 'lab7-key',
      pdfPage: 3,
    },
    realWorldExample:
      'Think of a sponge (clay: holds tons of water, hard to squeeze every drop out), a colander of gravel (sand: water shoots straight through), and a damp paper towel (silt: holds plenty of water that plant roots can easily drink).',
  },
  'aerial-photo-interpretation': {
    headline: 'How the 7 Aerial Photo Properties Decode Landscapes Without Map Labels',
    intuition:
      'A map tells you what things are with text, contour lines, and a legend; an aerial photo just gives you raw reflected light from overhead. By combining Size, Shape, Tone, Pattern, Texture, Shadow, and Location & Context—plus ~60% sequential overlap in a stereoscope for 3-D relief—you can deduce hidden physics like sun time of day (shadows opposite the sun), muddy river sediment (lighter gray tone), or older weathered basalt (lighter tone + farms).',
    courseText: {
      sourceLabel: 'Pre-lab 8 · pp. 1–2 & Lab 8 Key · pp. 1–2, 6–8',
      quoteOrFact:
        'Lab 8 Q2: Maps provide title, author, date, source, symbol legend, clear scale, north arrow, and contour lines—aerial photos lack these explicit labels. Stereo viewing uses ~60% overlap along a flight line. Always check whether North is at the TOP (Putnam Park, Marble Canyon, Black Mesa, Rochester) or LEFT (Mt. Capulin, Mammoth Cave, Snake River).',
      sourceId: 'lab8-key',
      pdfPage: 8,
    },
    realWorldExample:
      'Even on a black-and-white photo with no labels, a baseball diamond’s unmistakable wedge shape, a neighborhood’s neat street pattern, a tall smokestack’s long shadow, and a muddy river’s bright tone (vs. a dark still pond) let geographers read an unfamiliar city in seconds.',
  },
  'geologic-time-hazards': {
    headline: 'How Superposition, Cross-Cutting, and Scale/Relief Read Earth History',
    intuition:
      'Relative geologic dating works just like a stack of laundry with a knife slice through it: whatever is on the bottom went down first (Superposition), and any igneous dike or fault that cuts across layers MUST be younger than everything it cuts (Cross-Cutting Relationships). And whenever you measure relief (High − Low) or RF width (map length × RF), checking units (÷12 for in→ft, ÷100 for cm→m) and which map/photo scale is given keeps every number rock-solid.',
    courseText: {
      sourceLabel: 'Pre-lab 8 · pp. 4–6 & Nov 17/19 Lecture Slides',
      quoteOrFact:
        'Pre-lab 8 Fig. 1: Oldest → Youngest = C (shale) → B (limestone) → A (sandstone) → D (basalt dike) → E (fault). Mt. St. Helens (May 18, 1980): north-flank LANDSLIDE happened first, triggering the northward lateral blast. Nov 19 Slides: Richter scale increases energy ~31× per +1.0 step; submarine earthquakes trigger Seismic Sea Waves (Tsunamis: 2004 M 9.15 SE Asia, 2011 M 9.0 Japan).',
      sourceId: 'lab8-key',
      pdfPage: 4,
    },
    realWorldExample:
      'Stand at the rim of the Grand Canyon or Marble Canyon: the deep bottom rock layers were laid down hundreds of millions of years before the rim sandstone above them, and any crack or lava vein slicing upward through the canyon wall had to happen AFTER those rock layers already existed.',
  },
  'stream-discharge': {
    headline: 'Why Narrowing a Channel Forces Water to Speed Up (Q = w · d · v)',
    intuition:
      'Discharge Q is simply how many cubic meters of water pass a bridge every second—volume per time (m³/s). Because water can’t be compressed, if 6 m³/s enters a wide calm pool and then squeezes into a narrow rocky gorge, the exact same volume still has to get through every second—so velocity v MUST jump up (v = Q / (w · d)).',
    courseText: {
      sourceLabel: 'Lab 9 Key · pp. 1–2 (Q1–Q4), Formula Sheet · p. 1 & Practice Exam · Q10',
      quoteOrFact:
        'Formula: Q = A · V = w · d · v (units: m³/s or cfs). Rearrangements at constant Q: v = Q / (w · d) and d = Q / (w · v). Always compute cross-sectional area A = w × d in the denominator BEFORE dividing Q by A.',
      sourceId: 'lab9-key',
      pdfPage: 7,
    },
    realWorldExample:
      'Put your thumb halfway over the end of a running garden hose! The faucet’s discharge Q doesn’t change, but shrinking the nozzle area A makes the water jet shoot out much faster (v increases dramatically). Rivers obey the exact same physics through narrow rapids.',
  },
  'fluvial-landforms': {
    headline: 'How Stream Power & Sediment Load Sculpt Completely Different Rivers',
    intuition:
      'Think of a river’s energy budget: when it has extra power (ungraded), it saws straight down into rock to carve steep canyons with no floodplain. When power balances load (graded), it sweeps side-to-side—eroding fast outer cutbanks, dropping sand on slow inner point bars, and eventually cutting off meander loops into still oxbow lakes. Give a graded river extra power again (rejuvenation) and it cuts down into its own old floodplain, stranding flat alluvial terraces high above the water.',
    courseText: {
      sourceLabel: 'Pre-lab 9 · pp. 1–2 & Lab 9 Key · pp. 3–4 (Q5–Q10)',
      quoteOrFact:
        'UWEC Campus examples: south bank near footbridge = cutbank (protected with riprap); north bank upstream = point bar; McIntyre Library = raised on pillars on floodplain; Upper Campus = alluvial terrace (former floodplain 10,000–25,000 yrs ago); Half Moon Lake = oxbow lake. Braided streams = excess sediment load (more than stream can carry). Active muddy rivers look lighter gray on air photos than still, dark oxbow lakes.',
      sourceId: 'lab9-key',
      pdfPage: 8,
    },
    realWorldExample:
      'Walk right outside Phillips Hall at UWEC: the huge boulders dumped along the south bank of the Chippewa River (riprap) are literally there to stop the fast outer cutbank from eating into campus, while Half Moon Lake across town is a giant abandoned loop of that same river!',
  },
  'flood-frequency': {
    headline: 'Why a "100-Year Flood" Is a Probability (Not a 100-Year Countdown Timer)',
    intuition:
      'Recurrence Interval (RI) is like rolling dice every single water year (Oct 1 – Sep 30). A 10-year flood means rolling a 1 on a 10-sided die: there is a 1/10 = 10% chance EVERY single year, even if one just happened last spring! Ranking annual peaks from largest (m = 1) to smallest (m = n) spreads n years of real data onto a log-scale curve so engineers can read any flood’s annual odds (%P = 1/RI × 100) and average frequency over a mortgage/design lifespan (T / RI).',
    courseText: {
      sourceLabel: 'Lab 9 Key · pp. 5–6, 8 (Graph 1) & Practice Exam · Q11',
      quoteOrFact:
        'est. RI = (n + 1) / m (m = 1 is LARGEST flood). Exceedance probability: %P = (1 / RI) × 100. Statistical theory rule (Lab 9 Q15 & Practice Q11): the Mean Annual Flood ALWAYS has RI = 2.33 years (~48,380 cfs at Durand). Expected floods in T years = T / RI (e.g., 20 yrs ÷ 1.75 yrs ≈ 11 floods in downtown Durand).',
      sourceId: 'lab9-key',
      pdfPage: 10,
    },
    realWorldExample:
      'If a river town builds homes inside the 20-year floodplain (%P = 5% per year), they don’t get a guaranteed 19 dry years after a flood—over a 30-year home mortgage, that house faces a 5% roll of the dice 30 separate times (averaging ~1.5 floods and an ~78% chance of flooding at least once!).',
  },
  'slope-gradient-knickpoints': {
    headline: 'Why % Slope and ° Slope Are Different Numbers (and What a Knickpoint Is)',
    intuition:
      'Slope is always rise / run (with both in the SAME units!). Multiply that ratio by 100 to get percent slope (how many feet you climb per 100 ft forward—what highway signs use). Take invtan(rise / run) in DEGREES mode to get the actual tilt angle. That’s why a 100% slope (rise = run, like 100 ft up over 100 ft across) is a 45° angle, NOT 90°! Along a river’s smooth concave profile toward sea level (base level), any sudden steep drop like a waterfall or rapids is a (k)nickpoint.',
    courseText: {
      sourceLabel: 'Lab 5 Key · p. 6, Formula Sheet · p. 2 & Nov 24 Lecture Slides 80–91',
      quoteOrFact:
        '% slope = (rise / run) × 100; ° slope = invtan(rise / run) in DEGREES mode (verify invtan(100/100) = 45°, NOT 0.785 radians!). Nov 24 Slide 85: (K)nickpoint = abrupt change in gradient along a stream’s longitudinal profile. Slide 91: Base level = lowest elevation to which a stream can erode its valley.',
      sourceId: 'lab5-key',
      pdfPage: 10,
    },
    realWorldExample:
      'When you see a steep mountain highway sign saying "8% Grade — Trucks Use Low Gear", that means the road drops 8 feet vertically for every 100 feet horizontally (invtan(0.08) = 4.6°). And Niagara Falls is a famous giant (k)nickpoint slowly eroding upstream along the Niagara River’s longitudinal profile!',
  },
};

export function getExplainWhy(topicId: string, itemId?: string): ExplainWhyContent {
  if (itemId && BY_ITEM_ID[itemId]) {
    return BY_ITEM_ID[itemId];
  }
  return BY_TOPIC_ID[topicId] ?? BY_TOPIC_ID['soil-texture-consistence'];
}
