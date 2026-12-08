import React, { useState } from 'react';
import { Compass, Layers, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import { KoppenGuidedWalkthrough } from './KoppenGuidedWalkthrough';

interface LessonVisualLabProps {
  topicId: string;
  onOpenCitation?: (sourceId: string, pdfPage: number, label: string) => void;
  compact?: boolean;
  essayMode?: boolean;
}

// =========================================================
// 1. KÖPPEN CLIMATE — Full Dual-Axis Climograph + Season Band + Case Inspector
// =========================================================
const KOPPEN_STATIONS = [
  {
    name: 'Eau Claire, WI',
    coords: '45°N, 92°W',
    hemisphere: 'NH' as const,
    code: 'Dfb',
    mat: 6.7,
    map: 81.5,
    highSunPct: 72,
    graphUsed: 'Graph 1B → Humid',
    letters: [
      { ch: 'D', rule: '1st: ALWAYS CAPS · Coldest Jan = -11.2°C (< -3°C)' },
      { ch: 'f', rule: '2nd: lowercase (A/C/D) · No dry season' },
      { ch: 'b', rule: '3rd: ALWAYS lowercase · Jul = 21.9°C (< 22.0°C), 5 mos ≥10°C' },
    ],
    path: ['E? No', 'B? Humid', 'A? No', 'C? No', 'D → Dfb'],
    temps: [-11.2, -8.4, -1.6, 7.0, 14.1, 19.3, 21.9, 20.6, 15.6, 8.7, 0.2, -8.1],
    precip: [2.4, 2.3, 4.6, 7.1, 9.7, 10.9, 10.1, 11.1, 9.6, 6.2, 4.7, 2.8],
    note: 'Compare with Madison (Jul = 22.0°C → Dfa). Eau Claire max is 21.9°C (< 22°C → b). Keep 2nd & 3rd letters lowercase!',
  },
  {
    name: 'Scottsbluff, NE',
    coords: '42°N, 104°W',
    hemisphere: 'NH' as const,
    code: 'BSk',
    mat: 9.1,
    map: 38.7,
    highSunPct: 75,
    graphUsed: 'Graph 1B → BS (Steppe)',
    letters: [
      { ch: 'B', rule: '1st: ALWAYS CAPS · Dry climate on Graph 1B (75% summer P)' },
      { ch: 'S', rule: '2nd: CAPS for B climates! · Steppe / semi-arid' },
      { ch: 'k', rule: '3rd: ALWAYS lowercase · MAT = 9.1°C (< 18°C = cold)' },
    ],
    path: ['E? No', 'B? 75% high-sun → Graph 1B → BSk'],
    temps: [-3.9, -1.0, 3.0, 8.3, 13.8, 19.6, 23.4, 22.1, 16.5, 9.7, 2.2, -2.9],
    precip: [1.3, 1.4, 2.8, 4.4, 6.7, 6.8, 5.2, 2.9, 3.1, 2.1, 1.4, 1.4],
    note: 'Classic exam trap: coldest T = -3.9°C looks like D if you skip Graph 1! Always test B BEFORE A/C/D, and capitalize S.',
  },
  {
    name: 'Cairo, Egypt',
    coords: '30°N, 31°E',
    hemisphere: 'NH' as const,
    code: 'BWh',
    mat: 21.7,
    map: 2.2,
    highSunPct: 9,
    graphUsed: 'Graph 1C → BW (Desert)',
    letters: [
      { ch: 'B', rule: '1st: ALWAYS CAPS · Dry climate (MAP = 2.2 cm)' },
      { ch: 'W', rule: '2nd: CAPS for B climates! · Wüste (arid desert)' },
      { ch: 'h', rule: '3rd: ALWAYS lowercase · MAT = 21.7°C (≥ 18°C = hot)' },
    ],
    path: ['E? No', 'B? MAP 2.2 cm → BW → BWh'],
    temps: [13.8, 15.1, 17.6, 21.3, 24.8, 27.3, 27.9, 27.9, 26.2, 23.6, 19.1, 15.1],
    precip: [0.5, 0.4, 0.3, 0.1, 0.1, 0.0, 0.0, 0.0, 0.0, 0.1, 0.3, 0.4],
    note: 'Graded Lab 6 fix: write BWh (capital W, NOT "Bwh") and full Goode’s Atlas name ("Tropical and subtropical desert").',
  },
  {
    name: 'Punta Arenas, Chile',
    coords: '53°S, 71°W',
    hemisphere: 'SH' as const,
    code: 'Cfc',
    mat: 6.3,
    map: 39.4,
    highSunPct: 48,
    graphUsed: 'Graph 1A → Humid',
    letters: [
      { ch: 'C', rule: '1st: ALWAYS CAPS · Coldest Jul = 1.7°C (≥ -3°C)' },
      { ch: 'f', rule: '2nd: lowercase · No dry season' },
      { ch: 'c', rule: '3rd: ALWAYS lowercase · Short cool summer (3 mos ≥ 10°C)' },
    ],
    path: ['E? No (Jan 10.8°C)', 'B? 1A Humid', 'A? No', 'C → Cfc'],
    temps: [10.8, 10.4, 8.6, 6.4, 3.8, 2.0, 1.7, 2.6, 4.6, 6.6, 8.4, 10.0],
    precip: [3.9, 2.9, 3.8, 3.9, 4.2, 3.3, 3.1, 3.1, 2.5, 2.6, 3.1, 3.0],
    note: 'Southern Hemisphere: Oct–Mar is high-sun SUMMER (shaded band) and Apr–Sep is winter! Only 3 months ≥ 10°C → c.',
  },
  {
    name: 'Yellowknife, Canada',
    coords: '62°N, 114°W',
    hemisphere: 'NH' as const,
    code: 'Dfc',
    mat: -5.1,
    map: 25.7,
    highSunPct: 57,
    graphUsed: 'Graph 1A → Humid',
    letters: [
      { ch: 'D', rule: '1st: ALWAYS CAPS · Coldest Jan = -27.8°C (< -3°C)' },
      { ch: 'f', rule: '2nd: lowercase · No dry SEASON (not "no dry summer"!)' },
      { ch: 'c', rule: '3rd: ALWAYS lowercase · Short cool summer (3 mos ≥ 10°C)' },
    ],
    path: ['E? No (Jul 16.2°C)', 'B? 1A Humid', 'D → Dfc'],
    temps: [-27.8, -24.1, -17.3, -5.8, 5.1, 13.3, 16.2, 14.0, 6.8, -1.6, -13.9, -23.7],
    precip: [1.4, 1.3, 1.2, 1.0, 1.8, 2.5, 3.5, 4.1, 3.1, 3.2, 2.3, 1.5],
    note: 'Graded Lab 6 Q9 fix: "f" always means "no dry season", and always include the "c" modifier ("short cool summer").',
  },
  {
    name: 'Qaanaaq, Greenland',
    coords: '77°N, 69°W',
    hemisphere: 'NH' as const,
    code: 'ET',
    mat: -11.4,
    map: 10.3,
    highSunPct: 68,
    graphUsed: 'Tested E FIRST (before B)',
    letters: [
      { ch: 'E', rule: '1st: ALWAYS CAPS · Test E FIRST! Every T < 10°C' },
      { ch: 'T', rule: '2nd: CAPS for E climates! · Tundra (Jul = 5.7°C ≥ 0°C)' },
    ],
    path: ['E? YES (max 5.7°C < 10°C) → ET'],
    temps: [-23.8, -25.8, -24.2, -16.2, -4.9, 2.4, 5.7, 4.2, -1.8, -10.4, -17.5, -22.2],
    precip: [0.6, 0.5, 0.4, 0.5, 0.6, 0.8, 1.6, 2.0, 1.3, 0.9, 0.6, 0.5],
    note: 'MAP is only 10.3 cm, yet E is tested BEFORE B on the flowchart—so ET is classified as a humid polar climate.',
  },
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const KoppenLab: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const st = KOPPEN_STATIONS[idx];

  // Chart plot bounds
  const x0 = 42;
  const x1 = 354;
  const yTop = 20;
  const yBot = 158;
  const plotH = yBot - yTop;
  const colW = (x1 - x0) / 12;

  const tMin = -30;
  const tMax = 30;
  const pMax = 15;

  const yTemp = (t: number) => yBot - ((t - tMin) / (tMax - tMin)) * plotH;
  const yPrecip = (p: number) => yBot - (Math.min(pMax, p) / pMax) * plotH;

  const linePts = st.temps
    .map((t, i) => `${(x0 + i * colW + colW / 2).toFixed(1)},${yTemp(t).toFixed(1)}`)
    .join(' ');

  const tTicks = [-30, -20, -10, 0, 10, 20, 30];
  const pTicks = [0, 5, 10, 15];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Climograph &amp; Köppen Threshold Explorer
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Full dual-axis climograph with exact Köppen cutoff lines (-3°C C/D, 10°C E, 18°C A, 22°C a/b) and shaded high-sun season.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        {KOPPEN_STATIONS.map((s, i) => (
          <button key={s.name} type="button" className={`visual-pill ${i === idx ? 'active' : ''}`} onClick={() => setIdx(i)}>
            <span>{s.name.split(',')[0]}</span>
            <span className="mono" style={{ opacity: 0.82 }}>{s.code}</span>
          </button>
        ))}
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 12.5, marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
            <strong>{st.name}</strong>
            <span className="mono subtle" style={{ fontSize: 11.5 }}>{st.coords} · {st.hemisphere}</span>
          </div>

          <svg viewBox="0 0 398 186" width="100%" role="img" aria-label={`Dual-axis climograph for ${st.name}`}>
            {/* High-sun 6-month season highlight */}
            {st.hemisphere === 'NH' ? (
              <rect x={x0 + 3 * colW} y={yTop} width={6 * colW} height={plotH} fill="var(--accent-soft)" />
            ) : (
              <>
                <rect x={x0} y={yTop} width={3 * colW} height={plotH} fill="var(--accent-soft)" />
                <rect x={x0 + 9 * colW} y={yTop} width={3 * colW} height={plotH} fill="var(--accent-soft)" />
              </>
            )}

            {/* Horizontal temperature grid & left axis ticks */}
            {tTicks.map((tv) => {
              const y = yTemp(tv);
              return (
                <g key={tv}>
                  <line x1={x0} y1={y} x2={x1} y2={y} stroke="var(--chart-grid)" strokeWidth="0.9" />
                  <text x={x0 - 6} y={y + 3} textAnchor="end" fontSize="8.5" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
                    {tv}°
                  </text>
                </g>
              );
            })}

            {/* Right axis precipitation ticks */}
            {pTicks.map((pv) => {
              const y = yPrecip(pv);
              return (
                <text key={pv} x={x1 + 6} y={y + 3} textAnchor="start" fontSize="8.5" fill="var(--chart-cool)" fontFamily="JetBrains Mono, monospace">
                  {pv}
                </text>
              );
            })}

            {/* Critical Köppen threshold lines: 22°C, 18°C, 10°C, -3°C */}
            <line x1={x0} y1={yTemp(22)} x2={x1} y2={yTemp(22)} stroke="var(--chart-warm)" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
            <text x={x0 + 3} y={yTemp(22) - 2} fontSize="7.5" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">22°C (a/b)</text>

            <line x1={x0} y1={yTemp(18)} x2={x1} y2={yTemp(18)} stroke="var(--chart-warm)" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.55" />
            <text x={x1 - 3} y={yTemp(18) - 2} textAnchor="end" fontSize="7.5" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">18°C (A)</text>

            <line x1={x0} y1={yTemp(10)} x2={x1} y2={yTemp(10)} stroke="var(--chart-accent)" strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
            <text x={x0 + 3} y={yTemp(10) - 2} fontSize="7.5" fill="var(--chart-accent)" fontFamily="JetBrains Mono, monospace">10°C (E)</text>

            <line x1={x0} y1={yTemp(-3)} x2={x1} y2={yTemp(-3)} stroke="var(--err)" strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
            <text x={x1 - 3} y={yTemp(-3) + 9} textAnchor="end" fontSize="7.5" fill="var(--err)" fontFamily="JetBrains Mono, monospace">-3°C (C/D)</text>

            {/* Axes frame */}
            <line x1={x0} y1={yTop} x2={x0} y2={yBot} stroke="var(--border-strong)" strokeWidth="1.2" />
            <line x1={x1} y1={yTop} x2={x1} y2={yBot} stroke="var(--border-strong)" strokeWidth="1.2" />
            <line x1={x0} y1={yBot} x2={x1} y2={yBot} stroke="var(--border-strong)" strokeWidth="1.2" />

            {/* Axis Titles */}
            <text x="14" y="12" fontSize="8.5" fontWeight="600" fill="var(--chart-ink)">T (°C)</text>
            <text x="394" y="12" textAnchor="end" fontSize="8.5" fontWeight="600" fill="var(--chart-cool)">P (cm)</text>

            {/* Precipitation Bars */}
            {st.precip.map((p, i) => {
              const barH = Math.max(1.5, yBot - yPrecip(p));
              const bx = x0 + i * colW + 4;
              return (
                <g key={i}>
                  <rect
                    x={bx}
                    y={yBot - barH}
                    width={colW - 8}
                    height={barH}
                    rx="2"
                    fill="var(--chart-cool)"
                    opacity="0.34"
                    stroke="var(--chart-cool)"
                    strokeWidth="0.8"
                  />
                  <text
                    x={x0 + i * colW + colW / 2}
                    y={yBot + 13}
                    textAnchor="middle"
                    fontSize="8"
                    fill="var(--chart-muted)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {MONTHS_SHORT[i][0]}
                  </text>
                </g>
              );
            })}

            {/* Temperature curve */}
            <polyline fill="none" stroke="var(--chart-accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={linePts} />
            {st.temps.map((t, i) => (
              <circle
                key={i}
                cx={x0 + i * colW + colW / 2}
                cy={yTemp(t)}
                r="3"
                fill="var(--chart-accent)"
                stroke="var(--chart-bg)"
                strokeWidth="1.2"
              />
            ))}
          </svg>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', fontSize: 11, color: 'var(--chart-muted)', marginTop: 4 }}>
            <span className="mono">MAT {st.mat}°C · MAP {st.map} cm · High-sun {st.highSunPct}%</span>
            <span>Shaded = {st.hemisphere === 'NH' ? 'Apr–Sep' : 'Oct–Mar'} high-sun</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {st.letters.map((l, i) => (
              <div
                key={i}
                style={{
                  padding: '6px 12px',
                  borderRadius: 10,
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 22,
                  fontWeight: 700,
                  color: 'var(--accent-ink)',
                  lineHeight: 1.1,
                }}
              >
                {l.ch}
              </div>
            ))}
            <span className="subtle mono" style={{ fontSize: 11.5 }}>{st.graphUsed}</span>
          </div>

          <div className="mono subtle" style={{ fontSize: 11.5 }}>Flowchart: {st.path.join(' → ')}</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {st.letters.map((l, i) => (
              <div key={i} style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                <strong className="mono" style={{ color: 'var(--text)' }}>{l.ch}:</strong> {l.rule}
              </div>
            ))}
          </div>

          <div className="visual-note">{st.note}</div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 2. CLIMATE & BIOMES — Full Annotated Atmospheric Cross-Section + Practice Q5 Key
// =========================================================
const BIOME_ZONES = [
  {
    id: 'pnw',
    label: 'Pacific NW',
    code: 'Cfb / Cfc',
    biome: 'Temperate Coniferous Rainforest',
    control: '2 Atmospheric Conditions: Moist Pacific Air Masses + Orographic Lifting',
    detail: 'Graded Lab 6 Q18 fix: Warm moist ocean air rises up coastal mountains, cools, and condenses—NOT just "prevailing westerlies".',
  },
  {
    id: 'med',
    label: 'Calif. / Baja',
    code: 'Csa / Csb',
    biome: 'Mediterranean Forests, Woodlands & Scrub',
    control: 'Subtropical High Pressure (Descending, Warming Air)',
    detail: 'Descending air compresses and warms, suppressing summer rainfall and favoring drought-adapted scrub.',
  },
  {
    id: 'steppe',
    label: 'Great Plains',
    code: 'BS (BSk)',
    biome: 'Temperate Grasslands, Savannas & Shrublands',
    control: 'Leeward Rain Shadow · Semi-Arid Steppe (Capital B + Capital S)',
    detail: 'Dry descending air on the leeward side of western mountains creates semi-arid grasslands. Capitalize S in BS!',
  },
  {
    id: 'desert',
    label: 'Subtrop. Desert',
    code: 'BW (BWh/BWk)',
    biome: 'Desert & Xeric Shrublands',
    control: 'Persistent Subtropical High Pressure / Extreme Aridity',
    detail: 'Arid Wüste (capital W). Both hot desert (BWh, MAT ≥ 18°C) and cold desert (BWk, MAT < 18°C) use uppercase W.',
  },
  {
    id: 'ecotone',
    label: 'Eau Claire, WI',
    code: 'Dfb',
    biome: 'Broadleaf Mixed ↔ Boreal/Montane Ecotone',
    control: 'Midlatitude Continental Forest Transition',
    detail: 'Pre-lab 6 Q8 fix: Eau Claire borders Midlatitude Broadleaf & Mixed Forest + Boreal/Montane Forest (NOT grasslands).',
  },
  {
    id: 'tundra',
    label: 'Arctic Tundra',
    code: 'ET',
    biome: 'Tundra (Treeless Humid Polar)',
    control: 'Permafrost + Short Growing Season + Low Insolation',
    detail: 'ET is technically HUMID on the flowchart—trees fail because frozen subsoil (permafrost) & all months < 10°C block woody growth.',
  },
];

const ClimateBiomesLab: React.FC = () => {
  const [selected, setSelected] = useState(0);
  const z = BIOME_ZONES[selected];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Atmospheric Controls &amp; Practice Q5 Biome Map
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Compare windward orographic lifting, leeward rain shadow, subtropical high subsidence, and permafrost treeline limits.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        {BIOME_ZONES.map((item, i) => (
          <button key={item.id} type="button" className={`visual-pill ${i === selected ? 'active' : ''}`} onClick={() => setSelected(i)}>
            <span>{item.label}</span>
            <span className="mono" style={{ opacity: 0.78 }}>{item.code.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 368 176" width="100%" role="img" aria-label="Annotated atmospheric precipitation controls cross-section">
            {/* Sky & Latitude/Elevation Labels */}
            <text x="10" y="14" fontSize="8" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">WEST (OCEAN)</text>
            <text x="184" y="14" textAnchor="middle" fontSize="8" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">COASTAL RANGE</text>
            <text x="358" y="14" textAnchor="end" fontSize="8" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">INTERIOR / SOUTH</text>

            {/* Ocean */}
            <rect x="4" y="122" width="90" height="46" fill="var(--chart-cool)" opacity="0.2" stroke="var(--chart-cool)" strokeWidth="0.8" />
            <text x="49" y="143" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-cool)">Pacific Ocean</text>
            <text x="49" y="155" textAnchor="middle" fontSize="7.5" fill="var(--chart-muted)">Moist mP Air</text>

            {/* Terrain profile */}
            <path
              d="M 94 168 L 94 122 L 156 62 L 214 114 L 284 118 L 364 122 L 364 168 Z"
              fill="var(--chart-surface)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />
            <text x="122" y="114" textAnchor="middle" fontSize="7.5" fill="var(--chart-muted)">Windward</text>
            <text x="196" y="114" textAnchor="middle" fontSize="7.5" fill="var(--chart-muted)">Leeward</text>

            {/* Conifer icons on windward slope */}
            {[108, 120, 132].map((tx, idx) => (
              <polygon key={tx} points={`${tx},${108 - idx * 12} ${tx - 5},${120 - idx * 12} ${tx + 5},${120 - idx * 12}`} fill="var(--chart-accent)" opacity="0.7" />
            ))}

            {/* Dynamic atmospheric overlay */}
            {z.id === 'pnw' && (
              <g>
                <path d="M 24 106 C 64 106, 102 92, 140 50" fill="none" stroke="var(--chart-cool)" strokeWidth="2.4" strokeDasharray="5 3" />
                <polygon points="144,46 134,49 141,56" fill="var(--chart-cool)" />
                <ellipse cx="144" cy="36" rx="36" ry="12" fill="var(--chart-cool)" opacity="0.22" stroke="var(--chart-cool)" strokeWidth="1" />
                <text x="144" y="39" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="var(--chart-ink)">Cooling &amp; Rain</text>
                {[126, 138, 150].map((rx) => (
                  <line key={rx} x1={rx} y1="50" x2={rx - 4} y2="66" stroke="var(--chart-cool)" strokeWidth="1.4" />
                ))}
                <text x="10" y="34" fontSize="8.5" fontWeight="700" fill="var(--chart-accent)">1. Moist Air Masses</text>
                <text x="10" y="46" fontSize="8.5" fontWeight="700" fill="var(--chart-accent)">2. Orographic Lifting</text>
              </g>
            )}

            {(z.id === 'med' || z.id === 'desert') && (
              <g>
                {[238, 286, 332].map((sx) => (
                  <g key={sx}>
                    <line x1={sx} y1="36" x2={sx} y2="96" stroke="var(--chart-warm)" strokeWidth="2.4" />
                    <polygon points={`${sx},103 ${sx - 5},93 ${sx + 5},93`} fill="var(--chart-warm)" />
                  </g>
                ))}
                <text x="285" y="30" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-warm)">
                  Subtropical High (Sinking, Warming Air)
                </text>
                <text x="285" y="138" textAnchor="middle" fontSize="8" fill="var(--chart-warm)">
                  {z.id === 'med' ? 'Dry Summer Scrub (Csa/Csb)' : 'Arid Desert (BWh/BWk)'}
                </text>
              </g>
            )}

            {z.id === 'steppe' && (
              <g>
                <path d="M 158 54 C 194 58, 224 88, 284 96" fill="none" stroke="var(--chart-warm)" strokeWidth="2.4" strokeDasharray="4 3" />
                <polygon points="290,97 280,92 281,102" fill="var(--chart-warm)" />
                <text x="268" y="54" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-warm)">Rain Shadow Descent</text>
                <text x="280" y="140" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-warm)">BS Semi-Arid Steppe / Grassland</text>
              </g>
            )}

            {z.id === 'ecotone' && (
              <g>
                <rect x="172" y="72" width="176" height="44" rx="8" fill="var(--surface)" stroke="var(--chart-accent)" strokeWidth="1.2" />
                <text x="260" y="90" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-accent)">Eau Claire, WI (45°N · Dfb)</text>
                <text x="260" y="104" textAnchor="middle" fontSize="7.8" fill="var(--chart-ink)">Broadleaf Mixed ↔ Boreal/Montane</text>
              </g>
            )}

            {z.id === 'tundra' && (
              <g>
                <rect x="104" y="130" width="250" height="24" rx="4" fill="var(--chart-cool)" opacity="0.22" stroke="var(--chart-cool)" strokeDasharray="4 2" />
                <text x="229" y="145" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="var(--chart-cool)">
                  Permafrost Layer (Blocks Deep Tree Roots)
                </text>
                <text x="235" y="42" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-cool)">
                  Every month &lt; 10°C · Humid ET (No Trees)
                </text>
              </g>
            )}
          </svg>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {[
              'Af = Rainforest',
              'BS = Grassland',
              'BW = Desert',
              'Cf = Broadleaf',
              'Df = Boreal',
              'ET = Tundra',
            ].map((pair) => (
              <span key={pair} className="label-tag mono" style={{ fontSize: 10.5 }}>{pair}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: 19, fontWeight: 700, color: 'var(--accent-ink)' }}>{z.code}</span>
            <strong style={{ fontSize: 15 }}>{z.biome}</strong>
          </div>
          <div style={{ fontSize: 13.5, color: 'var(--text)' }}>
            <strong>Key Control:</strong> {z.control}
          </div>
          <div className="visual-note">{z.detail}</div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 3. SOIL HORIZONS & MUNSELL COLOR — Real Cutaway Profile + Full 10YR Chip Matrix
// =========================================================
const HORIZONS = [
  { id: 'O', depth: '0–5 cm', name: 'O Horizon (Organic Litter)', color: '#3b2e22', textLight: true, role: 'Not a mineral horizon — mostly decomposed plant/animal organic matter & humus.' },
  { id: 'A', depth: '5–22 cm', name: 'A Horizon ("Topsoil")', color: '#564536', textLight: true, role: 'Mineral horizon enriched in dark humus (low Munsell Value, e.g. 10YR 2/1 Black).' },
  { id: 'E', depth: '22–40 cm', name: 'E Horizon (Eluviated / Loss)', color: '#c9c4b8', textLight: false, role: 'EXIT / LOSS: weathered clays, Fe/Al oxides & humus leached downward → light ashy gray.' },
  { id: 'B', depth: '40–78 cm', name: 'B Horizon (Illuviated / Gain)', color: '#9c6639', textLight: true, role: 'BANK / GAIN: accumulates translocated clays, Fe/Al oxides, carbonates & cations from E.' },
  { id: 'C', depth: '78–110 cm', name: 'C Horizon (Parent Material)', color: '#998d7d', textLight: false, role: 'Unconsolidated weathered material most similar to original parent deposit.' },
  { id: 'R', depth: '110+ cm', name: 'R Horizon (Bedrock)', color: '#616669', textLight: true, role: 'Solid consolidated bedrock at the base of the soil profile.' },
];

const MUNSELL_VALUES = [6, 5, 4, 3, 2];
const MUNSELL_CHROMAS = [1, 2, 3, 4, 6];

function munsell10YRColor(val: number, chroma: number): string {
  const lightness = Math.min(76, Math.max(17, val * 11.2 - 3));
  const sat = Math.min(64, chroma * 9.8);
  return `hsl(33, ${sat}%, ${lightness}%)`;
}

function munsellChipName(val: number, chroma: number): string {
  if (val <= 2 && chroma <= 1) return 'Black (Lab 7 Sample 2 · High Humus)';
  if (val === 4 && chroma === 2) return 'Dark grayish brown (Lab 7 Sample 1)';
  if (val === 3 && chroma >= 4) return 'Dark yellowish brown (Lab 7 Sample 3 · Iron Oxides)';
  if (val >= 5 && chroma <= 2) return 'Grayish brown / Pale leached';
  if (chroma >= 4) return 'Yellowish brown (Well-drained oxidized iron)';
  if (val <= 3) return 'Very dark brown (Humus-rich)';
  return 'Brown (10YR)';
}

const SoilHorizonsMunsellLab: React.FC = () => {
  const [activeH, setActiveH] = useState(2); // E horizon
  const [value, setValue] = useState(3);
  const [chroma, setChroma] = useState(6);
  const h = HORIZONS[activeH];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Layers size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Soil Profile Cutaway &amp; Full 10YR Munsell Chart Page
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Click any horizon (O–R) in the profile or click any chip directly on the 10YR Value × Chroma Munsell grid.
          </div>
        </div>
      </div>

      <div className="visual-lab-split">
        {/* Annotated Soil Profile Cutaway */}
        <div className="visual-canvas-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
            <span>Master Horizons (O–A–E–B–C–R)</span>
            <span className="mono subtle" style={{ fontSize: 11 }}>Depth (cm)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {HORIZONS.map((layer, i) => {
              const selected = i === activeH;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveH(i)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '28px 1fr auto',
                    alignItems: 'center',
                    gap: 8,
                    padding: i === 3 ? '12px 10px' : '7px 10px',
                    borderRadius: 6,
                    background: layer.color,
                    color: layer.textLight ? '#f9f8f5' : '#1b1d1a',
                    border: selected ? '2.5px solid var(--accent-ink)' : '1px solid rgba(0,0,0,0.18)',
                    boxShadow: selected ? '0 0 0 2px var(--accent-soft)' : 'none',
                    textAlign: 'left',
                  }}
                >
                  <span className="mono" style={{ fontWeight: 800, fontSize: 14 }}>{layer.id}</span>
                  <span style={{ fontSize: 12, fontWeight: selected ? 700 : 550 }}>
                    {layer.name.replace(/^[A-Z] Horizon /, '')}
                    {layer.id === 'E' ? ' ↓' : layer.id === 'B' ? ' (gains ↓)' : ''}
                  </span>
                  <span className="mono" style={{ fontSize: 10.5, opacity: 0.88 }}>{layer.depth}</span>
                </button>
              );
            })}
          </div>
          <div className="visual-note" style={{ marginTop: 10 }}>
            <strong>{h.name}:</strong> {h.role}
          </div>
        </div>

        {/* Full Clickable 10YR Munsell Matrix */}
        <div className="visual-canvas-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Munsell 10YR Hue Page</span>
            <span className="mono" style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--accent-ink)' }}>
              10YR {value}/{chroma}
            </span>
          </div>

          {/* 5×5 clickable Munsell chip matrix */}
          <div style={{ display: 'grid', gridTemplateColumns: '34px repeat(5, 1fr)', gap: 5, alignItems: 'center' }}>
            <span className="mono subtle" style={{ fontSize: 9.5 }}>Val↓</span>
            {MUNSELL_CHROMAS.map((ch) => (
              <span key={ch} className="mono subtle" style={{ fontSize: 10, textAlign: 'center' }}>/{ch}</span>
            ))}

            {MUNSELL_VALUES.map((val) => (
              <React.Fragment key={val}>
                <span className="mono subtle" style={{ fontSize: 10.5, fontWeight: 600 }}>{val}/</span>
                {MUNSELL_CHROMAS.map((ch) => {
                  const isCur = val === value && ch === chroma;
                  const sampleTag =
                    val === 4 && ch === 2 ? 'S1' : val === 2 && ch === 1 ? 'S2' : val === 3 && ch === 6 ? 'S3' : '';
                  return (
                    <button
                      key={`${val}-${ch}`}
                      type="button"
                      onClick={() => { setValue(val); setChroma(ch); }}
                      title={`10YR ${val}/${ch}`}
                      style={{
                        height: 28,
                        borderRadius: 5,
                        background: munsell10YRColor(val, ch),
                        border: isCur ? '2.5px solid var(--accent-ink)' : '1px solid rgba(0,0,0,0.2)',
                        color: val <= 3 ? '#fff' : '#1b1d1a',
                        fontSize: 9.5,
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        padding: 0,
                      }}
                    >
                      {sampleTag}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--chart-muted)' }}>
            <span>← Grayer (low Chroma)</span>
            <span>More Iron Oxides (high Chroma) →</span>
          </div>

          <div className="visual-note">
            <strong>10YR {value}/{chroma}</strong> — {munsellChipName(value, chroma)}.
            <div style={{ marginTop: 4, fontSize: 11.5 }}>
              <strong>Practice Q4 Rule:</strong> Hue = type of iron oxide · Chroma = concentration of iron oxide · Value = humus (lower = darker).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 4. SOIL TEXTURE & CONSISTENCE — COMPLETE 12-REGION USDA TEXTURAL TRIANGLE
// =========================================================
function classifyUsdaTexture(sand: number, silt: number, clay: number): string {
  if (clay >= 40) {
    if (silt >= 40) return 'Silty Clay';
    if (sand >= 45) return 'Sandy Clay';
    return 'Clay';
  }
  if (clay >= 27) {
    if (sand >= 45) return 'Sandy Clay Loam';
    if (sand < 20) return 'Silty Clay Loam';
    return 'Clay Loam';
  }
  if (clay >= 20 && sand >= 45) return 'Sandy Clay Loam';
  if (silt >= 80 && clay < 12) return 'Silt';
  if (silt >= 50) return 'Silt Loam';
  if (sand >= 85 && silt + 1.5 * clay < 15) return 'Sand';
  if (sand >= 70 && silt + 2 * clay < 30) return 'Loamy Sand';
  if (sand >= 52 || (clay < 7 && silt < 50 && sand >= 43)) return 'Sandy Loam';
  return 'Loam';
}

const USDA_BOUNDARIES: [number, number, number][][] = [
  [[45, 15, 40], [0, 60, 40]],       // 40% clay
  [[45, 0, 55], [45, 20, 35]],       // Sandy clay left/right divider
  [[80, 0, 20], [52, 28, 20]],       // Sandy clay loam lower edge
  [[20, 40, 40], [20, 53, 27]],      // Clay loam / Silty clay loam
  [[45, 28, 27], [0, 73, 27]],       // 27% clay horizontal
  [[23, 50, 27], [50, 50, 0]],       // 50% silt
  [[8, 80, 12], [20, 80, 0]],        // 80% silt
  [[8, 80, 12], [0, 88, 12]],        // 12% clay cap on silt
  [[52, 28, 20], [43, 50, 7]],       // Sandy loam vs loam
  [[52, 41, 7], [43, 50, 7]],
  [[52, 41, 7], [52, 48, 0]],
  [[85, 15, 0], [90, 0, 10]],        // Sand
  [[70, 30, 0], [85, 0, 15]],        // Loamy sand
  [[0, 40, 60], [20, 40, 40]],       // Silty clay boundary
];

const USDA_LABELS: { text: string; sand: number; silt: number; clay: number }[] = [
  { text: 'Clay', sand: 20, silt: 20, clay: 60 },
  { text: 'Silty Clay', sand: 7, silt: 47, clay: 46 },
  { text: 'Sandy Clay', sand: 52, silt: 6, clay: 42 },
  { text: 'Clay Loam', sand: 32, silt: 34, clay: 34 },
  { text: 'Silty Clay Loam', sand: 10, silt: 56, clay: 34 },
  { text: 'Sandy Clay Loam', sand: 60, silt: 13, clay: 27 },
  { text: 'Loam', sand: 40, silt: 42, clay: 18 },
  { text: 'Silt Loam', sand: 22, silt: 66, clay: 12 },
  { text: 'Silt', sand: 8, silt: 87, clay: 5 },
  { text: 'Sandy Loam', sand: 65, silt: 25, clay: 10 },
  { text: 'Loamy Sand', sand: 82, silt: 13, clay: 5 },
  { text: 'Sand', sand: 92, silt: 5, clay: 3 },
];

const SoilTextureLab: React.FC = () => {
  const [sand, setSand] = useState(20);
  const [clay, setClay] = useState(40);
  const silt = Math.max(0, 100 - sand - clay);

  const handleSand = (nextSand: number) => {
    setSand(nextSand);
    if (nextSand + clay > 100) setClay(100 - nextSand);
  };
  const handleClay = (nextClay: number) => {
    setClay(nextClay);
    if (sand + nextClay > 100) setSand(100 - nextClay);
  };

  const textureClass = classifyUsdaTexture(sand, silt, clay);

  // Full-resolution equilateral triangle coordinates matching Practice Exam Q3
  const top = { x: 210, y: 28 }; // 100% Clay
  const bl = { x: 46, y: 312 };  // 100% Sand
  const br = { x: 374, y: 312 }; // 100% Silt

  const pt = (s: number, si: number, cl: number) => ({
    x: (cl / 100) * top.x + (s / 100) * bl.x + (si / 100) * br.x,
    y: (cl / 100) * top.y + (s / 100) * bl.y + (si / 100) * br.y,
  });

  const p = pt(sand, silt, clay);
  const leftEdge = pt(100 - clay, 0, clay);
  const rightEdge = pt(0, silt, 100 - silt);
  const bottomEdge = pt(sand, 100 - sand, 0);
  const ticks = [10, 20, 30, 40, 50, 60, 70, 80, 90];

  // Allow clicking anywhere inside the triangle to set (sand, clay)!
  const handleTriangleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 420;
    const y = ((e.clientY - rect.top) / rect.height) * 364;
    const det = (bl.y - br.y) * (top.x - br.x) + (br.x - bl.x) * (top.y - br.y);
    const cl = ((bl.y - br.y) * (x - br.x) + (br.x - bl.x) * (y - br.y)) / det;
    const sa = ((br.y - top.y) * (x - br.x) + (top.x - br.x) * (y - br.y)) / det;
    const si = 1 - cl - sa;
    if (cl >= 0 && sa >= 0 && si >= 0) {
      const nextClay = Math.round(cl * 100);
      const nextSand = Math.min(100 - nextClay, Math.round(sa * 100));
      setClay(nextClay);
      setSand(nextSand);
    }
  };

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sliders size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Complete Interactive USDA Soil Textural Triangle &amp; Consistence Lab
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Click anywhere inside the triangle or move the sliders to read all 3 axes (10–90%), 12 USDA classes, water behavior &amp; plasticity.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className="visual-pill" onClick={() => { setSand(20); setClay(40); }}>Practice Q3 Star (20/40/40)</button>
        <button type="button" className="visual-pill" onClick={() => { setSand(65); setClay(12); }}>Sample 2 · Sandy Loam</button>
        <button type="button" className="visual-pill" onClick={() => { setSand(52); setClay(28); }}>Sample 3 · Sandy Clay Loam</button>
        <button type="button" className="visual-pill" onClick={() => { setSand(15); setClay(65); }}>Sample 1 · Clay</button>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg
            viewBox="0 0 420 364"
            width="100%"
            style={{ maxWidth: 420, cursor: 'crosshair' }}
            onClick={handleTriangleClick}
            role="img"
            aria-label="Complete interactive USDA soil textural triangle with all 12 classes and 10 to 90 percent ticks"
          >
            {/* Triangle background */}
            <polygon points={`${top.x},${top.y} ${bl.x},${bl.y} ${br.x},${br.y}`} fill="var(--surface)" stroke="var(--chart-ink)" strokeWidth="1.8" />

            {/* Full 10% grid lines along all 3 axes */}
            {ticks.map((v) => {
              const cL = pt(100 - v, 0, v);
              const cR = pt(0, 100 - v, v);
              const sT = pt(v, 0, 100 - v);
              const sB = pt(v, 100 - v, 0);
              const siT = pt(0, v, 100 - v);
              const siB = pt(100 - v, v, 0);
              return (
                <g key={v} stroke="var(--chart-grid)" strokeWidth="0.85">
                  <line x1={cL.x} y1={cL.y} x2={cR.x} y2={cR.y} />
                  <line x1={sT.x} y1={sT.y} x2={sB.x} y2={sB.y} />
                  <line x1={siT.x} y1={siT.y} x2={siB.x} y2={siB.y} />
                </g>
              );
            })}

            {/* All 14 official USDA textural class boundaries */}
            {USDA_BOUNDARIES.map((seg, i) => {
              const pts = seg.map(([sa, si, cl]) => {
                const c = pt(sa, si, cl);
                return `${c.x.toFixed(1)},${c.y.toFixed(1)}`;
              }).join(' ');
              return <polyline key={i} points={pts} fill="none" stroke="var(--chart-ink)" strokeWidth="1.25" opacity="0.55" />;
            })}

            {/* Angled Tick Marks + Numbers (10..90) on all 3 sides */}
            {ticks.map((t) => {
              const cPt = pt(100 - t, 0, t);    // Left side (% Clay: horizontal ticks)
              const siPt = pt(0, t, 100 - t);   // Right side (% Silt: angled up-right)
              const saPt = pt(t, 100 - t, 0);   // Bottom side (% Sand: angled down-right)
              return (
                <g key={`tk-${t}`} fontFamily="JetBrains Mono, monospace" fontSize="9.5">
                  {/* Clay tick left */}
                  <line x1={cPt.x - 6} y1={cPt.y} x2={cPt.x} y2={cPt.y} stroke="var(--chart-accent)" strokeWidth="1.2" />
                  <text x={cPt.x - 10} y={cPt.y + 3} textAnchor="end" fill="var(--chart-accent)">{t}</text>

                  {/* Silt tick right */}
                  <line x1={siPt.x} y1={siPt.y} x2={siPt.x + 4} y2={siPt.y - 5} stroke="var(--chart-cool)" strokeWidth="1.2" />
                  <text x={siPt.x + 8} y={siPt.y - 2} textAnchor="start" fill="var(--chart-cool)">{t}</text>

                  {/* Sand tick bottom */}
                  <line x1={saPt.x} y1={saPt.y} x2={saPt.x + 4} y2={saPt.y + 6} stroke="var(--chart-warm)" strokeWidth="1.2" />
                  <text x={saPt.x + 4} y={saPt.y + 17} textAnchor="middle" fill="var(--chart-warm)">{t}</text>
                </g>
              );
            })}

            {/* Axis Titles with reading direction arrows */}
            <text x="84" y="160" transform="rotate(-60 84 160)" fill="var(--chart-accent)" fontSize="11" fontWeight="700" textAnchor="middle">
              PERCENT CLAY →
            </text>
            <text x="336" y="160" transform="rotate(60 336 160)" fill="var(--chart-cool)" fontSize="11" fontWeight="700" textAnchor="middle">
              PERCENT SILT →
            </text>
            <text x="210" y="348" fill="var(--chart-warm)" fontSize="11" fontWeight="700" textAnchor="middle">
              ← PERCENT SAND
            </text>

            {/* All 12 USDA Region Labels (highlight active class!) */}
            {USDA_LABELS.map((r) => {
              const rp = pt(r.sand, r.silt, r.clay);
              const isActive = r.text.toLowerCase() === textureClass.toLowerCase();
              return (
                <text
                  key={r.text}
                  x={rp.x}
                  y={rp.y}
                  fill={isActive ? 'var(--chart-accent)' : 'var(--chart-muted)'}
                  fontSize={isActive ? '9.5' : '8.2'}
                  fontWeight={isActive ? '800' : '500'}
                  textAnchor="middle"
                >
                  {r.text}
                </text>
              );
            })}

            {/* Live active 3 axis projections + edge dots */}
            <line x1={p.x} y1={p.y} x2={leftEdge.x} y2={leftEdge.y} stroke="var(--chart-accent)" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx={leftEdge.x} cy={leftEdge.y} r="3.5" fill="var(--chart-accent)" />

            <line x1={p.x} y1={p.y} x2={rightEdge.x} y2={rightEdge.y} stroke="var(--chart-cool)" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx={rightEdge.x} cy={rightEdge.y} r="3.5" fill="var(--chart-cool)" />

            <line x1={p.x} y1={p.y} x2={bottomEdge.x} y2={bottomEdge.y} stroke="var(--chart-warm)" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx={bottomEdge.x} cy={bottomEdge.y} r="3.5" fill="var(--chart-warm)" />

            {/* Active sample marker */}
            <circle cx={p.x} cy={p.y} r="10" fill="var(--accent-soft)" />
            <circle cx={p.x} cy={p.y} r="5.5" fill="var(--chart-accent)" stroke="var(--surface)" strokeWidth="2" />
          </svg>

          <div className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--chart-ink)', marginTop: 4 }}>
            <span style={{ color: 'var(--chart-warm)' }}>{sand}% Sand</span> +{' '}
            <span style={{ color: 'var(--chart-cool)' }}>{silt}% Silt</span> +{' '}
            <span style={{ color: 'var(--chart-accent)' }}>{clay}% Clay</span> = 100%
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 11, justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
            <span className="subtle" style={{ fontSize: 12.5 }}>USDA Textural Class</span>
            <strong style={{ fontSize: 19, color: 'var(--accent-ink)' }}>{textureClass}</strong>
          </div>

          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-warm)' }}>
            % Sand (Permeability): <strong className="mono">{sand}%</strong>
            <input type="range" min={0} max={100} value={sand} onChange={(e) => handleSand(Number(e.target.value))} className="visual-slider" />
          </label>

          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-accent)' }}>
            % Clay (Porosity, Plasticity &amp; Rupture Res.): <strong className="mono">{clay}%</strong>
            <input type="range" min={0} max={100} value={clay} onChange={(e) => handleClay(Number(e.target.value))} className="visual-slider" />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
            {[
              { label: 'Permeability (Sand)', val: sand, color: 'var(--chart-warm)' },
              { label: 'Plant-Available Water (Silt)', val: silt, color: 'var(--chart-cool)' },
              { label: 'Plasticity & Rupture Res. (Clay)', val: clay, color: 'var(--chart-accent)' },
            ].map((bar) => (
              <div key={bar.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 3 }}>
                  <span>{bar.label}</span>
                  <span className="mono">{bar.val}%</span>
                </div>
                <div style={{ height: 7, borderRadius: 99, background: 'var(--surface-2)', overflow: 'hidden' }}>
                  <div style={{ width: `${bar.val}%`, height: '100%', background: bar.color, borderRadius: 99, transition: 'width 120ms ease' }} />
                </div>
              </div>
            ))}
          </div>

          <div className="visual-note">
            <strong>Reading rule:</strong> Follow the angled ticks! Clay = horizontal (left), Silt = down-left (right), Sand = up-left (bottom).
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 5. AERIAL PHOTO INTERPRETATION — Full 8-Point Compass + Sun Arc + Canyon Toggle
// =========================================================
const SUN_TIMES = [
  { label: 'Sunrise', sunDir: 'E', shadowDir: 'W', sunAngle: 90, note: 'Low morning sun in the East casts very long shadows directly West.' },
  { label: 'Mid-Morning', sunDir: 'SE', shadowDir: 'NW', sunAngle: 135, note: 'Graded Lab 8 Q1f Fix: Mid-morning sun is in the SE → shadows fall to the NW (NOT NE!). In Marble Canyon, east rim shades the east canyon wall.' },
  { label: 'Solar Noon', sunDir: 'S', shadowDir: 'N', sunAngle: 180, note: 'In the Northern Hemisphere (mid-latitudes), solar noon sun is due South → shortest shadows point due North.' },
  { label: 'Mid-Afternoon', sunDir: 'SW', shadowDir: 'NE', sunAngle: 225, note: 'Mid-afternoon sun in the SW casts shadows toward the NE.' },
  { label: 'Sunset', sunDir: 'W', shadowDir: 'E', sunAngle: 270, note: 'Low evening sun in the West casts very long shadows directly East.' },
];

const AerialShadowLab: React.FC = () => {
  const [timeIdx, setTimeIdx] = useState(1);
  const [northLeft, setNorthLeft] = useState(false);
  const t = SUN_TIMES[timeIdx];

  const offsetDeg = northLeft ? -90 : 0;
  const toXY = (deg: number, r: number) => {
    const rad = ((deg + offsetDeg - 90) * Math.PI) / 180;
    return { x: 112 + Math.cos(rad) * r, y: 102 + Math.sin(rad) * r };
  };

  const cx = 112;
  const cy = 102;
  const sunPt = toXY(t.sunAngle, 68);
  const shPt = toXY(t.sunAngle + 180, 48);

  const dirs = [
    { label: 'N', deg: 0, main: true },
    { label: 'NE', deg: 45, main: false },
    { label: 'E', deg: 90, main: true },
    { label: 'SE', deg: 135, main: false },
    { label: 'S', deg: 180, main: true },
    { label: 'SW', deg: 225, main: false },
    { label: 'W', deg: 270, main: true },
    { label: 'NW', deg: 315, main: false },
  ];

  // Sun path arc from E (90) through S (180) to W (270)
  const arcPts = [90, 112, 135, 158, 180, 202, 225, 248, 270]
    .map((d) => {
      const pt = toXY(d, 68);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Compass size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Complete 8-Point Northern-Hemisphere Shadow Compass
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Includes the full southern sun-arc path, all 8 compass bearings, and Lab 8’s North-Left photo rotation toggle.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        {SUN_TIMES.map((st, i) => (
          <button key={st.label} type="button" className={`visual-pill ${i === timeIdx ? 'active' : ''}`} onClick={() => setTimeIdx(i)}>
            {st.label}
          </button>
        ))}
        <button type="button" className={`visual-pill ${northLeft ? 'active' : ''}`} onClick={() => setNorthLeft((v) => !v)}>
          <RotateCcw size={11} />
          North: {northLeft ? 'LEFT (Rotated)' : 'TOP'}
        </button>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg viewBox="0 0 224 204" width="224" height="204" role="img" aria-label="8-point sun and shadow compass">
            {/* Outer compass ring */}
            <circle cx={cx} cy={cy} r="68" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r="44" fill="none" stroke="var(--chart-grid)" strokeDasharray="3 3" />

            {/* Crosshairs */}
            <line x1={cx - 68} y1={cy} x2={cx + 68} y2={cy} stroke="var(--chart-grid)" />
            <line x1={cx} y1={cy - 68} x2={cx} y2={cy + 68} stroke="var(--chart-grid)" />

            {/* Southern Sky Sun Path Arc */}
            <polyline fill="none" stroke="var(--chart-warm)" strokeWidth="2" strokeDasharray="4 3" opacity="0.65" points={arcPts} />

            {/* All 8 compass labels */}
            {dirs.map((d) => {
              const lp = toXY(d.deg, 83);
              return (
                <text
                  key={d.label}
                  x={lp.x}
                  y={lp.y + 3.5}
                  textAnchor="middle"
                  fontSize={d.main ? '10.5' : '8.5'}
                  fontWeight={d.label === 'N' ? '800' : d.main ? '700' : '500'}
                  fill={d.label === 'N' ? 'var(--chart-accent)' : 'var(--chart-muted)'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {d.label}
                </text>
              );
            })}

            {/* Sun ray */}
            <line x1={sunPt.x} y1={sunPt.y} x2={cx} y2={cy} stroke="var(--chart-warm)" strokeWidth="1.6" strokeDasharray="3 3" />

            {/* Cast shadow */}
            <line x1={cx} y1={cy} x2={shPt.x} y2={shPt.y} stroke="var(--chart-ink)" strokeWidth="14" strokeLinecap="round" opacity="0.22" />
            <line x1={cx} y1={cy} x2={shPt.x} y2={shPt.y} stroke="var(--chart-accent)" strokeWidth="2.5" strokeLinecap="round" />

            {/* Building footprint */}
            <rect x={cx - 10} y={cy - 10} width="20" height="20" rx="3" fill="var(--surface-2)" stroke="var(--chart-ink)" strokeWidth="1.6" />

            {/* Sun icon */}
            <circle cx={sunPt.x} cy={sunPt.y} r="12" fill="var(--chart-warm)" opacity="0.22" />
            <circle cx={sunPt.x} cy={sunPt.y} r="7.5" fill="var(--chart-warm)" />
          </svg>
          <span className="mono subtle" style={{ fontSize: 11 }}>
            Dashed arc = Northern-Hemisphere southern sun path (E → S → W)
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="card-subtle" style={{ padding: '10px 12px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>Sun Bearing</div>
              <strong className="mono" style={{ fontSize: 17, color: 'var(--chart-warm)' }}>{t.sunDir}</strong>
            </div>
            <div className="card-subtle" style={{ padding: '10px 12px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>Shadow Points</div>
              <strong className="mono" style={{ fontSize: 17, color: 'var(--chart-accent)' }}>{t.shadowDir}</strong>
            </div>
          </div>
          <div className="visual-note">{t.note}</div>
          <div className="subtle" style={{ fontSize: 12 }}>
            <strong>7 Properties:</strong> Size · Shape · Tone · Pattern · Texture · Shadow · Location &amp; Context · <strong>Stereo Overlap:</strong> ~60%.
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 6. GEOLOGIC TIME & RF SCALE — Patterned Lithology + Offset + Scale Sandbox
// =========================================================
const STRAT_STEPS = [
  { n: 1, id: 'C', label: '1. Shale (C) deposited first on bottom — OLDEST (Law of Superposition)' },
  { n: 2, id: 'B', label: '2. Limestone (B) deposited horizontally above C' },
  { n: 3, id: 'A', label: '3. Sandstone (A) deposited on top of B (youngest sedimentary bed)' },
  { n: 4, id: 'D', label: '4. Basalt Dike (D) cuts across C, B, and A → younger than A (Cross-Cutting)' },
  { n: 5, id: 'E', label: '5. Fault (E) offsets C, B, A, AND D → MOST RECENT (youngest feature)' },
];

const GeologicTimeScaleLab: React.FC = () => {
  const [step, setStep] = useState(5);
  const [rf, setRf] = useState<24000 | 40000>(24000);
  const [meas, setMeas] = useState(0.75);

  const groundFt = Math.round((meas * rf) / 12);
  const groundM = Math.round((meas * rf) / 100);
  const faulted = step >= 5;

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Layers size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Stratigraphy Builder (Pre-lab 8 Fig. 1) &amp; RF Scale Sandbox
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Step through geologic history with real rock patterns, fault offset arrows, and both oldest→youngest and youngest→oldest readouts.
          </div>
        </div>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Lithologic Cross-Section (Fig. 1)</span>
            <span className="mono subtle" style={{ fontSize: 11 }}>Step {step}/5</span>
          </div>

          <svg viewBox="0 0 300 144" width="100%" role="img" aria-label="Patterned geologic cross-section with fault offset">
            <defs>
              <pattern id="labShale" width="14" height="7" patternUnits="userSpaceOnUse">
                <line x1="2" y1="3.5" x2="11" y2="3.5" stroke="var(--chart-muted)" strokeWidth="0.9" opacity="0.55" />
              </pattern>
              <pattern id="labLime" width="18" height="12" patternUnits="userSpaceOnUse">
                <path d="M0 6 H18 M9 0 V6 M0 6 V12" fill="none" stroke="var(--chart-muted)" strokeWidth="0.85" opacity="0.5" />
              </pattern>
              <pattern id="labSand" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="0.85" fill="var(--chart-muted)" opacity="0.6" />
                <circle cx="8" cy="7" r="0.85" fill="var(--chart-muted)" opacity="0.6" />
              </pattern>
            </defs>

            {/* Left block */}
            {step >= 1 && (
              <g>
                <polygon points="10,96 168,96 184,132 10,132" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <polygon points="10,96 168,96 184,132 10,132" fill="url(#labShale)" />
                <text x="18" y="118" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">C · Shale</text>
              </g>
            )}
            {step >= 2 && (
              <g>
                <polygon points="10,60 152,60 168,96 10,96" fill="var(--surface-2)" stroke="var(--border-strong)" />
                <polygon points="10,60 152,60 168,96 10,96" fill="url(#labLime)" />
                <text x="18" y="82" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">B · Limestone</text>
              </g>
            )}
            {step >= 3 && (
              <g>
                <polygon points="10,24 136,24 152,60 10,60" fill="var(--surface)" stroke="var(--border-strong)" />
                <polygon points="10,24 136,24 152,60 10,60" fill="url(#labSand)" />
                <text x="18" y="46" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">A · Sandstone</text>
              </g>
            )}

            {/* Right block (shifts down 12px when Fault E activates!) */}
            {step >= 1 && (
              <g transform={faulted ? 'translate(0, 10)' : undefined}>
                <polygon points="168,96 290,96 290,122 180,122" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <polygon points="168,96 290,96 290,122 180,122" fill="url(#labShale)" />
                <text x="266" y="114" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">C</text>
              </g>
            )}
            {step >= 2 && (
              <g transform={faulted ? 'translate(0, 10)' : undefined}>
                <polygon points="152,60 290,60 290,96 168,96" fill="var(--surface-2)" stroke="var(--border-strong)" />
                <polygon points="152,60 290,60 290,96 168,96" fill="url(#labLime)" />
                <text x="266" y="82" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">B</text>
              </g>
            )}
            {step >= 3 && (
              <g transform={faulted ? 'translate(0, 10)' : undefined}>
                <polygon points="136,24 290,24 290,60 152,60" fill="var(--surface)" stroke="var(--border-strong)" />
                <polygon points="136,24 290,24 290,60 152,60" fill="url(#labSand)" />
                <text x="266" y="46" fontSize="10" fontWeight="700" fill="var(--chart-ink)" fontFamily="JetBrains Mono, monospace">A</text>
              </g>
            )}

            {/* Basalt Dike D */}
            {step >= 4 && (
              <g>
                <polygon points="108,132 126,132 152,62 134,62" fill="var(--chart-accent)" stroke="var(--chart-ink)" strokeWidth="1.2" />
                <polygon
                  points={faulted ? '142,72 160,72 180,34 162,34' : '134,62 152,62 168,24 150,24'}
                  fill="var(--chart-accent)"
                  stroke="var(--chart-ink)"
                  strokeWidth="1.2"
                />
                <text x={faulted ? 186 : 174} y="30" fontSize="10" fontWeight="700" fill="var(--chart-accent)" fontFamily="JetBrains Mono, monospace">D · Dike</text>
              </g>
            )}

            {/* Fault E */}
            {faulted && (
              <g>
                <line x1="126" y1="8" x2="188" y2="140" stroke="var(--chart-warm)" strokeWidth="2.5" strokeDasharray="5 3" />
                <text x="116" y="16" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">E · Fault</text>
                <text x="194" y="138" fontSize="8.5" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">↓ down-dropped</text>
              </g>
            )}
          </svg>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {STRAT_STEPS.map((s) => (
              <button key={s.n} type="button" className={`visual-pill ${step === s.n ? 'active' : ''}`} onClick={() => setStep(s.n)}>
                Step {s.n}: {s.id}
              </button>
            ))}
          </div>
          <div className="visual-note" style={{ marginTop: 8 }}>
            <div>{STRAT_STEPS[step - 1].label}</div>
            <div className="mono" style={{ fontSize: 11.5, marginTop: 5 }}>
              Oldest → Youngest: <strong>C, B, A, D, E</strong> &nbsp;|&nbsp; Most recent → Oldest: <strong>E, D, A, B, C</strong>
            </div>
          </div>
        </div>

        {/* RF Scale Width Sandbox */}
        <div className="visual-canvas-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>RF Scale Ground-Width Calculator (Lab 8 Fix)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`visual-pill ${rf === 24000 ? 'active' : ''}`} onClick={() => { setRf(24000); setMeas(0.75); }}>
              1:24,000 Topo (in → ft)
            </button>
            <button type="button" className={`visual-pill ${rf === 40000 ? 'active' : ''}`} onClick={() => { setRf(40000); setMeas(3.0); }}>
              1:40,000 Photo (cm → m)
            </button>
          </div>

          <label style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            Full base-to-base measurement: <strong className="mono">{meas.toFixed(2)} {rf === 24000 ? 'in' : 'cm'}</strong>
            <input
              type="range"
              min={rf === 24000 ? 0.2 : 0.5}
              max={rf === 24000 ? 2.0 : 5.0}
              step={rf === 24000 ? 0.05 : 0.1}
              value={meas}
              onChange={(e) => setMeas(Number(e.target.value))}
              className="visual-slider"
            />
          </label>

          <div className="card-subtle" style={{ padding: '11px 13px' }}>
            <div className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {rf === 24000
                ? `${meas.toFixed(2)} in × 24,000 = ${Math.round(meas * rf).toLocaleString()} in ÷ 12 in/ft`
                : `${meas.toFixed(1)} cm × 40,000 = ${Math.round(meas * rf).toLocaleString()} cm ÷ 100 cm/m`}
            </div>
            <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: 'var(--accent-ink)', marginTop: 4 }}>
              = {rf === 24000 ? `${groundFt.toLocaleString()} ft` : `${groundM.toLocaleString()} m`}
            </div>
          </div>

          <div className="visual-note">
            <strong>Lab 8 Q19 &amp; Q33 Fix:</strong> Check whether the prompt says <em>topographic map</em> (1:24,000) or <em>aerial photo</em>, and measure the full base-to-base width (not just the top contour ring!).
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 7. STREAM DISCHARGE — Full Metric Cross-Section Grid (Q = w · d · v)
// =========================================================
const StreamDischargeLab: React.FC = () => {
  const [Q, setQ] = useState(6.0);
  const [w, setW] = useState(5.0);
  const [d, setD] = useState(2.0);
  const area = w * d;
  const v = Q / area;

  const pxPerM = 20;
  const rectW = Math.min(220, Math.max(40, w * pxPerM));
  const rectH = Math.min(82, Math.max(16, d * 26));
  const rectX = 165 - rectW / 2;
  const rectY = 32;
  const arrowLen = Math.min(72, Math.max(18, v * 38));

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sliders size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Channel Cross-Section (Q = A · v = w · d · v)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Keep discharge Q constant and narrow width (w) or shallow depth (d) to see cross-sectional area A shrink and velocity v surge.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className="visual-pill" onClick={() => { setQ(4.0); setW(3.0); setD(3.0); }}>Practice Q10 (Q=4, W=3, D=3)</button>
        <button type="button" className="visual-pill" onClick={() => { setQ(6.0); setW(5.0); setD(2.0); }}>Quick Check (Q=6, W=5, D=2)</button>
        <button type="button" className="visual-pill" onClick={() => { setQ(6.0); setW(2.5); setD(1.5); }}>Narrow Gorge (Fast Flow)</button>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 330 152" width="100%" role="img" aria-label="Metric stream channel cross-section">
            {/* Ground / riverbanks */}
            <rect x="28" y="32" width="274" height="102" rx="6" fill="var(--chart-surface)" stroke="var(--border-strong)" />

            {/* Left depth scale (0..3 m) */}
            {[0, 1, 2, 3].map((dm) => {
              const y = rectY + dm * 26;
              return (
                <g key={dm}>
                  <line x1="22" y1={y} x2="28" y2={y} stroke="var(--chart-cool)" strokeWidth="1.2" />
                  <text x="19" y={y + 3} textAnchor="end" fontSize="8.5" fill="var(--chart-cool)" fontFamily="JetBrains Mono, monospace">
                    {dm}m
                  </text>
                </g>
              );
            })}

            {/* Water channel cross-section */}
            <rect
              x={rectX}
              y={rectY}
              width={rectW}
              height={rectH}
              fill="var(--chart-cool)"
              opacity="0.26"
              stroke="var(--chart-cool)"
              strokeWidth="1.8"
            />

            {/* Top width dimension arrow */}
            <line x1={rectX} y1="18" x2={rectX + rectW} y2="18" stroke="var(--chart-warm)" strokeWidth="1.5" />
            <line x1={rectX} y1="13" x2={rectX} y2="23" stroke="var(--chart-warm)" strokeWidth="1.5" />
            <line x1={rectX + rectW} y1="13" x2={rectX + rectW} y2="23" stroke="var(--chart-warm)" strokeWidth="1.5" />
            <text x="165" y="13" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">
              width w = {w.toFixed(1)} m
            </text>

            {/* Velocity flow arrow */}
            <line
              x1={165 - arrowLen / 2}
              y1={rectY + rectH / 2}
              x2={165 + arrowLen / 2}
              y2={rectY + rectH / 2}
              stroke="var(--chart-accent)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <polygon
              points={`${165 + arrowLen / 2 + 7},${rectY + rectH / 2} ${165 + arrowLen / 2 - 2},${rectY + rectH / 2 - 5} ${165 + arrowLen / 2 - 2},${rectY + rectH / 2 + 5}`}
              fill="var(--chart-accent)"
            />

            {/* Labels */}
            <text x={rectX + rectW + 6} y={rectY + rectH / 2 + 3} fontSize="8.5" fontWeight="600" fill="var(--chart-cool)" fontFamily="JetBrains Mono, monospace">
              d={d.toFixed(1)}m
            </text>
            <text x="165" y="146" textAnchor="middle" fontSize="9" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
              Area A = w × d = {area.toFixed(2)} m²  ·  Q = {Q.toFixed(1)} m³/s
            </text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-warm)' }}>
            Channel Width (w): <strong className="mono">{w.toFixed(1)} m</strong>
            <input type="range" min={2.0} max={10.0} step={0.5} value={w} onChange={(e) => setW(Number(e.target.value))} className="visual-slider" />
          </label>
          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-cool)' }}>
            Average Depth (d): <strong className="mono">{d.toFixed(1)} m</strong>
            <input type="range" min={0.5} max={3.0} step={0.25} value={d} onChange={(e) => setD(Number(e.target.value))} className="visual-slider" />
          </label>

          <div className="card-subtle" style={{ padding: '11px 13px' }}>
            <div className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              v = Q / (w × d) = {Q.toFixed(1)} / ({w.toFixed(1)} × {d.toFixed(1)})
            </div>
            <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-ink)', marginTop: 4 }}>
              v = {v.toFixed(2)} m/s
            </div>
          </div>

          <div className="visual-note">
            Units check: <span className="mono">m³/s ÷ (m × m) = m/s</span>. Always multiply <span className="mono">(w × d)</span> first on your calculator!
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 8. FLUVIAL LANDFORMS — Full Annotated Plan-View & Valley Cross-Sections
// =========================================================
const FLUVIAL_MODES = [
  {
    id: 'graded',
    label: 'Graded Meander',
    title: 'Graded Stream · Wide Alluvial Floodplain',
    summary: 'Balanced stream power → lateral migration builds a broad floodplain (McIntyre Library on pillars), eroding outside cutbanks (armored with riprap), sandy inside point bars, and cutoff oxbow lakes (Half Moon Lake).',
  },
  {
    id: 'ungraded',
    label: 'Ungraded Canyon',
    title: 'Ungraded Stream · Active Downcutting',
    summary: 'Excess stream power → carves downward into steep V-shaped canyons with NO floodplain (e.g., Colorado River entrenched meanders, Idaho 3L/R).',
  },
  {
    id: 'terrace',
    label: 'Alluvial Terraces',
    title: 'Rejuvenated Stream · Abandoned Floodplains',
    summary: 'When a graded stream gains excess power (rejuvenation), it incises into its former floodplain, leaving stepped flat benches above the river (UWEC upper campus!).',
  },
  {
    id: 'braided',
    label: 'Braided Channel',
    title: 'Braided Stream · Excess Sediment Load',
    summary: 'Forms when sediment supply exceeds stream transport capacity (or discharge drops), splitting flow into intertwining channels around sand/gravel bars (North Platte River).',
  },
];

const FluvialLandformsLab: React.FC = () => {
  const [modeIdx, setModeIdx] = useState(0);
  const m = FLUVIAL_MODES[modeIdx];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Complete Fluvial Regime &amp; UWEC Campus Landform Diagrams
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Switch between all 4 Lab 9 fluvial regimes with full landform, tone, and UWEC campus annotations.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        {FLUVIAL_MODES.map((item, i) => (
          <button key={item.id} type="button" className={`visual-pill ${i === modeIdx ? 'active' : ''}`} onClick={() => setModeIdx(i)}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 340 156" width="100%" role="img" aria-label={m.title}>
            {m.id === 'graded' && (
              <g>
                <rect x="4" y="4" width="332" height="148" fill="var(--surface)" stroke="var(--border-strong)" rx="6" />
                <text x="14" y="19" fontSize="8" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">PLAN VIEW · FLOW →</text>
                {/* Cutoff oxbow */}
                <path d="M 218 38 C 248 22, 282 38, 262 62" fill="none" stroke="var(--chart-ink)" strokeWidth="10" strokeLinecap="round" opacity="0.55" />
                <text x="272" y="25" textAnchor="end" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Oxbow Lake</text>
                <text x="272" y="35" textAnchor="end" fontSize="7.5" fill="var(--chart-muted)">(Dark / still water · Half Moon)</text>
                {/* Active meandering channel */}
                <path d="M 14 104 C 74 34, 134 34, 174 84 C 212 128, 272 128, 326 68" fill="none" stroke="var(--chart-cool)" strokeWidth="16" strokeLinecap="round" opacity="0.6" />
                {/* Point bar */}
                <ellipse cx="106" cy="70" rx="18" ry="10" fill="var(--chart-warm)" opacity="0.5" />
                <text x="106" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-warm)">Point Bar</text>
                <text x="106" y="102" textAnchor="middle" fontSize="7.5" fill="var(--chart-muted)">(Inside · Deposition)</text>
                {/* Cutbank callout */}
                <text x="74" y="34" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--err)">Cutbank (Outside · Erosion / Riprap)</text>
                <text x="170" y="142" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">
                  Active river = lighter gray tone (high suspended sediment) · Wide flat floodplain
                </text>
              </g>
            )}
            {m.id === 'ungraded' && (
              <g>
                <rect x="4" y="4" width="332" height="148" fill="var(--surface)" stroke="var(--border-strong)" rx="6" />
                <text x="14" y="19" fontSize="8" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">VALLEY CROSS-SECTION</text>
                <path d="M 6 38 L 112 38 L 154 114 L 186 114 L 228 38 L 334 38 L 334 150 L 6 150 Z" fill="var(--chart-surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
                <rect x="154" y="104" width="32" height="11" fill="var(--chart-cool)" opacity="0.7" />
                <line x1="170" y1="54" x2="170" y2="92" stroke="var(--chart-warm)" strokeWidth="2.6" />
                <polygon points="170,99 164,89 176,89" fill="var(--chart-warm)" />
                <text x="170" y="46" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-warm)">Excess Power → Vertical Downcutting</text>
                <text x="58" y="32" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Canyon Rim</text>
                <text x="282" y="32" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Canyon Rim</text>
                <text x="170" y="138" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-ink)">Steep V-Shaped Valley · NO Floodplain</text>
              </g>
            )}
            {m.id === 'terrace' && (
              <g>
                <rect x="4" y="4" width="332" height="148" fill="var(--surface)" stroke="var(--border-strong)" rx="6" />
                <text x="14" y="19" fontSize="8" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">VALLEY CROSS-SECTION (REJUVENATED)</text>
                <path d="M 6 36 L 76 36 L 92 70 L 140 70 L 154 112 L 186 112 L 200 70 L 248 70 L 264 36 L 334 36 L 334 150 L 6 150 Z" fill="var(--chart-surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
                <rect x="155" y="102" width="30" height="10" fill="var(--chart-cool)" opacity="0.7" />
                <text x="42" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-accent)">Upper Terrace</text>
                <text x="116" y="64" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-warm)">Lower Terrace</text>
                <text x="224" y="64" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-warm)">Abandoned Floodplain</text>
                <text x="298" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-accent)">UWEC Upper Campus</text>
                <text x="170" y="138" textAnchor="middle" fontSize="8.2" fill="var(--chart-muted)">Stream rejuvenation downcuts into old floodplain → stepped benches</text>
              </g>
            )}
            {m.id === 'braided' && (
              <g>
                <rect x="4" y="4" width="332" height="148" fill="var(--surface)" stroke="var(--border-strong)" rx="6" />
                <text x="14" y="19" fontSize="8" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">PLAN VIEW · FLOW →</text>
                <path d="M 14 78 C 72 40, 126 106, 180 54 C 234 24, 276 104, 326 70" fill="none" stroke="var(--chart-cool)" strokeWidth="8" opacity="0.65" />
                <path d="M 14 84 C 82 114, 136 44, 198 92 C 250 116, 286 44, 326 78" fill="none" stroke="var(--chart-cool)" strokeWidth="7" opacity="0.65" />
                <ellipse cx="108" cy="76" rx="26" ry="10" fill="var(--chart-warm)" opacity="0.58" stroke="var(--chart-warm)" />
                <ellipse cx="222" cy="72" rx="28" ry="11" fill="var(--chart-warm)" opacity="0.58" stroke="var(--chart-warm)" />
                <text x="108" y="79" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-ink)">Sand/Gravel Bar</text>
                <text x="222" y="75" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-ink)">Sediment Bar</text>
                <text x="170" y="138" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-warm)">Excess Sediment Load → Channels Divide &amp; Rejoin</text>
              </g>
            )}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
          <strong style={{ fontSize: 15.5, color: 'var(--accent-ink)' }}>{m.title}</strong>
          <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>{m.summary}</p>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 9. FLOOD FREQUENCY — Full Chippewa River at Durand Log-Scale Curve (Graph 1)
// =========================================================
const DURAND_POINTS = [
  { ri: 1.75, q: 42000, label: 'Durand Flood (42k)' },
  { ri: 2.33, q: 48380, label: 'Mean Annual (2.33 yr)' },
  { ri: 15.5, q: 82600, label: '2023 (82.6k)' },
  { ri: 97, q: 123000, label: '1967 Max (123k)' },
];

const FloodFrequencyLab: React.FC = () => {
  const [ri, setRi] = useState(2.33);
  const pctP = (1 / ri) * 100;
  const in20 = 20 / ri;
  // Best-fit Durand curve: Q(cfs) ≈ 33,200 + 44,800 * log10(RI)
  const qOfRi = (r: number) => 33200 + 44800 * Math.log10(Math.max(1.01, r));
  const estQ = Math.round(qOfRi(ri) / 500) * 500;

  const x0 = 48;
  const x1 = 356;
  const yTop = 20;
  const yBot = 152;
  const xOf = (r: number) => x0 + (Math.log10(Math.max(1.01, r)) / 2) * (x1 - x0);
  const yOfQ = (q: number) => yBot - ((q - 20000) / 120000) * (yBot - yTop);

  const qTicks = [20000, 40000, 60000, 80000, 100000, 120000, 140000];
  const riTicks = [1, 2, 5, 10, 20, 50, 100];

  const curX = xOf(ri);
  const curY = yOfQ(qOfRi(ri));

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sliders size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Chippewa River at Durand — Annual Flood Frequency Curve (Graph 1)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Full log-scale Recurrence Interval vs. Peak Discharge (cfs) plot with actual Lab 9 Table 1 landmarks (1929–2024, n = 96 yrs).
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className="visual-pill" onClick={() => setRi(1.75)}>Durand Flood (1.75 yr)</button>
        <button type="button" className="visual-pill" onClick={() => setRi(2.33)}>Mean Annual (2.33 yr)</button>
        <button type="button" className="visual-pill" onClick={() => setRi(15.5)}>2023 Flood (15.5 yr)</button>
        <button type="button" className="visual-pill" onClick={() => setRi(33)}>95,000 cfs (33 yr)</button>
        <button type="button" className="visual-pill" onClick={() => setRi(97)}>1967 Max (97 yr)</button>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 374 182" width="100%" role="img" aria-label="Chippewa River at Durand Annual Flood Frequency Curve">
            {/* Horizontal Q grid lines & y ticks */}
            {qTicks.map((qt) => {
              const y = yOfQ(qt);
              return (
                <g key={qt}>
                  <line x1={x0} y1={y} x2={x1} y2={y} stroke="var(--chart-grid)" strokeWidth="0.85" />
                  <text x={x0 - 6} y={y + 3} textAnchor="end" fontSize="8" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
                    {qt / 1000}k
                  </text>
                </g>
              );
            })}

            {/* Vertical log RI grid lines & x ticks */}
            {riTicks.map((rt) => {
              const x = xOf(rt);
              return (
                <g key={rt}>
                  <line x1={x} y1={yTop} x2={x} y2={yBot} stroke="var(--chart-grid)" strokeWidth="0.85" />
                  <text x={x} y={yBot + 12} textAnchor="middle" fontSize="8.5" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">
                    {rt}
                  </text>
                </g>
              );
            })}

            {/* Axes & Titles */}
            <line x1={x0} y1={yTop} x2={x0} y2={yBot} stroke="var(--border-strong)" strokeWidth="1.2" />
            <line x1={x0} y1={yBot} x2={x1} y2={yBot} stroke="var(--border-strong)" strokeWidth="1.2" />
            <text x="8" y="13" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Peak Discharge Q (cfs)</text>
            <text x={(x0 + x1) / 2} y="177" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">
              Recurrence Interval RI (years · log scale)
            </text>

            {/* Best-fit flood frequency line */}
            <line x1={xOf(1.05)} y1={yOfQ(qOfRi(1.05))} x2={xOf(100)} y2={yOfQ(qOfRi(100))} stroke="var(--chart-cool)" strokeWidth="2.3" />

            {/* Lab 9 historical landmark dots (staggered above/below curve to avoid any overlap) */}
            {DURAND_POINTS.map((dp) => {
              const px = xOf(dp.ri);
              const py = yOfQ(dp.q);
              const placeLeft = dp.ri > 40 || dp.ri === 15.5;
              const dy = dp.ri === 1.75 ? -8 : dp.ri === 2.33 ? 13 : dp.ri === 15.5 ? -8 : 13;
              return (
                <g key={dp.label}>
                  <circle cx={px} cy={py} r="3.2" fill="var(--chart-warm)" stroke="var(--surface)" strokeWidth="1" />
                  <text
                    x={placeLeft ? px - 6 : px + 6}
                    y={py + dy}
                    textAnchor={placeLeft ? 'end' : 'start'}
                    fontSize="7.4"
                    fontWeight="600"
                    fill="var(--chart-warm)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {dp.label}
                  </text>
                </g>
              );
            })}

            {/* Active interactive crosshairs */}
            <line x1={curX} y1={curY} x2={curX} y2={yBot} stroke="var(--chart-accent)" strokeWidth="1.6" strokeDasharray="3 2" />
            <line x1={x0} y1={curY} x2={curX} y2={curY} stroke="var(--chart-accent)" strokeWidth="1.6" strokeDasharray="3 2" />
            <circle cx={curX} cy={curY} r="5.5" fill="var(--chart-accent)" stroke="var(--surface)" strokeWidth="1.8" />
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <label style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            Recurrence Interval (RI): <strong className="mono">{ri.toFixed(2)} years</strong>
            <input type="range" min={1.2} max={100} step={0.1} value={ri} onChange={(e) => setRi(Number(e.target.value))} className="visual-slider" />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="card-subtle" style={{ padding: '9px 11px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>%P = (1/RI)×100</div>
              <strong className="mono" style={{ fontSize: 16, color: 'var(--accent-ink)' }}>{pctP.toFixed(2)}%</strong>
            </div>
            <div className="card-subtle" style={{ padding: '9px 11px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>Expected in 20 yrs</div>
              <strong className="mono" style={{ fontSize: 16, color: 'var(--chart-warm)' }}>{in20.toFixed(1)}×</strong>
            </div>
          </div>

          <div className="visual-note mono" style={{ fontSize: 12 }}>
            Est. Peak Q ≈ <strong>{estQ.toLocaleString()} cfs</strong> · Formula: RI = (n+1)/m · Mean Annual RI = 2.33 yrs
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 10. SLOPE (% & °) & KNICKPOINTS — Full Slope Ramp + Longitudinal Profile SVG
// =========================================================
const SlopeKnickpointLab: React.FC = () => {
  const [rise, setRise] = useState(50);
  const [run, setRun] = useState(500);
  const ratio = rise / Math.max(1, run);
  const pct = ratio * 100;
  const deg = (Math.atan(ratio) * 180) / Math.PI;
  const rad = Math.atan(ratio);

  const clampedDeg = Math.min(68, Math.max(5, deg));
  const basePx = 176;
  const topY = Math.max(24, 114 - Math.tan((clampedDeg * Math.PI) / 180) * 100);

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sliders size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Slope Ramp (% vs. °) &amp; Stream Longitudinal Profile
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Test % slope vs. ° slope with identical rise/run units and inspect (k)nickpoint &amp; base level from Nov 24 Slides 80–91.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className="visual-pill" onClick={() => { setRise(50); setRun(500); }}>Priory Rd (50/500 → 10%)</button>
        <button type="button" className="visual-pill" onClick={() => { setRise(100); setRun(100); }}>DEG Sanity Check (100/100 → 45°)</button>
        <button type="button" className="visual-pill" onClick={() => { setRise(250); setRun(1000); }}>Ski Run (25%)</button>
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Right-triangle slope ramp with 90° marker */}
          <svg viewBox="0 0 290 134" width="100%" role="img" aria-label="Right triangle slope diagram">
            <text x="8" y="13" fontSize="8.5" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">SLOPE TRIANGLE (SAME UNITS)</text>
            <polygon
              points={`34,114 ${34 + basePx},114 ${34 + basePx},${topY.toFixed(1)}`}
              fill="var(--accent-soft)"
              stroke="var(--chart-accent)"
              strokeWidth="2"
            />
            {/* 90° right-angle box */}
            <rect x={34 + basePx - 11} y="103" width="11" height="11" fill="none" stroke="var(--chart-muted)" strokeWidth="1.2" />
            {/* Angle label */}
            <text x="64" y="106" fontSize="11" fontWeight="700" fill="var(--chart-accent)" fontFamily="JetBrains Mono, monospace">
              θ = {deg.toFixed(1)}°
            </text>
            {/* Run & Rise dimensions */}
            <text x={34 + basePx / 2} y="128" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--chart-cool)" fontFamily="JetBrains Mono, monospace">
              RUN = {run} ft
            </text>
            <text x={34 + basePx + 7} y={(114 + topY) / 2 + 3} fontSize="9.5" fontWeight="600" fill="var(--chart-warm)" fontFamily="JetBrains Mono, monospace">
              RISE={rise} ft
            </text>
          </svg>

          {/* Stream Longitudinal Profile with Knickpoint & Base Level */}
          <svg viewBox="0 0 290 96" width="100%" role="img" aria-label="Stream longitudinal profile with knickpoint and base level">
            <rect x="2" y="2" width="286" height="92" rx="6" fill="var(--surface)" stroke="var(--border)" />
            <text x="10" y="15" fontSize="8" fontWeight="700" fill="var(--chart-muted)" fontFamily="JetBrains Mono, monospace">STREAM LONGITUDINAL PROFILE (NOV 24 SLIDES 85 &amp; 91)</text>
            {/* Profile curve with abrupt knickpoint drop */}
            <path d="M 16 26 Q 76 44, 126 48 L 140 66 Q 198 76, 266 78" fill="none" stroke="var(--chart-cool)" strokeWidth="2.4" />
            {/* Knickpoint callout */}
            <circle cx="133" cy="57" r="4.5" fill="var(--chart-warm)" stroke="var(--surface)" strokeWidth="1.4" />
            <text x="142" y="45" fontSize="8.5" fontWeight="700" fill="var(--chart-warm)">(K)nickpoint</text>
            <text x="142" y="55" fontSize="7.5" fill="var(--chart-muted)">Abrupt gradient drop (rapids/falls)</text>
            {/* Base level dashed line */}
            <line x1="16" y1="80" x2="274" y2="80" stroke="var(--chart-accent)" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="145" y="90" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="var(--chart-accent)">Base Level (Sea Level)</text>
            <text x="16" y="90" fontSize="7.3" fill="var(--chart-muted)">Source</text>
            <text x="274" y="90" textAnchor="end" fontSize="7.3" fill="var(--chart-muted)">Outlet</text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-warm)' }}>
            Rise (vertical change): <strong className="mono">{rise} ft</strong>
            <input type="range" min={10} max={500} step={10} value={rise} onChange={(e) => setRise(Number(e.target.value))} className="visual-slider" />
          </label>
          <label style={{ fontSize: 12.5, fontWeight: 550, color: 'var(--chart-cool)' }}>
            Run (horizontal distance, same units): <strong className="mono">{run} ft</strong>
            <input type="range" min={100} max={1000} step={50} value={run} onChange={(e) => setRun(Number(e.target.value))} className="visual-slider" />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="card-subtle" style={{ padding: '9px 11px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>% Slope</div>
              <strong className="mono" style={{ fontSize: 18, color: 'var(--accent-ink)' }}>{pct.toFixed(1)}%</strong>
            </div>
            <div className="card-subtle" style={{ padding: '9px 11px' }}>
              <div className="eyebrow" style={{ marginBottom: 2 }}>° Slope (DEG)</div>
              <strong className="mono" style={{ fontSize: 18, color: 'var(--chart-warm)' }}>{deg.toFixed(1)}°</strong>
            </div>
          </div>

          <div className="visual-note mono" style={{ fontSize: 11.5 }}>
            % = ({rise}/{run})×100 = {pct.toFixed(1)}% · ° = invtan({ratio.toFixed(3)}) = {deg.toFixed(1)}°
            <div style={{ marginTop: 4, color: 'var(--err)' }}>
              RADIANS trap: invtan({ratio.toFixed(3)}) gives {rad.toFixed(3)} rad (wrong!).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LessonVisualLab: React.FC<LessonVisualLabProps> = ({
  topicId,
  onOpenCitation,
  compact = false,
  essayMode = false,
}) => {
  switch (topicId) {
    case 'koppen-classification':
      return <KoppenGuidedWalkthrough onOpenCitation={onOpenCitation} compact={compact} essayMode={essayMode} />;
    case 'climate-biomes':
      return <ClimateBiomesLab />;
    case 'soil-horizons-color':
      return <SoilHorizonsMunsellLab />;
    case 'soil-texture-consistence':
      return <SoilTextureLab />;
    case 'aerial-photo-interpretation':
      return <AerialShadowLab />;
    case 'geologic-time-hazards':
      return <GeologicTimeScaleLab />;
    case 'stream-discharge':
      return <StreamDischargeLab />;
    case 'fluvial-landforms':
      return <FluvialLandformsLab />;
    case 'flood-frequency':
      return <FloodFrequencyLab />;
    case 'slope-gradient-knickpoints':
      return <SlopeKnickpointLab />;
    default:
      return null;
  }
};
