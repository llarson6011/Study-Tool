import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  FileText,
  HelpCircle,
  RotateCcw,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';

export interface KoppenCityDataset {
  id: string;
  name: string;
  coords: string;
  hemisphere: 'NH' | 'SH';
  sourceLabel: string;
  sourceId: string;
  sourcePage: number;
  isSupplemental?: boolean;
  badge: string;
  temps: number[]; // 12 months Jan–Dec (°C)
  precip: number[]; // 12 months Jan–Dec (cm)
  mat: number;
  map: number;
  expectedCode: string;
  climateName: string;
  keyInsight: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'] as const;

export const KOPPEN_CITIES: KoppenCityDataset[] = [
  {
    id: 'irkutsk',
    name: 'Irkutsk, Russia',
    coords: '52°18′N, 104°17′E',
    hemisphere: 'NH',
    sourceLabel: 'Lab 6 Key · Q1 (p. 6)',
    sourceId: 'lab6-key',
    sourcePage: 6,
    badge: 'Passes w (Dry Winter)',
    temps: [-20.2, -17.4, -8.9, 1.3, 8.7, 15.0, 17.8, 15.2, 8.5, 0.6, -10.1, -17.8],
    precip: [1.0, 0.8, 1.0, 1.5, 3.0, 6.6, 9.7, 8.1, 4.6, 2.0, 1.5, 1.5],
    mat: -0.6,
    map: 41.3,
    expectedCode: 'Dwc',
    climateName: 'Subarctic, cool summers (dry winter)',
    keyInsight:
      'Driest winter month is Feb (0.8 cm). Wettest summer month is Jul (9.7 cm). Since 9.7 ÷ 10 = 0.97 cm and 0.8 < 0.97, Irkutsk PASSES the dry-winter criterion (w)!',
  },
  {
    id: 'portland',
    name: 'Portland, OR',
    coords: '45°32′N, 122°40′W',
    hemisphere: 'NH',
    sourceLabel: 'Lab 6 Key · Q7 (p. 7)',
    sourceId: 'lab6-key',
    sourcePage: 7,
    badge: 'Passes s (Dry Summer)',
    temps: [4.2, 6.4, 8.5, 10.5, 13.9, 17.5, 20.1, 20.3, 17.3, 12.5, 7.8, 4.5],
    precip: [13.2, 10.4, 9.1, 6.1, 5.3, 3.8, 1.5, 2.3, 4.1, 7.6, 13.5, 15.0],
    mat: 12.0,
    map: 91.9,
    expectedCode: 'Csb',
    climateName: 'Mediterranean, dry summer',
    keyInsight:
      'Winter is wet, so w FAILS (7.6 is not < 0.61). Next we test s: driest summer is Jul (1.5 cm) vs. wettest winter Dec (15.0 cm). Since 15.0 ÷ 3 = 5.0 cm and 1.5 < 5.0, Portland PASSES dry summer (s)!',
  },
  {
    id: 'shanghai',
    name: 'Shanghai, China',
    coords: '31°14′N, 121°28′E',
    hemisphere: 'NH',
    sourceLabel: 'Lab 6 Key · Q6 (p. 7)',
    sourceId: 'lab6-key',
    sourcePage: 7,
    badge: 'Fails w & s → f',
    temps: [3.3, 4.3, 8.2, 13.7, 18.8, 23.1, 27.4, 27.3, 23.2, 17.7, 11.7, 6.1],
    precip: [4.6, 6.1, 8.4, 9.4, 10.4, 17.3, 14.5, 13.7, 13.7, 6.9, 5.3, 3.8],
    mat: 15.4,
    map: 114.1,
    expectedCode: 'Cfa',
    climateName: 'Humid subtropical, no dry season',
    keyInsight:
      'Even though summer looks wetter than winter, Dec (3.8 cm) is NOT less than Jun ÷ 10 (17.3 ÷ 10 = 1.73 cm). Both w and s FAIL → f (no dry season)!',
  },
  {
    id: 'eau-claire',
    name: 'Eau Claire, WI',
    coords: '45°N, 92°W',
    hemisphere: 'NH',
    sourceLabel: 'Pre-lab 6 Key · Q2 (p. 2)',
    sourceId: 'lab6-key',
    sourcePage: 2,
    badge: 'Fails w → f (Dfb)',
    temps: [-11.2, -7.4, -0.7, 7.2, 14.4, 19.3, 21.9, 20.6, 15.2, 8.5, -0.1, -8.0],
    precip: [2.6, 2.0, 4.7, 7.4, 9.4, 10.8, 10.0, 11.9, 9.5, 5.7, 4.9, 2.6],
    mat: 6.7,
    map: 81.5,
    expectedCode: 'Dfb',
    climateName: 'Humid continental, mild summers',
    keyInsight:
      'Feb (2.0 cm) is NOT < Aug ÷ 10 (11.9 ÷ 10 = 1.19 cm) → fails w → f! And on the D branch, the professor’s flowchart does NOT test s. Watch Jul = 21.9°C (< 22°C → b).',
  },
  {
    id: 'auckland',
    name: 'Auckland, NZ',
    coords: '36°51′S, 174°45′E',
    hemisphere: 'SH',
    sourceLabel: 'Lab 6 Key · Q11 (p. 8)',
    sourceId: 'lab6-key',
    sourcePage: 8,
    badge: 'Southern Hemisphere (Cfb)',
    temps: [19.2, 19.5, 18.4, 16.3, 13.7, 11.7, 10.8, 11.3, 12.6, 14.1, 15.8, 17.8],
    precip: [7.1, 8.6, 7.6, 9.7, 11.4, 12.4, 13.2, 11.2, 9.4, 9.4, 8.1, 7.9],
    mat: 15.1,
    map: 116.0,
    expectedCode: 'Cfb',
    climateName: 'Marine west coast',
    keyInsight:
      '36°51′S is Southern Hemisphere! Summer (high-sun) flips to Oct–Mar and Winter (low-sun) flips to Apr–Sep. Driest summer Jan (7.1 cm) is NOT < Jul ÷ 3 (4.4 cm) → f!',
  },
  {
    id: 'brownsville',
    name: 'Brownsville, TX',
    coords: '25°54′N, 97°30′W',
    hemisphere: 'NH',
    sourceLabel: 'Practice Table 1 · City 4',
    sourceId: 'practice-table1',
    sourcePage: 1,
    badge: 'Practice Sheet (Cfa)',
    temps: [16.2, 17.9, 20.7, 23.8, 26.9, 28.9, 29.4, 29.7, 27.7, 24.6, 20.8, 16.8],
    precip: [3.2, 2.7, 3.1, 3.9, 6.7, 6.5, 5.2, 6.2, 15.0, 9.5, 4.6, 2.9],
    mat: 23.6,
    map: 69.5,
    expectedCode: 'Cfa',
    climateName: 'Humid subtropical, no dry season',
    keyInsight:
      'Official Practice Sheet trap! Jan is 16.2°C (< 18°C → NOT A, so it’s C). Feb (2.7 cm) vs. Sep ÷ 10 (1.50 cm) fails w; Apr (3.9 cm) vs. Oct ÷ 3 (3.17 cm) fails s → Cfa.',
  },
  {
    id: 'intl-falls',
    name: 'Int’l Falls, MN',
    coords: '48°36′N, 93°25′W',
    hemisphere: 'NH',
    sourceLabel: 'Practice Table 1 · City 1',
    sourceId: 'practice-table1',
    sourcePage: 1,
    badge: 'Practice Sheet (Dfb)',
    temps: [-15.3, -12.1, -4.7, 4.1, 11.0, 16.0, 18.4, 17.4, 12.0, 5.0, -3.6, -12.4],
    precip: [1.6, 1.5, 2.4, 3.9, 7.3, 10.0, 9.4, 7.1, 7.6, 5.3, 3.5, 2.1],
    mat: 3.0,
    map: 61.7,
    expectedCode: 'Dfb',
    climateName: 'Humid continental, mild summers',
    keyInsight:
      'Official Practice Sheet! Driest winter Feb (1.5 cm) vs. wettest summer Jun (10.0 cm): 10.0 ÷ 10 = 1.0 cm. Since 1.5 is NOT < 1.0, w fails → Dfb.',
  },
  {
    id: 'illustrative-cwa',
    name: 'Monsoon Practice City',
    coords: '35°N (Supplemental)',
    hemisphere: 'NH',
    sourceLabel: 'Supplemental Practice Example',
    sourceId: 'lab6-key',
    sourcePage: 4,
    isSupplemental: true,
    badge: 'Supplemental · Clean w (Cwa)',
    temps: [4.0, 6.0, 10.5, 15.5, 20.5, 24.5, 27.0, 26.0, 21.5, 15.5, 9.5, 5.0],
    precip: [1.0, 2.0, 3.0, 5.0, 9.0, 16.0, 20.0, 17.0, 12.0, 6.0, 3.0, 2.0],
    mat: 15.4,
    map: 96.0,
    expectedCode: 'Cwa',
    climateName: 'Humid subtropical, dry winter',
    keyInsight:
      'Clean whole numbers to lock in the intuition: Jan = 1 cm, Jul = 20 cm. 20 ÷ 10 = 2 cm. Since 1 < 2, winter is less than a tenth of peak summer rain → w (Cwa)!',
  },
];

function getSeasonIndices(hemisphere: 'NH' | 'SH') {
  // Exact Pre-lab 6 p. 1 definition:
  // NH: Summer (high-sun) = Apr–Sep (indices 3..8); Winter (low-sun) = Oct–Mar (indices 9..11, 0..2)
  // SH: Summer (high-sun) = Oct–Mar (indices 9..11, 0..2); Winter (low-sun) = Apr–Sep (indices 3..8)
  const aprSep = [3, 4, 5, 6, 7, 8];
  const octMar = [0, 1, 2, 9, 10, 11];
  return hemisphere === 'NH'
    ? { summerIdx: aprSep, winterIdx: octMar }
    : { summerIdx: octMar, winterIdx: aprSep };
}

function analyzeCity(city: KoppenCityDataset) {
  const { summerIdx, winterIdx } = getSeasonIndices(city.hemisphere);

  let driestWinterIdx = winterIdx[0];
  let wettestWinterIdx = winterIdx[0];
  for (const i of winterIdx) {
    if (city.precip[i] < city.precip[driestWinterIdx]) driestWinterIdx = i;
    if (city.precip[i] > city.precip[wettestWinterIdx]) wettestWinterIdx = i;
  }

  let driestSummerIdx = summerIdx[0];
  let wettestSummerIdx = summerIdx[0];
  for (const i of summerIdx) {
    if (city.precip[i] < city.precip[driestSummerIdx]) driestSummerIdx = i;
    if (city.precip[i] > city.precip[wettestSummerIdx]) wettestSummerIdx = i;
  }

  const summerTotalP = summerIdx.reduce((s, i) => s + city.precip[i], 0);
  const winterTotalP = winterIdx.reduce((s, i) => s + city.precip[i], 0);
  const summerShare = (summerTotalP / city.map) * 100;
  const winterShare = (winterTotalP / city.map) * 100;
  const graph1Choice =
    summerShare >= 70 ? 'Graph 1B (≥70% high-sun)' : winterShare >= 70 ? 'Graph 1C (≥70% low-sun)' : 'Graph 1A (even)';

  const coldestT = Math.min(...city.temps);
  const hottestT = Math.max(...city.temps);
  const monthsAtLeast10 = city.temps.filter((t) => t >= 10).length;

  const isE = hottestT < 10;
  const isA = !isE && coldestT >= 18;
  const isC = !isE && !isA && coldestT >= -3;
  const isD = !isE && !isA && coldestT < -3;

  const driestWinterP = city.precip[driestWinterIdx];
  const wettestSummerP = city.precip[wettestSummerIdx];
  const wThreshold = wettestSummerP / 10;
  const passesW = driestWinterP < wThreshold;

  const driestSummerP = city.precip[driestSummerIdx];
  const wettestWinterP = city.precip[wettestWinterIdx];
  const sThreshold = wettestWinterP / 3;
  const passesS = isC && !passesW && driestSummerP < sThreshold;

  const firstLetter = isE ? 'E' : isA ? 'A' : isC ? 'C' : 'D';
  const secondLetter = passesW ? 'w' : passesS ? 's' : 'f';
  const thirdLetter =
    isD && coldestT < -38
      ? 'd'
      : hottestT >= 22
        ? 'a'
        : monthsAtLeast10 >= 4
          ? 'b'
          : 'c';

  return {
    summerIdx,
    winterIdx,
    driestWinterIdx,
    wettestWinterIdx,
    driestSummerIdx,
    wettestSummerIdx,
    driestWinterP,
    wettestSummerP,
    wThreshold,
    passesW,
    driestSummerP,
    wettestWinterP,
    sThreshold,
    passesS,
    summerTotalP,
    winterTotalP,
    summerShare,
    winterShare,
    graph1Choice,
    coldestT,
    hottestT,
    monthsAtLeast10,
    isE,
    isA,
    isC,
    isD,
    firstLetter,
    secondLetter,
    thirdLetter,
    computedCode: `${firstLetter}${secondLetter}${thirdLetter}`,
  };
}

type StageMode = 'dry-season' | 'symbols' | 'flowchart' | 'practice';

interface KoppenGuidedWalkthroughProps {
  onOpenCitation?: (sourceId: string, pdfPage: number, label: string) => void;
  compact?: boolean;
  essayMode?: boolean;
  initialCityId?: string;
}

export const KoppenGuidedWalkthrough: React.FC<KoppenGuidedWalkthroughProps> = ({
  onOpenCitation,
  compact = false,
  essayMode = false,
  initialCityId = 'irkutsk',
}) => {
  const [cityId, setCityId] = useState(initialCityId);
  const [stage, setStage] = useState<StageMode>('dry-season');
  const [dryTestMode, setDryTestMode] = useState<'w' | 's'>('w');
  const [showWhyMath, setShowWhyMath] = useState(false);
  const [showFullTable, setShowFullTable] = useState(false);
  const [showFlowchartSteps, setShowFlowchartSteps] = useState(false);

  const city = useMemo(
    () => KOPPEN_CITIES.find((c) => c.id === cityId) ?? KOPPEN_CITIES[0],
    [cityId],
  );
  const analysis = useMemo(() => analyzeCity(city), [city]);

  // Interactive "Try changing the numbers yourself" sandbox state
  const [sliderDry, setSliderDry] = useState<number>(analysis.driestWinterP);
  const [sliderWet, setSliderWet] = useState<number>(analysis.wettestSummerP);

  // Inline micro-practice state
  const [practiceCalcInput, setPracticeCalcInput] = useState('');
  const [practiceHintShown, setPracticeHintShown] = useState(false);
  const [practiceCalcStatus, setPracticeCalcStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [practiceLetterChoice, setPracticeLetterChoice] = useState<'w' | 's' | 'f' | null>(null);

  // Sync dryTestMode & sliders whenever city changes
  useEffect(() => {
    const preferredMode: 'w' | 's' = analysis.passesS ? 's' : 'w';
    setDryTestMode(preferredMode);
    if (preferredMode === 'w') {
      setSliderDry(analysis.driestWinterP);
      setSliderWet(analysis.wettestSummerP);
    } else {
      setSliderDry(analysis.driestSummerP);
      setSliderWet(analysis.wettestWinterP);
    }
    setPracticeCalcInput('');
    setPracticeHintShown(false);
    setPracticeCalcStatus('idle');
    setPracticeLetterChoice(null);
  }, [city.id]);

  // Sync sliders when switching between w (÷10) and s (÷3)
  const handleSwitchDryTest = (next: 'w' | 's') => {
    setDryTestMode(next);
    if (next === 'w') {
      setSliderDry(analysis.driestWinterP);
      setSliderWet(analysis.wettestSummerP);
    } else {
      setSliderDry(analysis.driestSummerP);
      setSliderWet(analysis.wettestWinterP);
    }
  };

  // Which 2 months are highlighted on the persistent monthly precipitation chart?
  const highlightA =
    stage === 'dry-season' || stage === 'practice'
      ? dryTestMode === 'w'
        ? analysis.driestWinterIdx
        : analysis.driestSummerIdx
      : -1;
  const highlightB =
    stage === 'dry-season' || stage === 'practice'
      ? dryTestMode === 'w'
        ? analysis.wettestSummerIdx
        : analysis.wettestWinterIdx
      : -1;

  // Chart geometry (always leave headroom above tallest bar for value label!)
  const rawMaxP = Math.max(...city.precip);
  const maxP = Math.max(20, Math.ceil((rawMaxP * 1.15) / 5) * 5);
  const chartW = 540;
  const chartH = 200;
  const padL = 36;
  const padR = 14;
  const padT = 34;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const colW = plotW / 12;

  const yTicks = [0, Math.round(maxP * 0.25), Math.round(maxP * 0.5), Math.round(maxP * 0.75), maxP];

  // Sandbox comparison calculations
  const divisor = dryTestMode === 'w' ? 10 : 3;
  const sandboxThreshold = sliderWet / divisor;
  const sandboxPasses = sliderDry < sandboxThreshold;
  const barScaleMax = Math.max(10, Math.ceil(Math.max(sliderDry, sandboxThreshold) + 2));

  // Inline micro-practice checker
  const targetThreshold = dryTestMode === 'w' ? analysis.wThreshold : analysis.sThreshold;
  const handleCheckPracticeCalc = () => {
    const cleaned = parseFloat(practiceCalcInput.replace(/[^\d.-]/g, ''));
    if (Number.isNaN(cleaned)) {
      setPracticeCalcStatus('wrong');
      return;
    }
    if (Math.abs(cleaned - targetThreshold) <= 0.08) {
      setPracticeCalcStatus('correct');
    } else {
      setPracticeCalcStatus('wrong');
    }
  };

  const resetSandbox = () => {
    if (dryTestMode === 'w') {
      setSliderDry(analysis.driestWinterP);
      setSliderWet(analysis.wettestSummerP);
    } else {
      setSliderDry(analysis.driestSummerP);
      setSliderWet(analysis.wettestWinterP);
    }
  };

  const cycleNextCity = () => {
    const curIdx = KOPPEN_CITIES.findIndex((c) => c.id === city.id);
    setCityId(KOPPEN_CITIES[(curIdx + 1) % KOPPEN_CITIES.length].id);
  };

  // =========================================================
  // EDITORIAL ESSAY MODE (Calm interactive publication layout for Learn It)
  // =========================================================
  if (essayMode) {
    const currentDryVal = dryTestMode === 'w' ? analysis.driestWinterP : analysis.driestSummerP;
    const currentWetVal = dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP;
    const currentDryMonth = MONTHS[dryTestMode === 'w' ? analysis.driestWinterIdx : analysis.driestSummerIdx];
    const currentWetMonth = MONTHS[dryTestMode === 'w' ? analysis.wettestSummerIdx : analysis.wettestWinterIdx];
    const currentPasses =
      dryTestMode === 'w' ? analysis.passesW : analysis.isC && analysis.driestSummerP < analysis.sThreshold;

    return (
      <div className="pub-koppen">
        {/* Quiet Interactive Figure Header + Clean City Picker */}
        <div className="pub-figure-toolbar">
          <div>
            <div className="pub-figure-eyebrow">
              {city.isSupplemental ? 'Supplemental Practice Example' : city.sourceLabel}
              {' · '}
              {city.hemisphere === 'NH' ? 'Northern Hemisphere' : 'Southern Hemisphere (seasons flip!)'}
            </div>
            <div className="pub-figure-title-row">
              <h3 className="pub-figure-title">
                {city.name}{' '}
                <span className="mono pub-figure-code">{city.expectedCode}</span>
              </h3>
              <span className="subtle mono" style={{ fontSize: 12.5 }}>
                MAT {city.mat}°C · MAP {city.map} cm
              </span>
            </div>
          </div>

          <div className="pub-figure-controls">
            <select
              aria-label="Choose a climate city"
              className="pub-city-select"
              value={city.id}
              onChange={(e) => setCityId(e.target.value)}
            >
              {KOPPEN_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.expectedCode}) — {c.badge}
                </option>
              ))}
            </select>

            {onOpenCitation && (
              <button
                type="button"
                className="pub-text-link"
                onClick={() => onOpenCitation('lab6-key', 4, 'Professor Flowchart · Pre-lab 6 p. 4')}
              >
                <FileText size={13} />
                Flowchart PDF (p. 4)
              </button>
            )}
          </div>
        </div>

        {/* Quiet 4-City Quick Jump Strip (Pass w · Pass s · Fail f · SH Flip) */}
        <div className="pub-quick-cities" role="group" aria-label="Featured Köppen examples">
          {[
            { id: 'irkutsk', label: 'Irkutsk · passes w' },
            { id: 'portland', label: 'Portland · passes s' },
            { id: 'shanghai', label: 'Shanghai · fails both (f)' },
            { id: 'auckland', label: 'Auckland · Southern Hem.' },
            { id: 'illustrative-cwa', label: '1 cm vs 20 cm · clean w' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pub-underline-tab ${city.id === item.id ? 'active' : ''}`}
              onClick={() => setCityId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* LARGE PROMINENT MONTHLY PRECIPITATION VISUAL */}
        <div className="pub-chart-stage">
          <div className="pub-chart-meta">
            <span>
              <strong>Monthly precipitation</strong>{' '}
              <span className="subtle">(in centimeters — each bar is one month’s P)</span>
            </span>
            <span className="pub-legend-inline">
              <span>
                <span className="koppen-swatch winter" /> Winter ({city.hemisphere === 'NH' ? 'Oct–Mar' : 'Apr–Sep'})
              </span>
              <span>
                <span className="koppen-swatch summer" /> Summer ({city.hemisphere === 'NH' ? 'Apr–Sep' : 'Oct–Mar'})
              </span>
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            width="100%"
            role="img"
            aria-label={`Monthly precipitation chart for ${city.name}`}
          >
            {city.hemisphere === 'NH' ? (
              <>
                <rect x={padL} y={padT} width={colW * 3} height={plotH} fill="var(--chart-cool)" opacity="0.08" rx="4" />
                <rect x={padL + colW * 3} y={padT} width={colW * 6} height={plotH} fill="var(--chart-warm)" opacity="0.10" rx="4" />
                <rect x={padL + colW * 9} y={padT} width={colW * 3} height={plotH} fill="var(--chart-cool)" opacity="0.08" rx="4" />
                <text x={padL + colW * 1.5} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-cool)">
                  Winter
                </text>
                <text x={padL + colW * 6} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-warm)">
                  Summer
                </text>
                <text x={padL + colW * 10.5} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-cool)">
                  Winter
                </text>
              </>
            ) : (
              <>
                <rect x={padL} y={padT} width={colW * 3} height={plotH} fill="var(--chart-warm)" opacity="0.10" rx="4" />
                <rect x={padL + colW * 3} y={padT} width={colW * 6} height={plotH} fill="var(--chart-cool)" opacity="0.08" rx="4" />
                <rect x={padL + colW * 9} y={padT} width={colW * 3} height={plotH} fill="var(--chart-warm)" opacity="0.10" rx="4" />
                <text x={padL + colW * 1.5} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-warm)">
                  Summer
                </text>
                <text x={padL + colW * 6} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-cool)">
                  Winter (Southern Hem.)
                </text>
                <text x={padL + colW * 10.5} y={18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--chart-warm)">
                  Summer
                </text>
              </>
            )}

            {yTicks.map((tick) => {
              const y = padT + plotH - (tick / maxP) * plotH;
              return (
                <g key={tick}>
                  <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--chart-grid)" strokeWidth="0.8" />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
                    {tick}
                  </text>
                </g>
              );
            })}

            {city.precip.map((val, i) => {
              const isSummer = analysis.summerIdx.includes(i);
              const isFocusA = i === highlightA;
              const isFocusB = i === highlightB;
              const barH = Math.max(2.5, (val / maxP) * plotH);
              const barW = colW * 0.56;
              const x = padL + i * colW + (colW - barW) / 2;
              const y = padT + plotH - barH;

              const fill = isFocusA
                ? dryTestMode === 'w'
                  ? 'var(--chart-cool)'
                  : 'var(--chart-warm)'
                : isFocusB
                  ? dryTestMode === 'w'
                    ? 'var(--chart-warm)'
                    : 'var(--chart-cool)'
                  : isSummer
                    ? 'var(--chart-warm)'
                    : 'var(--chart-cool)';

              const opacity = isFocusA || isFocusB ? 1 : 0.22;

              return (
                <g key={i}>
                  <rect x={x} y={y} width={barW} height={barH} rx="3.5" fill={fill} opacity={opacity} />
                  {(isFocusA || isFocusB) && (
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="750"
                      fill={fill}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val.toFixed(1)}
                    </text>
                  )}
                  <text
                    x={x + barW / 2}
                    y={chartH - 10}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight={isFocusA || isFocusB ? '700' : '450'}
                    fill={isFocusA || isFocusB ? 'var(--chart-ink)' : 'var(--chart-muted)'}
                  >
                    {MONTH_LETTERS[i]}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Clean Two-Month Readout Right Under the Chart (Screenshot 1) */}
          <div className="pub-two-stat-row">
            <div>
              <div className="pub-stat-label">
                {dryTestMode === 'w' ? 'Driest winter month' : 'Driest summer month'}
              </div>
              <div className="pub-stat-value mono" style={{ color: dryTestMode === 'w' ? 'var(--chart-cool)' : 'var(--chart-warm)' }}>
                {currentDryVal.toFixed(1)} cm
              </div>
              <div className="subtle" style={{ fontSize: 13 }}>{currentDryMonth}</div>
            </div>

            <div>
              <div className="pub-stat-label">
                {dryTestMode === 'w' ? 'Wettest summer month' : 'Wettest winter month'}
              </div>
              <div className="pub-stat-value mono" style={{ color: dryTestMode === 'w' ? 'var(--chart-warm)' : 'var(--chart-cool)' }}>
                {currentWetVal.toFixed(1)} cm
              </div>
              <div className="subtle" style={{ fontSize: 13 }}>{currentWetMonth}</div>
            </div>
          </div>
        </div>

        {/* Calm Prose + Step Substitution (660px measure) */}
        <div className="pub-prose">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div className="pub-underline-group" role="group" aria-label="Choose dry season test">
              <button
                type="button"
                className={`pub-underline-tab ${dryTestMode === 'w' ? 'active' : ''}`}
                onClick={() => handleSwitchDryTest('w')}
              >
                Test 1: Dry winter (w · ÷ 10)
              </button>
              <button
                type="button"
                className={`pub-underline-tab ${dryTestMode === 's' ? 'active' : ''}`}
                onClick={() => handleSwitchDryTest('s')}
              >
                Test 2: Dry summer (s · ÷ 3{analysis.isD ? ' · C only' : ''})
              </button>
            </div>
          </div>

          <p className="pub-p">
            You aren’t adding together the {dryTestMode === 'w' ? 'winter' : 'summer'} months, and you aren’t calculating an average. You’re picking <strong>just two individual months</strong> ({currentDryMonth} and {currentWetMonth}) and comparing them.
          </p>

          {dryTestMode === 's' && analysis.isD && (
            <div className="pub-aside warn">
              <strong>Professor’s flowchart rule:</strong> {city.name} is a <strong>D climate</strong> (coldest month{' '}
              <span className="mono">{analysis.coldestT}°C &lt; -3°C</span>). On Pre-lab 6 p. 4, <strong>D climates skip <span className="mono">s</span></strong> and go straight to <span className="mono">f</span> if <span className="mono">w</span> fails. Switch to <strong>Portland</strong> to see a C-climate <span className="mono">s</span> test.
            </div>
          )}

          {/* Clean Typographic Math Steps */}
          <div className="pub-math-steps">
            <div className="pub-math-step">
              <div className="pub-math-caption">
                Step 1: Divide the {dryTestMode === 'w' ? 'wettest summer month' : 'wettest winter month'} by {divisor}.
              </div>
              <div className="pub-math-display mono">
                {currentWetVal.toFixed(1)} ÷ {divisor} = <strong>{targetThreshold.toFixed(2)} cm</strong>
              </div>
            </div>

            <div className="pub-math-step">
              <div className="pub-math-caption">
                Step 2: Ask whether the {dryTestMode === 'w' ? 'driest winter month' : 'driest summer month'} is strictly smaller (<span className="mono">&lt;</span>).
              </div>
              <div className="pub-math-display mono">
                {currentDryVal.toFixed(1)}{' '}
                <strong style={{ color: currentPasses ? 'var(--ok)' : 'var(--warn)' }}>
                  {currentPasses ? '<' : '≥'}
                </strong>{' '}
                {targetThreshold.toFixed(2)}
              </div>
            </div>

            <div className={`pub-verdict ${currentPasses ? 'ok' : 'neutral'}`}>
              {currentPasses ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              <span>
                {dryTestMode === 'w' ? (
                  analysis.passesW ? (
                    <>Meets the dry-winter criterion (<strong className="mono">w</strong>) — 2nd letter is <strong className="mono">w</strong>.</>
                  ) : (
                    <>
                      Does not meet <strong className="mono">w</strong> ({analysis.driestWinterP.toFixed(1)} is not less than {analysis.wThreshold.toFixed(2)}).{' '}
                      {analysis.isC ? 'Next, test dry summer (s).' : 'Since this is a D climate, the 2nd letter becomes f.'}
                    </>
                  )
                ) : analysis.isD ? (
                  <>Skipped on D climates — 2nd letter stays <strong className="mono">{analysis.secondLetter}</strong>.</>
                ) : currentPasses ? (
                  <>Meets the dry-summer criterion (<strong className="mono">s</strong>) — 2nd letter is <strong className="mono">s</strong>.</>
                ) : (
                  <>Neither <strong className="mono">w</strong> nor <strong className="mono">s</strong> passes — no dry season, so 2nd letter is <strong className="mono">f</strong>.</>
                )}
              </span>
            </div>
          </div>

          {/* Progressive Disclosure: Why ÷10 / ÷3 & Inequality Meaning */}
          <button
            type="button"
            className="pub-disclosure-btn"
            onClick={() => setShowWhyMath((v) => !v)}
            aria-expanded={showWhyMath}
          >
            {showWhyMath ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            Why divide by 10 for w and 3 for s? And how to read the &lt; symbol
          </button>

          {showWhyMath && (
            <div className="pub-disclosure-body">
              <p>
                <strong>Why ÷ 10 for dry winter (<span className="mono">w</span>)?</strong> Winter air is cool, so water evaporates slowly. For winter to truly feel dry to vegetation, its driest month must receive <strong>less than one-tenth (10%)</strong> of peak summer rain.
              </p>
              <p>
                <strong>Why ÷ 3 for dry summer (<span className="mono">s</span>)?</strong> Summer is hot and sunny with heavy evaporation. Plants experience drought even when the driest summer month gets up to <strong>one-third (33%)</strong> of peak winter rain.
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>Reading <span className="mono">&lt;</span>:</strong> The test asks <em>“is the driest month strictly smaller than the cutoff?”</em> Equal to or larger fails (follow the <strong>NO</strong> arrow on your flowchart).
              </p>
            </div>
          )}
        </div>

        {/* DIRECT MANIPULATION PLAYGROUND (Screenshot 2) */}
        <div className="pub-playground">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
            <div>
              <h4 className="pub-subhead" style={{ margin: 0 }}>Try changing the numbers yourself</h4>
              <p className="subtle" style={{ margin: '4px 0 0', fontSize: 13.5 }}>
                Slide either month and watch when the blue bar drops below the ochre cutoff bar.
              </p>
            </div>
            <button type="button" className="pub-text-link" onClick={resetSandbox}>
              <RotateCcw size={13} />
              Reset to {city.name.split(',')[0]}
            </button>
          </div>

          <div className="pub-sliders-grid">
            <label>
              <div className="pub-slider-head">
                <span>{dryTestMode === 'w' ? 'Driest winter month' : 'Driest summer month'}</span>
                <strong className="mono" style={{ color: 'var(--chart-cool)' }}>{sliderDry.toFixed(1)} cm</strong>
              </div>
              <input
                type="range"
                className="visual-slider"
                min={0}
                max={12}
                step={0.1}
                value={sliderDry}
                onChange={(e) => setSliderDry(parseFloat(e.target.value))}
              />
            </label>

            <label>
              <div className="pub-slider-head">
                <span>{dryTestMode === 'w' ? 'Wettest summer month' : 'Wettest winter month'}</span>
                <strong className="mono" style={{ color: 'var(--chart-warm)' }}>{sliderWet.toFixed(1)} cm</strong>
              </div>
              <input
                type="range"
                className="visual-slider"
                min={1}
                max={30}
                step={0.5}
                value={sliderWet}
                onChange={(e) => setSliderWet(parseFloat(e.target.value))}
              />
            </label>
          </div>

          <div className="koppen-bar-compare" style={{ marginTop: 18 }}>
            <div className="koppen-bar-row">
              <div className="koppen-bar-label">
                <span>{dryTestMode === 'w' ? 'Driest winter' : 'Driest summer'}</span>
                <span className="mono">{sliderDry.toFixed(1)} cm</span>
              </div>
              <div className="koppen-bar-track">
                <div className="koppen-bar-fill cool" style={{ width: `${Math.min(100, (sliderDry / barScaleMax) * 100)}%` }} />
              </div>
            </div>

            <div className="koppen-bar-row">
              <div className="koppen-bar-label">
                <span>{dryTestMode === 'w' ? 'Wettest summer ÷ 10' : 'Wettest winter ÷ 3'}</span>
                <span className="mono">{sandboxThreshold.toFixed(2)} cm</span>
              </div>
              <div className="koppen-bar-track">
                <div className="koppen-bar-fill warm" style={{ width: `${Math.min(100, (sandboxThreshold / barScaleMax) * 100)}%` }} />
              </div>
            </div>

            <div className="koppen-bar-axis mono">
              <span>0</span>
              <span>{(barScaleMax * 0.25).toFixed(0)}</span>
              <span>{(barScaleMax * 0.5).toFixed(0)}</span>
              <span>{(barScaleMax * 0.75).toFixed(0)}</span>
              <span>{barScaleMax} cm</span>
            </div>
          </div>

          <div className="pub-playground-result">
            <span className="mono" style={{ fontSize: 15 }}>
              {sliderDry.toFixed(1)} {sandboxPasses ? '<' : '≥'} {sliderWet.toFixed(1)} ÷ {divisor} ={' '}
              <strong>{sandboxThreshold.toFixed(2)}</strong>
            </span>
            <span style={{ color: sandboxPasses ? 'var(--ok)' : 'var(--text-secondary)', fontWeight: 600, fontSize: 13.5 }}>
              {sandboxPasses
                ? `Yes — meets dry-${dryTestMode === 'w' ? 'winter (w)' : 'summer (s)'}.`
                : `No — does not meet ${dryTestMode} (becomes ${dryTestMode === 'w' && analysis.isC ? 'test s → or f' : 'f'}).`}
            </span>
          </div>
        </div>

        {/* Quiet Disclosures: Full 12-Month Table & Exact Professor Flowchart Path */}
        <div className="pub-prose" style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button
            type="button"
            className="pub-disclosure-btn"
            onClick={() => setShowFlowchartSteps((v) => !v)}
            aria-expanded={showFlowchartSteps}
          >
            {showFlowchartSteps ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            Walk all 3 letters of {city.name.split(',')[0]} ({city.expectedCode}) on your professor’s flowchart
          </button>

          {showFlowchartSteps && (
            <div className="pub-disclosure-body">
              <div className="pub-timeline">
                {[
                  { q: '1. Every T < 10°C? (E)', ans: `No (hottest ${analysis.hottestT.toFixed(1)}°C)` },
                  { q: '2. Dry B climate? (Graph 1)', ans: `No — Humid (${analysis.graph1Choice}, MAP ${city.map} cm)` },
                  { q: '3. Every T ≥ 18°C? (A)', ans: `No (coldest ${analysis.coldestT.toFixed(1)}°C)` },
                  { q: '4. Every T ≥ -3°C? (C vs D)', ans: analysis.isC ? 'Yes → 1st letter C' : 'No (< -3°C) → 1st letter D', hit: true },
                  {
                    q: '5. Dry winter? (w: ÷ 10)',
                    ans: analysis.passesW
                      ? `Yes (${analysis.driestWinterP.toFixed(1)} < ${analysis.wThreshold.toFixed(2)}) → 2nd letter w`
                      : analysis.isC
                        ? `No → test dry summer (s)`
                        : `No → 2nd letter f (D skips s)`,
                    hit: analysis.passesW || analysis.isD,
                  },
                  ...(analysis.isC && !analysis.passesW
                    ? [
                        {
                          q: '6. Dry summer? (s: ÷ 3)',
                          ans: analysis.passesS
                            ? `Yes (${analysis.driestSummerP.toFixed(1)} < ${analysis.sThreshold.toFixed(2)}) → 2nd letter s`
                            : `No (${analysis.driestSummerP.toFixed(1)} ≥ ${analysis.sThreshold.toFixed(2)}) → 2nd letter f`,
                          hit: true,
                        },
                      ]
                    : []),
                  {
                    q: 'Final: 3rd temperature letter',
                    ans: `Hottest ${analysis.hottestT.toFixed(1)}°C · ${analysis.monthsAtLeast10} mos ≥ 10°C → ${analysis.thirdLetter} ⇒ ${city.expectedCode}`,
                    hit: true,
                  },
                ].map((step, i) => (
                  <div key={i} className={`pub-timeline-row ${step.hit ? 'hit' : ''}`}>
                    <span className="pub-timeline-q">{step.q}</span>
                    <span className="pub-timeline-a mono">{step.ans}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            className="pub-disclosure-btn"
            onClick={() => setShowFullTable((v) => !v)}
            aria-expanded={showFullTable}
          >
            {showFullTable ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            View complete 12-month T &amp; P data table for {city.name}
          </button>

          {showFullTable && (
            <div className="pub-disclosure-body" style={{ padding: '12px 0 4px' }}>
              <div className="review-table-wrap">
                <table className="koppen-data-table mono">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {MONTHS.map((m, idx) => (
                        <th key={m} style={{ color: analysis.summerIdx.includes(idx) ? 'var(--chart-warm)' : 'var(--chart-cool)' }}>
                          {m}
                        </th>
                      ))}
                      <th>Year</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 600 }}>T (°C)</td>
                      {city.temps.map((t, i) => (
                        <td key={i}>{t.toFixed(1)}</td>
                      ))}
                      <td style={{ fontWeight: 700 }}>{city.mat.toFixed(1)}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>P (cm)</td>
                      {city.precip.map((p, i) => (
                        <td key={i}>{p.toFixed(1)}</td>
                      ))}
                      <td style={{ fontWeight: 700 }}>{city.map.toFixed(1)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* INLINE MICRO-PRACTICE RIGHT UNDER THE VISUAL (Screenshot 3!) */}
        <div className="pub-micro-check">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <span className="pub-figure-eyebrow" style={{ margin: 0 }}>Your turn · {city.name}</span>
            <button type="button" className="pub-text-link" onClick={cycleNextCity}>
              Try another city →
            </button>
          </div>

          <p style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 550 }}>
            {dryTestMode === 'w'
              ? `Divide the wettest summer month (${MONTHS[analysis.wettestSummerIdx]}, ${analysis.wettestSummerP.toFixed(1)} cm) by 10.`
              : `Divide the wettest winter month (${MONTHS[analysis.wettestWinterIdx]}, ${analysis.wettestWinterP.toFixed(1)} cm) by 3.`}
          </p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input-field mono"
              style={{ maxWidth: 210 }}
              value={practiceCalcInput}
              onChange={(e) => {
                setPracticeCalcInput(e.target.value);
                setPracticeCalcStatus('idle');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheckPracticeCalc();
              }}
              placeholder="Enter cutoff in cm..."
              aria-label="Enter cutoff calculation"
            />
            <button type="button" className="btn-secondary" onClick={() => setPracticeHintShown((h) => !h)}>
              {practiceHintShown ? 'Hide hint' : 'Show me how'}
            </button>
            <button type="button" className="btn-primary" onClick={handleCheckPracticeCalc}>
              Check my answer
            </button>
          </div>

          {practiceHintShown && (
            <p className="subtle" style={{ margin: '10px 0 0', fontSize: 13.5 }}>
              Take the single tallest {dryTestMode === 'w' ? 'summer' : 'winter'} bar (
              <span className="mono">{currentWetVal.toFixed(1)} cm</span>) and divide by <span className="mono">{divisor}</span>.
            </p>
          )}

          {practiceCalcStatus === 'correct' && (
            <p style={{ margin: '10px 0 0', fontSize: 13.8, color: 'var(--ok)', fontWeight: 550 }}>
              ✓ Exact — {currentWetVal.toFixed(1)} ÷ {divisor} = {targetThreshold.toFixed(2)} cm. Now compare {currentDryVal.toFixed(1)} cm against {targetThreshold.toFixed(2)} cm and pick the 2nd letter below.
            </p>
          )}

          {practiceCalcStatus === 'wrong' && (
            <p style={{ margin: '10px 0 0', fontSize: 13.8, color: 'var(--err)' }}>
              Not quite—divide the single highlighted {dryTestMode === 'w' ? 'summer' : 'winter'} bar ({currentWetVal.toFixed(1)}) by {divisor} (not MAP).
            </p>
          )}

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Which 2nd letter does <strong>{city.name.split(',')[0]}</strong> get?
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'w', label: 'w (dry winter)' },
                  { id: 's', label: 's (dry summer)' },
                  { id: 'f', label: 'f (no dry season)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={practiceLetterChoice === opt.id ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setPracticeLetterChoice(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {practiceLetterChoice && (
              <p
                style={{
                  margin: '10px 0 0',
                  fontSize: 13.8,
                  color: practiceLetterChoice === analysis.secondLetter ? 'var(--ok)' : 'var(--err)',
                }}
              >
                {practiceLetterChoice === analysis.secondLetter
                  ? `✓ Spot on — ${city.name.split(',')[0]} gets ${analysis.secondLetter} (${city.expectedCode}). ${city.keyInsight}`
                  : practiceLetterChoice === 's' && analysis.isD
                    ? 'Not s — on your professor’s flowchart, D climates never test s (only w or f).'
                    : `Not ${practiceLetterChoice}. Compare ${analysis.driestWinterP.toFixed(1)} vs ${analysis.wThreshold.toFixed(2)} for w${analysis.isC ? ` and ${analysis.driestSummerP.toFixed(1)} vs ${analysis.sThreshold.toFixed(2)} for s` : ''}.`}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="koppen-walkthrough card" style={{ padding: compact ? '16px 18px' : '22px 24px' }}>
      {/* Header & Source Attribution */}
      <div className="koppen-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span className="eyebrow" style={{ margin: 0, color: 'var(--accent-ink)' }}>
              <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
              Interactive Köppen Classification Walkthrough
            </span>
            {city.isSupplemental ? (
              <span className="label-tag warn">Supplemental Practice Example</span>
            ) : (
              <span className="label-tag accent">{city.sourceLabel}</span>
            )}
          </div>
          <h2 style={{ margin: '2px 0 4px', fontSize: compact ? 18 : 21, fontWeight: 650 }}>
            {city.name}{' '}
            <span className="mono" style={{ color: 'var(--accent-ink)', fontSize: compact ? 16 : 19 }}>
              → {city.expectedCode}
            </span>
          </h2>
          <p className="subtle" style={{ margin: 0, fontSize: 13 }}>
            {city.coords} · {city.hemisphere === 'NH' ? 'Northern Hemisphere (Summer = Apr–Sep)' : 'Southern Hemisphere (Summer = Oct–Mar)'} ·{' '}
            <span className="mono">MAT {city.mat}°C · MAP {city.map} cm</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {onOpenCitation && (
            <button
              type="button"
              className="citation-btn"
              onClick={() => onOpenCitation('lab6-key', 4, 'Professor Flowchart · Pre-lab 6 p. 4')}
            >
              <FileText size={12} />
              Original Flowchart (p. 4)
            </button>
          )}
          {onOpenCitation && !city.isSupplemental && (
            <button
              type="button"
              className="citation-btn"
              onClick={() => onOpenCitation(city.sourceId, city.sourcePage, city.sourceLabel)}
            >
              <BookOpen size={12} />
              Open City Data
            </button>
          )}
        </div>
      </div>

      {/* City Picker Strip */}
      <div className="koppen-city-strip" role="group" aria-label="Choose a lab city or practice example">
        {KOPPEN_CITIES.map((c) => {
          const active = c.id === city.id;
          return (
            <button
              key={c.id}
              type="button"
              className={`visual-pill ${active ? 'active' : ''}`}
              onClick={() => setCityId(c.id)}
              title={`${c.name} (${c.expectedCode}) — ${c.badge}`}
            >
              <span>{c.name.split(',')[0]}</span>
              <span className="mono" style={{ opacity: active ? 0.95 : 0.72, fontSize: 11 }}>
                {c.expectedCode}
              </span>
            </button>
          );
        })}
      </div>

      {/* Guided Mode Bar */}
      <div className="koppen-stage-bar" role="tablist" aria-label="Köppen walkthrough focus">
        {(
          [
            { id: 'dry-season', label: '1. Dry Season (w / s / f)' },
            { id: 'symbols', label: '2. Symbols & Hemispheres' },
            { id: 'flowchart', label: '3. Full Flowchart Path' },
            { id: 'practice', label: '4. Try It Yourself' },
          ] as { id: StageMode; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={stage === tab.id}
            className={`lesson-step-tab ${stage === tab.id ? 'active' : ''}`}
            onClick={() => setStage(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =========================================================
          PERSISTENT MONTHLY PRECIPITATION CHART (Always visible!)
          ========================================================= */}
      <div className="visual-canvas-box" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
          <div>
            <strong style={{ fontSize: 14, color: 'var(--chart-ink)' }}>Monthly Precipitation (P in cm)</strong>
            <span className="subtle" style={{ fontSize: 12, marginLeft: 8 }}>
              {city.isSupplemental
                ? 'Supplemental illustrative data'
                : `${city.sourceLabel} · MAP = ${city.map} cm/yr`}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 11.5 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="koppen-swatch winter" />
              Winter ({city.hemisphere === 'NH' ? 'Oct–Mar' : 'Apr–Sep'})
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="koppen-swatch summer" />
              Summer ({city.hemisphere === 'NH' ? 'Apr–Sep' : 'Oct–Mar'})
            </span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          width="100%"
          role="img"
          aria-label={`Monthly precipitation chart for ${city.name} showing winter and summer seasons`}
        >
          {/* Season Background Bands */}
          {city.hemisphere === 'NH' ? (
            <>
              <rect x={padL} y={padT} width={colW * 3} height={plotH} fill="var(--chart-cool)" opacity="0.09" rx="4" />
              <rect x={padL + colW * 3} y={padT} width={colW * 6} height={plotH} fill="var(--chart-warm)" opacity="0.11" rx="4" />
              <rect x={padL + colW * 9} y={padT} width={colW * 3} height={plotH} fill="var(--chart-cool)" opacity="0.09" rx="4" />
              <text x={padL + colW * 1.5} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-cool)">
                Winter (low-sun)
              </text>
              <text x={padL + colW * 6} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-warm)">
                Summer (high-sun)
              </text>
              <text x={padL + colW * 10.5} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-cool)">
                Winter
              </text>
            </>
          ) : (
            <>
              <rect x={padL} y={padT} width={colW * 3} height={plotH} fill="var(--chart-warm)" opacity="0.11" rx="4" />
              <rect x={padL + colW * 3} y={padT} width={colW * 6} height={plotH} fill="var(--chart-cool)" opacity="0.09" rx="4" />
              <rect x={padL + colW * 9} y={padT} width={colW * 3} height={plotH} fill="var(--chart-warm)" opacity="0.11" rx="4" />
              <text x={padL + colW * 1.5} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-warm)">
                Summer
              </text>
              <text x={padL + colW * 6} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-cool)">
                Winter (low-sun · SH!)
              </text>
              <text x={padL + colW * 10.5} y={16} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--chart-warm)">
                Summer
              </text>
            </>
          )}

          {/* Horizontal Y gridlines */}
          {yTicks.map((tick) => {
            const y = padT + plotH - (tick / maxP) * plotH;
            return (
              <g key={tick}>
                <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--chart-grid)" strokeWidth="0.9" />
                <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Monthly Precipitation Bars */}
          {city.precip.map((val, i) => {
            const isSummer = analysis.summerIdx.includes(i);
            const isFocusA = i === highlightA;
            const isFocusB = i === highlightB;
            const hasActiveFocus = highlightA >= 0 && highlightB >= 0;

            const barH = Math.max(2, (val / maxP) * plotH);
            const barW = colW * 0.56;
            const x = padL + i * colW + (colW - barW) / 2;
            const y = padT + plotH - barH;

            let fill = isSummer ? 'var(--chart-warm)' : 'var(--chart-cool)';
            let opacity = 0.72;

            if (hasActiveFocus) {
              if (isFocusA) {
                fill = dryTestMode === 'w' ? 'var(--chart-cool)' : 'var(--chart-warm)';
                opacity = 1;
              } else if (isFocusB) {
                fill = dryTestMode === 'w' ? 'var(--chart-warm)' : 'var(--chart-cool)';
                opacity = 1;
              } else {
                opacity = 0.24;
              }
            }

            return (
              <g key={i}>
                <rect x={x} y={y} width={barW} height={barH} rx="3.5" fill={fill} opacity={opacity} />
                {(isFocusA || isFocusB || !hasActiveFocus) && (
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize={isFocusA || isFocusB ? '10.5' : '8.5'}
                    fontWeight={isFocusA || isFocusB ? '750' : '500'}
                    fill={isFocusA || isFocusB ? fill : 'var(--chart-muted)'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {val.toFixed(1)}
                  </text>
                )}
                <text
                  x={x + barW / 2}
                  y={chartH - 11}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isFocusA || isFocusB ? '750' : '500'}
                  fill={isFocusA || isFocusB ? 'var(--chart-ink)' : 'var(--chart-muted)'}
                >
                  {MONTH_LETTERS[i]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Contextual caption directly under the persistent chart */}
        {(stage === 'dry-season' || stage === 'practice') && (
          <div className="koppen-chart-callout">
            <Compass size={14} style={{ color: 'var(--accent-ink)', flexShrink: 0, marginTop: 2 }} />
            <span>
              {dryTestMode === 'w' ? (
                <>
                  <strong>Compare ONLY {MONTHS[analysis.driestWinterIdx]}</strong> (driest winter month:{' '}
                  <span className="mono">{analysis.driestWinterP.toFixed(1)} cm</span>) with{' '}
                  <strong>{MONTHS[analysis.wettestSummerIdx]}</strong> (wettest summer month:{' '}
                  <span className="mono">{analysis.wettestSummerP.toFixed(1)} cm</span>). You do NOT add months or average them—only these two single months matter for <span className="mono">w</span>.
                </>
              ) : (
                <>
                  <strong>Compare ONLY {MONTHS[analysis.driestSummerIdx]}</strong> (driest summer month:{' '}
                  <span className="mono">{analysis.driestSummerP.toFixed(1)} cm</span>) with{' '}
                  <strong>{MONTHS[analysis.wettestWinterIdx]}</strong> (wettest winter month:{' '}
                  <span className="mono">{analysis.wettestWinterP.toFixed(1)} cm</span>). Only these two single months matter for <span className="mono">s</span> (and remember: only <strong>C</strong> climates test <span className="mono">s</span> on your professor’s flowchart!).
                </>
              )}
            </span>
          </div>
        )}
      </div>

      {/* =========================================================
          STAGE 1: DRY SEASON (w / s / f) — DEEP VISUAL TEACHING + SLIDERS
          ========================================================= */}
      {stage === 'dry-season' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Test Switcher: w (÷ 10) vs s (÷ 3) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div className="depth-control" role="group" aria-label="Dry season criterion test">
              <button
                type="button"
                className={`depth-btn ${dryTestMode === 'w' ? 'active' : ''}`}
                onClick={() => handleSwitchDryTest('w')}
              >
                Dry Winter (w): ÷ 10
              </button>
              <button
                type="button"
                className={`depth-btn ${dryTestMode === 's' ? 'active' : ''}`}
                onClick={() => handleSwitchDryTest('s')}
              >
                Dry Summer (s): ÷ 3 {analysis.isD ? '(C only)' : ''}
              </button>
            </div>

            <button
              type="button"
              className="btn-ghost"
              style={{ fontSize: 12.5 }}
              onClick={() => setShowWhyMath((v) => !v)}
            >
              <HelpCircle size={14} />
              {showWhyMath ? 'Hide why ÷ 10 and ÷ 3 work' : 'Why ÷ 10 and ÷ 3? & What does < mean?'}
            </button>
          </div>

          {/* Expandable Intuition Box: Why ÷10 / ÷3 & Inequality Meaning */}
          {showWhyMath && (
            <div className="card-subtle" style={{ borderColor: 'var(--accent-border)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
              <div>
                <strong>What am I actually trying to figure out?</strong> Whether one season is <em>dramatically</em> drier than the other—dry enough that plants enter seasonal dormancy.
              </div>
              <div>
                <strong>Why divide by 10 for dry winter (<span className="mono">w</span>)?</strong> Winter is cooler, so water evaporates slowly. For winter to truly feel dry to plants, its driest month must receive <strong>less than 1/10th (10%)</strong> of peak summer rain.
              </div>
              <div>
                <strong>Why divide by 3 for dry summer (<span className="mono">s</span>)?</strong> Summer is hot and sunny, so evaporation is huge! Plants suffer drought even if the driest summer month gets up to <strong>1/3rd (33%)</strong> of peak winter rain (think Mediterranean California / Portland).
              </div>
              <div>
                <strong>Reading the <span className="mono">&lt;</span> symbol:</strong> Think of <span className="mono">A &lt; B</span> as <em>“is A strictly smaller than B?”</em> If <span className="mono">A</span> is equal to or bigger than <span className="mono">B</span>, the test <strong>FAILS</strong> (NO arrow on the flowchart). If both <span className="mono">w</span> and <span className="mono">s</span> fail, there is no dry season → <strong><span className="mono">f</span></strong>.
              </div>
            </div>
          )}

          {/* Note if viewing s on a D city */}
          {dryTestMode === 's' && analysis.isD && (
            <div className="notice warn">
              <span>
                <strong>Professor’s Flowchart Rule (Pre-lab 6 · p. 4):</strong> {city.name} is a <strong>D climate</strong> (coldest month{' '}
                <span className="mono">{analysis.coldestT}°C &lt; -3°C</span>). On your professor’s flowchart, <strong>D climates ONLY test <span className="mono">w</span></strong>—they skip <span className="mono">s</span> and go straight to <span className="mono">Df</span> if <span className="mono">w</span> fails! Switch to <strong>Portland, OR</strong> or <strong>Shanghai, China</strong> to see a C-climate <span className="mono">s</span> test.
              </span>
            </div>
          )}

          {/* Two Big Comparison Callout Cards (Screenshot 1 layout) */}
          <div className="koppen-compare-cards">
            <div className="koppen-metric-card cool">
              <div className="subtle" style={{ fontSize: 12 }}>
                {dryTestMode === 'w' ? 'Driest winter month' : 'Driest summer month'}
              </div>
              <div className="koppen-big-num mono">
                {(dryTestMode === 'w' ? analysis.driestWinterP : analysis.driestSummerP).toFixed(1)} cm
              </div>
              <div className="subtle" style={{ fontSize: 12.5 }}>
                {MONTHS[dryTestMode === 'w' ? analysis.driestWinterIdx : analysis.driestSummerIdx]}
              </div>
            </div>

            <div className="koppen-metric-card warm">
              <div className="subtle" style={{ fontSize: 12 }}>
                {dryTestMode === 'w' ? 'Wettest summer month' : 'Wettest winter month'}
              </div>
              <div className="koppen-big-num mono">
                {(dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP).toFixed(1)} cm
              </div>
              <div className="subtle" style={{ fontSize: 12.5 }}>
                {MONTHS[dryTestMode === 'w' ? analysis.wettestSummerIdx : analysis.wettestWinterIdx]}
              </div>
            </div>
          </div>

          {/* Step-by-Step Formula Substitution */}
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 13.5 }}>
              <strong>Step 1:</strong> Divide the {dryTestMode === 'w' ? 'wettest summer month' : 'wettest winter month'} by{' '}
              <span className="mono">{divisor}</span>.
              <div className="koppen-equation mono">
                {(dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP).toFixed(1)} ÷ {divisor} ={' '}
                <strong>{targetThreshold.toFixed(2)} cm</strong>
              </div>
            </div>

            <div style={{ fontSize: 13.5 }}>
              <strong>Step 2:</strong> Compare that cutoff with the {dryTestMode === 'w' ? 'driest winter month' : 'driest summer month'}.
              <div className="koppen-equation mono">
                {(dryTestMode === 'w' ? analysis.driestWinterP : analysis.driestSummerP).toFixed(1)} cm{' '}
                <strong style={{ color: (dryTestMode === 'w' ? analysis.passesW : analysis.driestSummerP < analysis.sThreshold) ? 'var(--ok)' : 'var(--err)' }}>
                  {(dryTestMode === 'w' ? analysis.passesW : analysis.driestSummerP < analysis.sThreshold) ? '<' : '≥'}
                </strong>{' '}
                {targetThreshold.toFixed(2)} cm
              </div>
            </div>

            <div
              className={`notice ${
                dryTestMode === 'w'
                  ? analysis.passesW
                    ? 'ok'
                    : 'warn'
                  : analysis.isC && analysis.driestSummerP < analysis.sThreshold
                    ? 'ok'
                    : 'warn'
              }`}
              style={{ marginTop: 2 }}
            >
              {(dryTestMode === 'w' ? analysis.passesW : analysis.isC && analysis.driestSummerP < analysis.sThreshold) ? (
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <XCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <span>
                {dryTestMode === 'w' ? (
                  analysis.passesW ? (
                    <>
                      <strong>YES — Passes dry-winter criterion (<span className="mono">w</span>)!</strong>{' '}
                      {analysis.driestWinterP.toFixed(1)} cm is strictly smaller than {analysis.wThreshold.toFixed(2)} cm, so the 2nd letter is <strong className="mono">w</strong>.
                    </>
                  ) : (
                    <>
                      <strong>NO — Fails dry-winter criterion (<span className="mono">w</span>).</strong>{' '}
                      {analysis.driestWinterP.toFixed(1)} cm is NOT smaller than {analysis.wThreshold.toFixed(2)} cm.{' '}
                      {analysis.isC
                        ? 'Follow the NO arrow down to test Dry Summer (s).'
                        : 'Since this is a D climate, follow the NO arrow directly to f (no dry season)!'}
                    </>
                  )
                ) : analysis.isD ? (
                  <>
                    <strong>Skipped on D climates.</strong> Even though {analysis.driestSummerP.toFixed(1)} vs. {analysis.sThreshold.toFixed(2)} is shown above, your professor’s flowchart only runs the <span className="mono">s</span> box for <strong>C</strong> climates.
                  </>
                ) : analysis.driestSummerP < analysis.sThreshold ? (
                  <>
                    <strong>YES — Passes dry-summer criterion (<span className="mono">s</span>)!</strong>{' '}
                    {analysis.driestSummerP.toFixed(1)} cm is strictly smaller than {analysis.sThreshold.toFixed(2)} cm, so the 2nd letter is <strong className="mono">s</strong>.
                  </>
                ) : (
                  <>
                    <strong>NO — Fails dry-summer criterion (<span className="mono">s</span>).</strong>{' '}
                    {analysis.driestSummerP.toFixed(1)} cm is NOT smaller than {analysis.sThreshold.toFixed(2)} cm. Since both <span className="mono">w</span> and <span className="mono">s</span> failed, the 2nd letter is <strong className="mono">f</strong> (no dry season)!
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Interactive Sliders + Side-by-Side Comparison Bars (Screenshot 2 layout!) */}
          <div className="card-subtle" style={{ borderColor: 'var(--border-strong)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <strong style={{ fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sliders size={14} style={{ color: 'var(--accent-ink)' }} />
                Try changing the numbers yourself
              </strong>
              <button type="button" className="btn-ghost" style={{ padding: '4px 9px', fontSize: 12 }} onClick={resetSandbox}>
                <RotateCcw size={12} />
                Reset to {city.name.split(',')[0]}
              </button>
            </div>

            <div className="review-two-col" style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{dryTestMode === 'w' ? 'Driest winter month' : 'Driest summer month'}</span>
                  <strong className="mono" style={{ color: 'var(--chart-cool)' }}>{sliderDry.toFixed(1)} cm</strong>
                </div>
                <input
                  type="range"
                  className="visual-slider"
                  min={0}
                  max={12}
                  step={0.1}
                  value={sliderDry}
                  onChange={(e) => setSliderDry(parseFloat(e.target.value))}
                />
              </label>

              <label style={{ fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{dryTestMode === 'w' ? 'Wettest summer month' : 'Wettest winter month'}</span>
                  <strong className="mono" style={{ color: 'var(--chart-warm)' }}>{sliderWet.toFixed(1)} cm</strong>
                </div>
                <input
                  type="range"
                  className="visual-slider"
                  min={1}
                  max={30}
                  step={0.5}
                  value={sliderWet}
                  onChange={(e) => setSliderWet(parseFloat(e.target.value))}
                />
              </label>
            </div>

            {/* Aligned Side-by-Side Horizontal Comparison Bars */}
            <div className="koppen-bar-compare">
              <div className="koppen-bar-row">
                <div className="koppen-bar-label">
                  <span>{dryTestMode === 'w' ? 'Driest winter' : 'Driest summer'}</span>
                  <span className="mono">{sliderDry.toFixed(1)} cm</span>
                </div>
                <div className="koppen-bar-track">
                  <div
                    className="koppen-bar-fill cool"
                    style={{ width: `${Math.min(100, (sliderDry / barScaleMax) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="koppen-bar-row">
                <div className="koppen-bar-label">
                  <span>{dryTestMode === 'w' ? 'Wettest summer ÷ 10' : 'Wettest winter ÷ 3'}</span>
                  <span className="mono">{sandboxThreshold.toFixed(2)} cm</span>
                </div>
                <div className="koppen-bar-track">
                  <div
                    className="koppen-bar-fill warm"
                    style={{ width: `${Math.min(100, (sandboxThreshold / barScaleMax) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="koppen-bar-axis mono">
                <span>0</span>
                <span>{(barScaleMax * 0.25).toFixed(0)}</span>
                <span>{(barScaleMax * 0.5).toFixed(0)}</span>
                <span>{(barScaleMax * 0.75).toFixed(0)}</span>
                <span>{barScaleMax} cm</span>
              </div>
            </div>

            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span className="mono" style={{ fontSize: 13.5 }}>
                {sliderDry.toFixed(1)} {sandboxPasses ? '<' : '≥'} {sliderWet.toFixed(1)} ÷ {divisor} ={' '}
                <strong>{sandboxThreshold.toFixed(2)}</strong>
              </span>
              <span className={`label-tag ${sandboxPasses ? 'ok' : 'warn'}`}>
                {sandboxPasses
                  ? `YES — Meets dry-${dryTestMode === 'w' ? 'winter (w)' : 'summer (s)'}`
                  : `NO — Does NOT meet ${dryTestMode} (becomes ${dryTestMode === 'w' && analysis.isC ? 'test s → or f' : 'f'})`}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="subtle" style={{ fontSize: 12.5 }}>{city.keyInsight}</span>
            <button type="button" className="btn-primary" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => setStage('practice')}>
              Try a quick check on {city.name.split(',')[0]}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STAGE 2: SYMBOLS, UNITS & HEMISPHERE DECODER
          ========================================================= */}
      {stage === 'symbols' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="review-key-grid">
            <div className="card-subtle">
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>
                <span className="mono" style={{ color: 'var(--accent-ink)' }}>T</span> (MMT) vs.{' '}
                <span className="mono" style={{ color: 'var(--accent-ink)' }}>MAT</span>
              </strong>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                <strong>T (Mean Monthly Temperature)</strong> is ONE single month’s box in the table (in °C).{' '}
                <strong>MAT (Mean Annual Temperature)</strong> is the average of all 12 months in the far-right <em>Year/Ann</em> column ({city.mat}°C for {city.name.split(',')[0]}).
              </p>
            </div>

            <div className="card-subtle">
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>
                <span className="mono" style={{ color: 'var(--accent-ink)' }}>P</span> (MMP) vs.{' '}
                <span className="mono" style={{ color: 'var(--accent-ink)' }}>MAP</span>
              </strong>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                <strong>P (Mean Monthly Precipitation)</strong> is ONE single bar on the chart (in cm).{' '}
                <strong>MAP (Mean Annual Precipitation)</strong> is the SUM of all 12 bars added together ({city.map} cm for {city.name.split(',')[0]}). Never plug MAP into the <span className="mono">w</span> or <span className="mono">s</span> test!
              </p>
            </div>

            <div className="card-subtle">
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>
                Summer vs. Winter Months (Pre-lab 6 · p. 1)
              </strong>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                Always check the latitude letter (<strong>N</strong> or <strong>S</strong>) FIRST.{' '}
                <strong>Northern (N):</strong> Summer = Apr–Sep, Winter = Oct–Mar.{' '}
                <strong>Southern (S):</strong> Summer = Oct–Mar, Winter = Apr–Sep (click <em>Auckland</em> above to watch the colored bands flip!).
              </p>
            </div>

            <div className="card-subtle">
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 4 }}>
                Exact Capitalization Rule (Your Graded Lab 6 fix)
              </strong>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                <strong>1st letter:</strong> ALWAYS CAPS (<span className="mono">A B C D E</span>).{' '}
                <strong>2nd letter:</strong> CAPS only for <span className="mono">BW, BS, ET, EF</span>; lowercase for <span className="mono">f, m, w, s</span>.{' '}
                <strong>3rd letter:</strong> ALWAYS lowercase (<span className="mono">a, b, c, d, h, k</span>).
              </p>
            </div>
          </div>

          {/* Complete 12-Month Table (Zero Omitted Data!) */}
          <div className="card-subtle" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>Complete 12-Month Climate Data — {city.name}</strong>
              <span className="subtle mono" style={{ fontSize: 11.5 }}>
                Summer sum: {analysis.summerTotalP.toFixed(1)} cm ({analysis.summerShare.toFixed(0)}%) · {analysis.graph1Choice}
              </span>
            </div>
            <div className="review-table-wrap">
              <table className="koppen-data-table mono">
                <thead>
                  <tr>
                    <th>Metric</th>
                    {MONTHS.map((m, idx) => (
                      <th
                        key={m}
                        style={{
                          color: analysis.summerIdx.includes(idx) ? 'var(--chart-warm)' : 'var(--chart-cool)',
                        }}
                      >
                        {m}
                      </th>
                    ))}
                    <th>Year</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600 }}>T (°C)</td>
                    {city.temps.map((t, i) => (
                      <td key={i}>{t.toFixed(1)}</td>
                    ))}
                    <td style={{ fontWeight: 700 }}>{city.mat.toFixed(1)}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>P (cm)</td>
                    {city.precip.map((p, i) => (
                      <td key={i}>{p.toFixed(1)}</td>
                    ))}
                    <td style={{ fontWeight: 700 }}>{city.map.toFixed(1)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          STAGE 3: HIGHLIGHTED PROFESSOR FLOWCHART PATH (Pre-lab 6 p. 4)
          ========================================================= */}
      {stage === 'flowchart' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="subtle" style={{ fontSize: 13 }}>
            Walking <strong>{city.name}</strong> top-to-bottom through your professor’s exact dichotomous flowchart (Pre-lab 6 · p. 4):
          </div>

          <div className="koppen-flow-list">
            {[
              {
                step: '1. Polar Check (E)',
                question: 'Is every T < 10°C?',
                evidence: `Hottest month = ${analysis.hottestT.toFixed(1)}°C`,
                answer: analysis.isE ? 'YES → Polar (E)' : 'NO → Continue down',
                active: true,
                matched: analysis.isE,
              },
              {
                step: '2. Dry Check (B · Graph 1)',
                question: 'Is it a B climate? (Graph 1A / 1B / 1C)',
                evidence: `${analysis.graph1Choice} · MAT ${city.mat}°C, MAP ${city.map} cm`,
                answer: 'NO → HUMID (continue to A / C / D)',
                active: !analysis.isE,
                matched: false,
              },
              {
                step: '3. Tropical Check (A)',
                question: 'Is every T ≥ 18°C?',
                evidence: `Coldest month = ${analysis.coldestT.toFixed(1)}°C`,
                answer: analysis.isA ? 'YES → Tropical (A)' : 'NO → Continue down',
                active: !analysis.isE,
                matched: analysis.isA,
              },
              {
                step: '4. Mild vs. Continental (C vs. D)',
                question: 'Is every T ≥ -3°C?',
                evidence: `Coldest month = ${analysis.coldestT.toFixed(1)}°C`,
                answer: analysis.isC
                  ? 'YES → 1st letter is C'
                  : 'NO (< -3°C) → 1st letter is D',
                active: analysis.isC || analysis.isD,
                matched: true,
              },
              {
                step: '5. Dry Winter Check (w)',
                question: 'Is driest winter P < 1/10 of wettest summer P?',
                evidence: `${MONTHS[analysis.driestWinterIdx]} (${analysis.driestWinterP.toFixed(1)}) vs. ${MONTHS[analysis.wettestSummerIdx]} ÷ 10 (${analysis.wThreshold.toFixed(2)})`,
                answer: analysis.passesW
                  ? 'YES → 2nd letter is w'
                  : analysis.isC
                    ? 'NO → Check dry summer (s) next'
                    : 'NO → 2nd letter is f (D skips s!)',
                active: analysis.isC || analysis.isD,
                matched: analysis.passesW || analysis.isD,
              },
              ...(analysis.isC && !analysis.passesW
                ? [
                    {
                      step: '6. Dry Summer Check (s · C only)',
                      question: 'Is driest summer P < 1/3 of wettest winter P?',
                      evidence: `${MONTHS[analysis.driestSummerIdx]} (${analysis.driestSummerP.toFixed(1)}) vs. ${MONTHS[analysis.wettestWinterIdx]} ÷ 3 (${analysis.sThreshold.toFixed(2)})`,
                      answer: analysis.passesS ? 'YES → 2nd letter is s' : 'NO → 2nd letter is f',
                      active: true,
                      matched: true,
                    },
                  ]
                : []),
              {
                step: analysis.isC && !analysis.passesW ? '7. Temperature Modifier (3rd Letter)' : '6. Temperature Modifier (3rd Letter)',
                question: analysis.isD
                  ? 'Coldest < -38°C (d)? Hottest ≥ 22°C (a)? ≥4 mos ≥ 10°C (b)? Else (c)'
                  : 'Hottest ≥ 22°C (a)? ≥4 mos ≥ 10°C (b)? Else (c)',
                evidence: `Coldest ${analysis.coldestT.toFixed(1)}°C · Hottest ${analysis.hottestT.toFixed(1)}°C · ${analysis.monthsAtLeast10} mos ≥ 10°C`,
                answer: `3rd letter is ${analysis.thirdLetter} → Final: ${city.expectedCode}`,
                active: true,
                matched: true,
              },
            ].map((node, idx) => (
              <div key={idx} className={`koppen-flow-node ${node.matched ? 'hit' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 13.5 }}>{node.step}: {node.question}</strong>
                  <span className={`label-tag ${node.matched ? 'ok' : ''}`}>{node.answer}</span>
                </div>
                <div className="subtle mono" style={{ fontSize: 12, marginTop: 4 }}>{node.evidence}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          STAGE 4: INLINE MICRO-PRACTICE (Screenshot 3 style!)
          ========================================================= */}
      {stage === 'practice' && (
        <div className="card-subtle" style={{ borderColor: 'var(--accent-border)', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
                Your next step · Practice on {city.name}
              </span>
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>
                {dryTestMode === 'w'
                  ? `Step 1: Divide the wettest summer month (${MONTHS[analysis.wettestSummerIdx]}, ${analysis.wettestSummerP.toFixed(1)} cm) by 10.`
                  : `Step 1: Divide the wettest winter month (${MONTHS[analysis.wettestWinterIdx]}, ${analysis.wettestWinterP.toFixed(1)} cm) by 3.`}
              </div>
            </div>
            <button type="button" className="btn-ghost" style={{ fontSize: 12.5 }} onClick={cycleNextCity}>
              Try another city →
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input-field mono"
              style={{ maxWidth: 220 }}
              value={practiceCalcInput}
              onChange={(e) => {
                setPracticeCalcInput(e.target.value);
                setPracticeCalcStatus('idle');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheckPracticeCalc();
              }}
              placeholder="Enter cutoff in cm..."
              aria-label="Enter precipitation threshold calculation"
            />
            <button type="button" className="btn-secondary" onClick={() => setPracticeHintShown((h) => !h)}>
              {practiceHintShown ? 'Hide hint' : 'Show me how'}
            </button>
            <button type="button" className="btn-primary" onClick={handleCheckPracticeCalc}>
              Check my answer
            </button>
          </div>

          {practiceHintShown && (
            <div className="visual-note">
              Take the highlighted tallest bar in the {dryTestMode === 'w' ? 'summer' : 'winter'} band (
              <span className="mono">{(dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP).toFixed(1)} cm</span>) and divide by{' '}
              <span className="mono">{divisor}</span>. (Tip: dividing by 10 just moves the decimal point one spot left!)
            </div>
          )}

          {practiceCalcStatus === 'correct' && (
            <div className="notice ok">
              <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Exact!</strong>{' '}
                {(dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP).toFixed(1)} ÷ {divisor} ={' '}
                <strong className="mono">{targetThreshold.toFixed(2)} cm</strong>. Now look at the highlighted driest{' '}
                {dryTestMode === 'w' ? 'winter' : 'summer'} bar (<span className="mono">{(dryTestMode === 'w' ? analysis.driestWinterP : analysis.driestSummerP).toFixed(1)} cm</span>) and pick the 2nd letter below!
              </span>
            </div>
          )}

          {practiceCalcStatus === 'wrong' && (
            <div className="notice err">
              <XCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Not quite—check that you are dividing the single tallest {dryTestMode === 'w' ? 'summer' : 'winter'} bar (
                <span className="mono">{(dryTestMode === 'w' ? analysis.wettestSummerP : analysis.wettestWinterP).toFixed(1)}</span>) by{' '}
                <span className="mono">{divisor}</span> (not the annual MAP!). Click <strong>Show me how</strong> if you want a nudge.
              </span>
            </div>
          )}

          {/* Step 2: Pick the 2nd letter (w, s, or f) */}
          <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
              Step 2: Which 2nd letter does {city.name} get on your professor’s flowchart?
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'w', label: 'w (dry winter)' },
                  { id: 's', label: 's (dry summer)' },
                  { id: 'f', label: 'f (no dry season)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={practiceLetterChoice === opt.id ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setPracticeLetterChoice(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {practiceLetterChoice && (
              <div
                className={`notice ${practiceLetterChoice === analysis.secondLetter ? 'ok' : 'err'}`}
                style={{ marginTop: 10 }}
              >
                {practiceLetterChoice === analysis.secondLetter ? (
                  <>
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>Spot on!</strong> {city.name} gets <strong className="mono">{analysis.secondLetter}</strong> ({city.expectedCode}).{' '}
                      {city.keyInsight}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      Not <span className="mono">{practiceLetterChoice}</span>.{' '}
                      {practiceLetterChoice === 's' && analysis.isD
                        ? 'Remember: on your professor’s flowchart, D climates never test s—only w or f!'
                        : `Check the comparison: driest winter ${analysis.driestWinterP.toFixed(1)} vs. ${analysis.wThreshold.toFixed(2)} (${analysis.passesW ? 'PASSES w' : 'fails w'})${analysis.isC && !analysis.passesW ? `; driest summer ${analysis.driestSummerP.toFixed(1)} vs. ${analysis.sThreshold.toFixed(2)} (${analysis.passesS ? 'PASSES s' : 'fails s → f'})` : ''}.`}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
