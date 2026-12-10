import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { LessonVisualLab } from './LessonVisualLab';
import { RealPhotos, REAL } from './RealPhotos';
import { computeEarthquakeScaleRatio, computeEroiAndNetEnergy } from '../data/courseRegistry';

// =========================================================
// 1. GEOG 104 LEC 3 — Plate Boundaries & Paleomagnetism
// =========================================================
const PlateBoundariesLab: React.FC = () => {
  const [mode, setMode] = useState<'divergent' | 'subduction' | 'collision' | 'transform'>('subduction');

  const META = {
    divergent: {
      title: 'Divergent (Spreading Ridge) · Tension',
      fault: 'Normal faults',
      hazards: 'Shallow quakes · Effusive basalt lava · Symmetric magnetic stripes',
      example: 'Mid-Atlantic Ridge, East African Rift',
    },
    subduction: {
      title: 'Ocean–Continent Convergent (Subduction) · Compression',
      fault: 'Reverse / Megathrust faults',
      hazards: 'Deep-to-shallow quakes · Tsunamis · Explosive volcanic arc (Ring of Fire)',
      example: 'Cascades (Mt. St. Helens), Andes, Japan',
    },
    collision: {
      title: 'Continent–Continent Collision · Compression',
      fault: 'Thrust faults & tight folds',
      hazards: 'Towering mountains · Strong quakes · Almost NO active volcanoes',
      example: 'Himalayas (India colliding with Eurasia)',
    },
    transform: {
      title: 'Transform (Lateral Shear) · Shear Stress',
      fault: 'Strike-slip faults',
      hazards: 'Frequent shallow destructive quakes · NO volcanic arc · NO crust created',
      example: 'San Andreas Fault (California)',
    },
  }[mode];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Interactive Plate Boundary &amp; Stress Explorer (Ch. 11–12)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Switch boundaries to compare lithosphere motion, rock stress, fault type, and volcanism.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        {(
          [
            ['divergent', 'Divergent (Ridge)'],
            ['subduction', 'Ocean–Cont. Subduction'],
            ['collision', 'Cont.–Cont. Collision'],
            ['transform', 'Transform (Strike-Slip)'],
          ] as const
        ).map(([id, lbl]) => (
          <button key={id} type="button" className={`visual-pill ${mode === id ? 'active' : ''}`} onClick={() => setMode(id)}>
            {lbl}
          </button>
        ))}
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 360 175" width="100%" role="img" aria-label={META.title}>
            <rect x="4" y="4" width="352" height="167" rx="8" fill="var(--surface)" stroke="var(--border)" />
            {mode === 'divergent' && (
              <g>
                <rect x="8" y="42" width="344" height="32" fill="var(--chart-cool)" opacity="0.16" />
                {/* Symmetric paleomagnetic stripes */}
                {[
                  [68, 22, 0.3], [90, 22, 0.7], [112, 22, 0.3], [134, 22, 0.85], [156, 20, 0.95],
                  [184, 20, 0.95], [204, 22, 0.85], [226, 22, 0.3], [248, 22, 0.7], [270, 22, 0.3],
                ].map(([x, w, op], idx) => (
                  <rect key={idx} x={x} y="74" width={w} height="28" fill="var(--chart-accent)" opacity={op} />
                ))}
                <polygon points="180,74 166,148 194,148" fill="var(--chart-warm)" opacity="0.7" />
                <text x="180" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--chart-warm)">Rising Magma (Age = 0 Ma)</text>
                <text x="90" y="64" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-ink)">← Older Crust</text>
                <text x="270" y="64" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--chart-ink)">Older Crust →</text>
                <text x="180" y="122" textAnchor="middle" fontSize="8.5" fill="var(--chart-ink)">Symmetric Paleomagnetic Stripes</text>
                <text x="180" y="160" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Asthenosphere Mantle Convection (Tensional Stress)</text>
              </g>
            )}
            {mode === 'subduction' && (
              <g>
                <rect x="8" y="54" width="160" height="22" fill="var(--chart-cool)" opacity="0.2" />
                <path d="M 8 76 L 154 76 L 236 154 L 210 154 L 140 94 L 8 94 Z" fill="var(--chart-cool)" opacity="0.7" />
                <path d="M 164 62 L 352 62 L 352 106 L 178 106 Z" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                {/* Volcanic arc */}
                <polygon points="240,62 258,28 276,62" fill="var(--chart-warm)" opacity="0.75" />
                <line x1="258" y1="62" x2="215" y2="122" stroke="var(--chart-warm)" strokeWidth="2.5" strokeDasharray="3 3" />
                <text x="82" y="48" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-cool)">Dense Oceanic Plate →</text>
                <text x="158" y="50" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--err)">Trench</text>
                <text x="258" y="22" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-warm)">Explosive Volcanic Arc</text>
                <text x="280" y="90" textAnchor="middle" fontSize="8.5" fill="var(--chart-ink)">Buoyant Continental Plate</text>
                <text x="180" y="164" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Water released from sinking slab melts mantle → Ring of Fire</text>
              </g>
            )}
            {mode === 'collision' && (
              <g>
                <path d="M 8 82 L 130 82 L 160 40 L 185 24 L 210 44 L 236 82 L 352 82 L 352 132 L 8 132 Z" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <path d="M 140 82 Q 185 42 228 82" fill="none" stroke="var(--chart-accent)" strokeWidth="2" />
                <path d="M 152 96 Q 185 60 218 96" fill="none" stroke="var(--chart-accent)" strokeWidth="2" />
                <text x="72" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Continental Plate →</text>
                <text x="290" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">← Continental Plate</text>
                <text x="185" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-accent)">Folded Mountains (Himalayas)</text>
                <text x="180" y="156" textAnchor="middle" fontSize="8.5" fill="var(--chart-muted)">Neither buoyant continent subducts → NO volcanic arc!</text>
              </g>
            )}
            {mode === 'transform' && (
              <g>
                <text x="180" y="22" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-muted)">MAP (PLAN) VIEW — LATERAL SLIDING</text>
                <rect x="26" y="34" width="308" height="48" rx="4" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <rect x="26" y="88" width="308" height="48" rx="4" fill="var(--chart-cool)" opacity="0.2" stroke="var(--border-strong)" />
                <line x1="20" y1="85" x2="340" y2="85" stroke="var(--err)" strokeWidth="3" />
                <text x="180" y="63" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--chart-ink)">Plate A sliding → → →</text>
                <text x="180" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--chart-cool)">← ← ← Plate B sliding</text>
                <text x="180" y="158" textAnchor="middle" fontSize="8.5" fill="var(--err)">Strike-slip shear (San Andreas) · Shallow quakes · No volcanoes</text>
              </g>
            )}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <strong style={{ fontSize: 15, color: 'var(--accent-ink)' }}>{META.title}</strong>
          <div style={{ fontSize: 13.5 }}><strong>Dominant Faults:</strong> <span className="muted">{META.fault}</span></div>
          <div style={{ fontSize: 13.5 }}><strong>Landforms &amp; Hazards:</strong> <span className="muted">{META.hazards}</span></div>
          <div style={{ fontSize: 13.5 }}><strong>Real Examples:</strong> <span className="muted">{META.example}</span></div>
        </div>
      </div>
      <RealPhotos photos={REAL[mode]} />
    </div>
  );
};

// =========================================================
// 2. GEOG 104 LEC 3 — Logarithmic Earthquake Magnitude Scale
// =========================================================
const EarthquakeMagnitudeLab: React.FC = () => {
  const [magA, setMagA] = useState(6.0);
  const [magB, setMagB] = useState(8.0);
  const { deltaMag, amplitudeRatio, energyRatio } = computeEarthquakeScaleRatio(Math.min(magA, magB), Math.max(magA, magB));

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Logarithmic Earthquake Energy &amp; Amplitude Calculator (Nov 19 · Slide 40)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Compare any two magnitudes to see why +1.0 = 10× amplitude and ~31.6× energy (+2.0 ≈ 1,000× energy!).
          </div>
        </div>
      </div>

      <div className="review-two-col" style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Smaller Earthquake (M)</span>
            <strong className="mono" style={{ color: 'var(--chart-cool)' }}>M {magA.toFixed(1)}</strong>
          </div>
          <input type="range" className="visual-slider" min={4} max={8} step={0.5} value={magA} onChange={(e) => setMagA(parseFloat(e.target.value))} />
        </label>

        <label style={{ fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Larger Earthquake (M)</span>
            <strong className="mono" style={{ color: 'var(--chart-warm)' }}>M {magB.toFixed(1)}</strong>
          </div>
          <input type="range" className="visual-slider" min={5} max={9.5} step={0.5} value={magB} onChange={(e) => setMagB(parseFloat(e.target.value))} />
        </label>
      </div>

      <div className="koppen-compare-cards">
        <div className="koppen-metric-card cool">
          <div className="subtle" style={{ fontSize: 12 }}>Wave Amplitude Multiplier (10^ΔM)</div>
          <div className="koppen-big-num mono">{amplitudeRatio.toLocaleString()}×</div>
          <div className="subtle" style={{ fontSize: 12 }}>ΔM = {deltaMag.toFixed(1)} magnitude steps</div>
        </div>
        <div className="koppen-metric-card warm">
          <div className="subtle" style={{ fontSize: 12 }}>Total Energy Released Multiplier (~31.6^ΔM)</div>
          <div className="koppen-big-num mono">~{energyRatio.toLocaleString()}×</div>
          <div className="subtle" style={{ fontSize: 12 }}>2011 Japan M9.0 vs M6.0 = ~31,600× energy!</div>
        </div>
      </div>
      <RealPhotos photos={REAL.quakes} />
    </div>
  );
};

// =========================================================
// 3. GEOG 104 LEC 3 — Alpine Erosion vs. Glacial Deposition Explorer
// =========================================================
const GlacialLandformsLab: React.FC = () => {
  const [view, setView] = useState<'erosion' | 'deposition'>('erosion');
  const [selectedFeature, setSelectedFeature] = useState(0);

  const EROSION_FEATURES = [
    { name: 'Cirque & Tarn', desc: 'Bowl-shaped amphitheater carved at the glacier head (cirque); lake left inside after melting = tarn (Upper Thornton Lake, Dec 8 Slide 58).' },
    { name: 'Arête & Horn', desc: 'Arête = razor-sharp ridge between two cirques; Horn = pyramidal peak carved by 3+ cirques (e.g., Matterhorn).' },
    { name: 'U-Shaped Trough & Hanging Valley', desc: 'Main glacier scours a broad U-shaped valley; smaller tributary valley left perched high above it forms a waterfall (Yosemite, Dec 8 Slide 53).' },
    { name: 'Abrasion (Striae) & Plucking', desc: 'Abrasion sandpapers bedrock into grooves (striae) and rock flour; Plucking rips bedrock blocks loose (Dec 8 Slide 25).' },
  ];

  const DEPOSITION_FEATURES = [
    { name: 'Till (Unsorted Ice-Contact)', desc: 'Clay, sand, gravel, and boulders dropped directly by melting ice — completely UNSORTED (Dec 8 Slide 91).' },
    { name: 'Outwash (Sorted Meltwater)', desc: 'Running meltwater streams sort glacial sediment cleanly by size into stratified sand & gravel layers.' },
    { name: 'Terminal vs. Recessional Moraine', desc: 'Terminal = ridge at glacier’s FARTHEST advance; Recessional = ridges left behind during pauses in retreat (Dec 8 Slide 96).' },
    { name: 'Lateral, Medial & Ground Moraine', desc: 'Lateral = valley edges; Medial = center stripe where 2 glaciers merge; Ground = rolling till blanket (Driftless Area lacks all drift!).' },
  ];

  const list = view === 'erosion' ? EROSION_FEATURES : DEPOSITION_FEATURES;
  const active = list[selectedFeature % list.length];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Glacial Erosion &amp; Deposition Explorer (Ch. 17 · Dec 3 &amp; Dec 8)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Compare alpine erosional landforms against unsorted till, sorted outwash, and moraines.
          </div>
        </div>
        <div className="depth-control">
          <button type="button" className={`depth-btn ${view === 'erosion' ? 'active' : ''}`} onClick={() => { setView('erosion'); setSelectedFeature(0); }}>
            Erosion (Alpine)
          </button>
          <button type="button" className={`depth-btn ${view === 'deposition' ? 'active' : ''}`} onClick={() => { setView('deposition'); setSelectedFeature(0); }}>
            Deposition &amp; Moraines
          </button>
        </div>
      </div>

      <div className="visual-pill-row">
        {list.map((f, i) => (
          <button key={f.name} type="button" className={`visual-pill ${i === selectedFeature % list.length ? 'active' : ''}`} onClick={() => setSelectedFeature(i)}>
            {f.name}
          </button>
        ))}
      </div>

      <div className="visual-lab-split">
        <div className="visual-canvas-box">
          <svg viewBox="0 0 360 165" width="100%" role="img" aria-label={active.name}>
            <rect x="4" y="4" width="352" height="157" rx="8" fill="var(--surface)" stroke="var(--border)" />
            {view === 'erosion' ? (
              <g>
                {/* Alpine peak (Horn), Cirque bowl, U-shaped trough, Hanging valley */}
                <path d="M 14 140 L 72 34 L 118 96 L 160 22 L 210 92 L 258 58 L 346 140 Z" fill="var(--chart-surface)" stroke="var(--border-strong)" strokeWidth="1.4" />
                <ellipse cx="118" cy="100" rx="22" ry="8" fill="var(--chart-cool)" opacity="0.7" />
                <path d="M 192 94 Q 230 144 274 94" fill="var(--chart-bg)" stroke="var(--chart-accent)" strokeWidth="2.2" />
                <text x="160" y="18" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Horn</text>
                <text x="72" y="28" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-warm)">Arête</text>
                <text x="118" y="122" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-cool)">Cirque + Tarn</text>
                <text x="233" y="140" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-accent)">U-Shaped Trough</text>
                <text x="296" y="70" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--chart-warm)">Hanging Valley</text>
              </g>
            ) : (
              <g>
                {/* Unsorted Till vs Sorted Outwash side-by-side */}
                <rect x="16" y="24" width="152" height="112" rx="6" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <circle cx="48" cy="52" r="11" fill="var(--chart-warm)" opacity="0.7" />
                <circle cx="96" cy="84" r="15" fill="var(--chart-warm)" opacity="0.6" />
                <circle cx="136" cy="48" r="6" fill="var(--chart-ink)" opacity="0.45" />
                <circle cx="62" cy="108" r="5" fill="var(--chart-ink)" opacity="0.45" />
                <circle cx="134" cy="110" r="9" fill="var(--chart-warm)" opacity="0.65" />
                <text x="92" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-warm)">TILL (Unsorted · Direct Ice)</text>
                <text x="92" y="150" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Moraines &amp; Drumlins</text>

                <rect x="192" y="24" width="152" height="112" rx="6" fill="var(--chart-surface)" stroke="var(--border-strong)" />
                <rect x="194" y="96" width="148" height="38" fill="var(--chart-cool)" opacity="0.25" />
                <rect x="194" y="64" width="148" height="32" fill="var(--chart-cool)" opacity="0.16" />
                <rect x="194" y="34" width="148" height="30" fill="var(--chart-cool)" opacity="0.09" />
                <text x="268" y="53" textAnchor="middle" fontSize="8" fill="var(--chart-ink)">Fine Silt / Sand Layer</text>
                <text x="268" y="83" textAnchor="middle" fontSize="8" fill="var(--chart-ink)">Coarse Sand Layer</text>
                <text x="268" y="118" textAnchor="middle" fontSize="8" fill="var(--chart-ink)">Sorted Gravel Layer</text>
                <text x="268" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-cool)">OUTWASH (Sorted · Meltwater)</text>
                <text x="268" y="150" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Both Till + Outwash = Glacial Drift</text>
              </g>
            )}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
          <strong style={{ fontSize: 15, color: 'var(--accent-ink)' }}>{active.name}</strong>
          <p className="muted" style={{ margin: 0, fontSize: 13.8, lineHeight: 1.55 }}>{active.desc}</p>
        </div>
      </div>
      <RealPhotos photos={(view === 'erosion' ? [REAL.cirque, REAL.arete, REAL.trough, REAL.abrasion] : [REAL.till, REAL.outwash, REAL.terminal, REAL.lateral])[selectedFeature % 4]} />
    </div>
  );
};

// =========================================================
// 4. GEOG 178 UNIT 1 — 10% Trophic Pyramid & Agricultural Footprint
// =========================================================
const TrophicAgLab: React.FC = () => {
  const [diet, setDiet] = useState<'plant' | 'poultry' | 'beef'>('beef');
  const DATA = {
    plant: { label: 'Plants / Grains Direct (1st Trophic)', grainKg: 1.0, landSqM: 3, waterL: 400, energyKept: '100%' },
    poultry: { label: 'Chicken / Farmed Fish (2nd Trophic)', grainKg: 2.8, landSqM: 14, waterL: 3500, energyKept: '~25–35%' },
    beef: { label: 'Grain-Fed Feedlot Beef (2nd Trophic)', grainKg: 20.0, landSqM: 245, waterL: 15000, energyKept: '~10%' },
  }[diet];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            10% Trophic Energy Rule &amp; Agricultural Footprint (Ch. 10)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Compare how much grain, land, and water is needed to deliver 1 kg of edible food at different trophic levels.
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className={`visual-pill ${diet === 'plant' ? 'active' : ''}`} onClick={() => setDiet('plant')}>Direct Crops / Beans</button>
        <button type="button" className={`visual-pill ${diet === 'poultry' ? 'active' : ''}`} onClick={() => setDiet('poultry')}>Poultry / Aquaculture</button>
        <button type="button" className={`visual-pill ${diet === 'beef' ? 'active' : ''}`} onClick={() => setDiet('beef')}>Feedlot Beef (CAFO)</button>
      </div>

      <div className="koppen-bar-compare">
        <div className="koppen-bar-row">
          <div className="koppen-bar-label">
            <span>Feed Grain Needed per 1 kg Food</span>
            <strong className="mono">{DATA.grainKg.toFixed(1)} kg</strong>
          </div>
          <div className="koppen-bar-track">
            <div className="koppen-bar-fill warm" style={{ width: `${(DATA.grainKg / 20) * 100}%` }} />
          </div>
        </div>
        <div className="koppen-bar-row">
          <div className="koppen-bar-label">
            <span>Relative Land Footprint (m² per kg)</span>
            <strong className="mono">{DATA.landSqM} m²</strong>
          </div>
          <div className="koppen-bar-track">
            <div className="koppen-bar-fill cool" style={{ width: `${Math.max(4, (DATA.landSqM / 245) * 100)}%` }} />
          </div>
        </div>
      </div>
      <div className="visual-note" style={{ marginTop: 12 }}>
        <strong>{DATA.label}:</strong> ~90% of crop energy is lost as animal heat/metabolism at each trophic jump—so eating lower on the food chain dramatically expands global food security!
      </div>
      <RealPhotos photos={REAL[diet]} />
    </div>
  );
};

// =========================================================
// 5. GEOG 178 UNIT 2 — Biomagnification Food Chain + Endocrine Disruptor
// =========================================================
const BiomagnificationEndocrineLab: React.FC<{ defaultTab?: 'bio' | 'endocrine' }> = ({ defaultTab = 'bio' }) => {
  const [tab, setTab] = useState<'bio' | 'endocrine'>(defaultTab);
  const [waterPpm, setWaterPpm] = useState(0.0005);
  const [hormoneMode, setHormoneMode] = useState<'normal' | 'mimic' | 'block'>('mimic');

  const levels = [
    { name: 'Water (ambient)', mult: 1 },
    { name: 'Phytoplankton', mult: 100 },
    { name: 'Zooplankton', mult: 1000 },
    { name: 'Small Fish', mult: 10000 },
    { name: 'Large Predatory Fish', mult: 100000 },
    { name: 'Top Predator (Osprey / Eagle)', mult: 1000000 },
  ];

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Biomagnification Food Chain &amp; Endocrine Disruptor Signaling (Ch. 14)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Watch fat-soluble DDT/mercury multiply up the food chain, or see how tiny doses of BPA hijack cell receptors.
          </div>
        </div>
        <div className="depth-control">
          <button type="button" className={`depth-btn ${tab === 'bio' ? 'active' : ''}`} onClick={() => setTab('bio')}>
            Biomagnification
          </button>
          <button type="button" className={`depth-btn ${tab === 'endocrine' ? 'active' : ''}`} onClick={() => setTab('endocrine')}>
            Endocrine Receptor
          </button>
        </div>
      </div>

      {tab === 'bio' ? (
        <div>
          <label style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Trace Fat-Soluble Toxin in Water (DDT / Mercury)</span>
              <strong className="mono" style={{ color: 'var(--chart-cool)' }}>{waterPpm.toFixed(4)} ppm</strong>
            </div>
            <input type="range" className="visual-slider" min={0.0001} max={0.002} step={0.0001} value={waterPpm} onChange={(e) => setWaterPpm(parseFloat(e.target.value))} />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {levels.map((lv, idx) => {
              const conc = waterPpm * lv.mult;
              const barPct = ((idx + 1) / levels.length) * 100;
              return (
                <div key={lv.name} className="koppen-bar-row">
                  <div className="koppen-bar-label">
                    <span>{lv.name}</span>
                    <strong className="mono" style={{ color: idx === levels.length - 1 ? 'var(--err)' : 'var(--text)' }}>
                      {conc < 0.01 ? conc.toFixed(4) : conc < 1 ? conc.toFixed(2) : Math.round(conc).toLocaleString()} ppm ({lv.mult.toLocaleString()}×)
                    </strong>
                  </div>
                  <div className="koppen-bar-track" style={{ height: 16 }}>
                    <div
                      className={`koppen-bar-fill ${idx >= 4 ? 'warm' : 'cool'}`}
                      style={{ width: `${barPct}%`, opacity: 0.45 + idx * 0.1 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="visual-note" style={{ marginTop: 12 }}>
            <strong>Key Distinction:</strong> <em>Bioaccumulation</em> = toxin builds inside ONE animal’s fat over its life. <em>Biomagnification</em> = multiplies up every trophic step → <strong>TOP predators</strong> receive the highest toxic load (never the bottom!).
          </div>
        </div>
      ) : (
        <div>
          <div className="visual-pill-row">
            <button type="button" className={`visual-pill ${hormoneMode === 'normal' ? 'active' : ''}`} onClick={() => setHormoneMode('normal')}>Normal Hormone</button>
            <button type="button" className={`visual-pill ${hormoneMode === 'mimic' ? 'active' : ''}`} onClick={() => setHormoneMode('mimic')}>Disruptor Mimic (BPA / Atrazine)</button>
            <button type="button" className={`visual-pill ${hormoneMode === 'block' ? 'active' : ''}`} onClick={() => setHormoneMode('block')}>Disruptor Blocker</button>
          </div>
          <div className="visual-canvas-box">
            <svg viewBox="0 0 360 130" width="100%" role="img" aria-label="Endocrine receptor signaling diagram">
              <rect x="4" y="4" width="352" height="122" rx="8" fill="var(--surface)" stroke="var(--border)" />
              {/* Receptor pocket */}
              <path d="M 155 46 L 195 46 L 195 88 L 155 88 L 155 76 L 175 76 L 175 58 L 155 58 Z" fill="var(--chart-accent)" opacity="0.8" />
              <text x="175" y="104" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Cell Hormone Receptor</text>
              {hormoneMode === 'normal' && (
                <g>
                  <circle cx="130" cy="67" r="12" fill="var(--chart-cool)" />
                  <text x="80" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-cool)">Real Hormone →</text>
                  <text x="275" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ok)">Normal Gene Signal ✓</text>
                  <text x="275" y="80" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Healthy growth &amp; reproduction</text>
                </g>
              )}
              {hormoneMode === 'mimic' && (
                <g>
                  <polygon points="122,55 144,67 122,79" fill="var(--chart-warm)" />
                  <text x="74" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-warm)">BPA / Atrazine →</text>
                  <text x="275" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--err)">False Signal Triggered!</text>
                  <text x="275" y="80" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Active even at tiny ppb doses</text>
                </g>
              )}
              {hormoneMode === 'block' && (
                <g>
                  <rect x="136" y="54" width="22" height="26" rx="3" fill="var(--err)" opacity="0.8" />
                  <circle cx="102" cy="67" r="11" fill="var(--chart-cool)" opacity="0.5" />
                  <text x="64" y="52" textAnchor="middle" fontSize="8" fill="var(--chart-cool)">Real Hormone Blocked</text>
                  <text x="275" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--err)">Natural Signal Blocked!</text>
                  <text x="275" y="80" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">Prevents normal development</text>
                </g>
              )}
            </svg>
          </div>
        </div>
      )}
      <RealPhotos photos={tab === 'bio' ? REAL.biomag : REAL.endocrine} />
    </div>
  );
};

// =========================================================
// 6. GEOG 178 UNIT 3 — Normal Pacific vs. El Niño + 5 Gyres
// =========================================================
const OceansEnsoLab: React.FC = () => {
  const [enso, setEnso] = useState<'normal' | 'elnino'>('normal');

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Normal Pacific vs. El Niño (ENSO) &amp; Upwelling Interactive (Ch. 16)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Toggle Normal vs. El Niño to watch Pacific air pressure, trade winds, warm surface water, and Peru upwelling flip!
          </div>
        </div>
        <div className="depth-control">
          <button type="button" className={`depth-btn ${enso === 'normal' ? 'active' : ''}`} onClick={() => setEnso('normal')}>
            Normal Pacific
          </button>
          <button type="button" className={`depth-btn ${enso === 'elnino' ? 'active' : ''}`} onClick={() => setEnso('elnino')}>
            El Niño Flip
          </button>
        </div>
      </div>

      <div className="visual-canvas-box">
        <svg viewBox="0 0 380 165" width="100%" role="img" aria-label={`Pacific circulation during ${enso}`}>
          <rect x="4" y="4" width="372" height="157" rx="8" fill="var(--surface)" stroke="var(--border)" />
          <text x="58" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-ink)">Western Pacific (Indonesia)</text>
          <text x="312" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-ink)">Eastern Pacific (Peru)</text>

          {/* Pressure badges */}
          <text x="58" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={enso === 'normal' ? 'var(--chart-cool)' : 'var(--chart-warm)'}>
            {enso === 'normal' ? 'LOW Pressure (Wet)' : 'HIGH Pressure (Drought)'}
          </text>
          <text x="312" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={enso === 'normal' ? 'var(--chart-warm)' : 'var(--err)'}>
            {enso === 'normal' ? 'HIGH Pressure (Dry)' : 'LOW Pressure (Floods)'}
          </text>

          {/* Trade winds */}
          <text x="190" y="55" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={enso === 'normal' ? 'var(--chart-accent)' : 'var(--err)'}>
            {enso === 'normal' ? '← ← ← Strong Trade Winds (E to W) ← ← ←' : '→ Weakened / Reversed Trade Winds →'}
          </text>

          {/* Ocean Cross Section */}
          <rect x="20" y="68" width="340" height="72" fill="var(--chart-cool)" opacity="0.2" rx="4" />
          {enso === 'normal' ? (
            <g>
              <polygon points="20,68 290,68 180,108 20,114" fill="var(--chart-warm)" opacity="0.55" />
              <text x="95" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-ink)">Deep Warm Pool</text>
              {/* Strong Upwelling arrow at Peru */}
              <line x1="330" y1="132" x2="330" y2="78" stroke="var(--chart-accent)" strokeWidth="3" />
              <polygon points="330,72 324,82 336,82" fill="var(--chart-accent)" />
              <text x="278" y="128" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--chart-accent)">Cold Nutrient Upwelling ↑ (Rich Fisheries!)</text>
            </g>
          ) : (
            <g>
              <rect x="20" y="68" width="340" height="32" fill="var(--chart-warm)" opacity="0.65" />
              <text x="190" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--chart-ink)">Warm Surface Water Sloshes EAST → → →</text>
              <text x="256" y="126" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--err)">Upwelling Suppressed ✕ (Fisheries Collapse!)</text>
            </g>
          )}
          <text x="190" y="154" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">
            5 Ocean Gyres: N. Pacific (GPGP plastics), S. Pacific, N. Atlantic (NADW), S. Atlantic, Indian
          </text>
        </svg>
      </div>
      <RealPhotos photos={REAL[enso]} />
    </div>
  );
};

// =========================================================
// 7. GEOG 178 UNIT 3 — Coral Bleaching & 4 Commercial Fishing Methods
// =========================================================
const CoralFishingLab: React.FC = () => {
  const [tempDelta, setTempDelta] = useState(1.5);
  const [gear, setGear] = useState<'trawl' | 'longline' | 'driftnet' | 'purse'>('trawl');

  const GEARS = {
    trawl: { name: 'Bottom Trawling', damage: 'SEVERE seafloor destruction', bycatch: 'Very High', note: 'Weighted nets dragged across ocean floor bulldoze corals & benthic habitats (Assignment #27 T/F = TRUE).' },
    longline: { name: 'Longline Fishing', damage: 'Low seafloor impact', bycatch: 'High (sea turtles, seabirds, sharks)', note: 'Lines stretching miles with thousands of baited hooks (Apr 30 Slide 27).' },
    driftnet: { name: 'Driftnetting', damage: 'Low seafloor impact', bycatch: 'Very High (mammals, turtles)', note: 'Vertical curtains of netting spanning miles of open pelagic water.' },
    purse: { name: 'Purse Seining', damage: 'Low seafloor impact', bycatch: 'Dolphins (unless "dolphin-safe")', note: 'Encircles schooling fish like tuna; "dolphin-safe" protocols release dolphins safely.' },
  }[gear];

  const coralHealth = tempDelta < 0.8 ? 'Healthy Symbiosis (Zooxanthellae intact)' : tempDelta < 1.8 ? 'Heat Stress — Bleaching Underway!' : 'Severe Coral Bleaching (Algae expelled → white skeleton)';

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Coral Bleaching Stress &amp; 4 Commercial Fishing Methods (Ch. 16)
          </span>
        </div>
      </div>

      <div className="review-two-col">
        <div className="card-subtle">
          <label style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Ocean Surface Warming</span>
              <strong className="mono" style={{ color: tempDelta >= 1.5 ? 'var(--err)' : 'var(--chart-accent)' }}>+{tempDelta.toFixed(1)}°C</strong>
            </div>
            <input type="range" className="visual-slider" min={0} max={2.5} step={0.1} value={tempDelta} onChange={(e) => setTempDelta(parseFloat(e.target.value))} />
          </label>
          <div style={{
            padding: '14px 12px',
            borderRadius: 8,
            textAlign: 'center',
            fontWeight: 650,
            fontSize: 13,
            background: tempDelta < 0.8 ? 'var(--accent-soft)' : tempDelta < 1.8 ? 'var(--warn-soft)' : 'var(--surface)',
            border: `1px solid ${tempDelta >= 1.8 ? 'var(--err-border)' : 'var(--border)'}`,
            color: tempDelta >= 1.8 ? 'var(--err)' : 'var(--text)',
          }}>
            {coralHealth}
          </div>
          <p className="subtle" style={{ margin: '8px 0 0', fontSize: 12 }}>
            Bleached coral loses its photosynthetic <strong>zooxanthellae</strong> algae; it can recover if water cools, or starve if heat persists.
          </p>
        </div>

        <div className="card-subtle">
          <div className="visual-pill-row" style={{ marginBottom: 10 }}>
            {(
              [
                ['trawl', 'Bottom Trawl'],
                ['longline', 'Longline'],
                ['driftnet', 'Driftnet'],
                ['purse', 'Purse Seine'],
              ] as const
            ).map(([id, lbl]) => (
              <button key={id} type="button" className={`visual-pill ${gear === id ? 'active' : ''}`} onClick={() => setGear(id)}>
                {lbl}
              </button>
            ))}
          </div>
          <strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>{GEARS.name}</strong>
          <div style={{ fontSize: 12.5, marginBottom: 4 }}><strong>Seafloor:</strong> {GEARS.damage} · <strong>Bycatch:</strong> {GEARS.bycatch}</div>
          <p className="muted" style={{ margin: 0, fontSize: 12.8 }}>{GEARS.note}</p>
        </div>
      </div>
      <RealPhotos photos={[...(gear === 'trawl' ? REAL.trawl : gear === 'longline' ? REAL.longline : REAL.nets), ...REAL.coral]} />
    </div>
  );
};

// =========================================================
// 8. GEOG 178 UNIT 4 — Net Energy vs. EROI Calculator + Rebound Effect
// =========================================================
const EroiReboundLab: React.FC = () => {
  const [returned, setReturned] = useState(110);
  const [invested, setInvested] = useState(10);
  const [extraDrivingPct, setExtraDrivingPct] = useState(40);

  const { netEnergy, eroi, isPositiveGain } = computeEroiAndNetEnergy(returned, invested);
  // Rebound demo: doubling MPG from 25 -> 50 cuts fuel 50% if driving stays 100%, but extraDrivingPct offsets savings!
  const baselineFuel = 100;
  const efficientFuelNoRebound = 50;
  const actualFuelWithRebound = Math.round(efficientFuelNoRebound * (1 + extraDrivingPct / 100));

  return (
    <div className="visual-lab-card">
      <div className="visual-lab-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 2 }}>
            <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Net Energy vs. EROI Calculator &amp; Rebound Effect (Ch. 19 · May 5 &amp; May 7)
          </span>
          <div className="subtle" style={{ fontSize: 12.5 }}>
            Test Dr. Jol’s exact formulas (May 5 Slides 24–25) and see how the Rebound Effect erases efficiency gains (May 7 Slide 51).
          </div>
        </div>
      </div>

      <div className="visual-pill-row">
        <button type="button" className="visual-pill" onClick={() => { setReturned(240); setInvested(10); }}>1950s U.S. Oil (24:1)</button>
        <button type="button" className="visual-pill" onClick={() => { setReturned(110); setInvested(10); }}>Modern U.S. Oil (11:1)</button>
        <button type="button" className="visual-pill" onClick={() => { setReturned(100); setInvested(25); }}>Alberta Oil Sands (~4:1)</button>
      </div>

      <div className="review-two-col">
        <div className="card-subtle">
          <label style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Energy Returned</span>
              <strong className="mono" style={{ color: 'var(--chart-accent)' }}>{returned} units</strong>
            </div>
            <input type="range" className="visual-slider" min={10} max={250} step={5} value={returned} onChange={(e) => setReturned(parseInt(e.target.value, 10))} />
          </label>
          <label style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Energy Invested (drilling/refining)</span>
              <strong className="mono" style={{ color: 'var(--chart-warm)' }}>{invested} units</strong>
            </div>
            <input type="range" className="visual-slider" min={5} max={100} step={5} value={invested} onChange={(e) => setInvested(parseInt(e.target.value, 10))} />
          </label>

          <div className="koppen-compare-cards">
            <div className="koppen-metric-card cool" style={{ padding: '10px 12px' }}>
              <div className="subtle" style={{ fontSize: 11.5 }}>Net Energy (Ret − Inv)</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: isPositiveGain ? 'var(--ok)' : 'var(--err)' }}>{netEnergy}</div>
            </div>
            <div className="koppen-metric-card warm" style={{ padding: '10px 12px' }}>
              <div className="subtle" style={{ fontSize: 11.5 }}>EROI (Ret ÷ Inv)</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: eroi >= 10 ? 'var(--ok)' : eroi > 1 ? 'var(--warn)' : 'var(--err)' }}>
                {eroi.toFixed(1)} : 1
              </div>
            </div>
          </div>
        </div>

        <div className="card-subtle">
          <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 6 }}>Rebound Effect Simulator (25 MPG → 50 MPG Car)</strong>
          <label style={{ fontSize: 12.5, display: 'block', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Extra Miles Driven After Upgrading</span>
              <strong className="mono" style={{ color: 'var(--chart-warm)' }}>+{extraDrivingPct}%</strong>
            </div>
            <input type="range" className="visual-slider" min={0} max={120} step={10} value={extraDrivingPct} onChange={(e) => setExtraDrivingPct(parseInt(e.target.value, 10))} />
          </label>
          <div className="koppen-bar-compare">
            <div className="koppen-bar-row">
              <div className="koppen-bar-label"><span>Old 25 MPG Car</span><span className="mono">{baselineFuel} gal</span></div>
              <div className="koppen-bar-track" style={{ height: 14 }}><div className="koppen-bar-fill cool" style={{ width: '83%' }} /></div>
            </div>
            <div className="koppen-bar-row">
              <div className="koppen-bar-label"><span>50 MPG Car + Rebound</span><strong className="mono">{actualFuelWithRebound} gal</strong></div>
              <div className="koppen-bar-track" style={{ height: 14 }}>
                <div className="koppen-bar-fill warm" style={{ width: `${Math.min(100, (actualFuelWithRebound / 120) * 100)}%` }} />
              </div>
            </div>
          </div>
          <p className="subtle" style={{ margin: '8px 0 0', fontSize: 12 }}>
            {actualFuelWithRebound >= baselineFuel
              ? '100%+ Rebound: Driving more completely ERASED the technology efficiency gain!'
              : `Saved ${baselineFuel - actualFuelWithRebound}% fuel (rebound ate ${actualFuelWithRebound - 50}% of the expected 50% savings).`}
          </p>
        </div>
      </div>
      <RealPhotos photos={[...REAL.eroi, ...REAL.rebound]} />
    </div>
  );
};

export const CourseVisualLab: React.FC<{ visualLabId: string }> = ({ visualLabId }) => {
  switch (visualLabId) {
    case 'g104-plate-boundaries':
      return <PlateBoundariesLab />;
    case 'g104-earthquakes':
      return <EarthquakeMagnitudeLab />;
    case 'g104-fluvial-lec':
      return (
        <>
          <LessonVisualLab topicId="fluvial-landforms" />
          <RealPhotos photos={REAL.fluvial} />
        </>
      );
    case 'g104-glaciers':
      return <GlacialLandformsLab />;
    case 'g178-trophic-ag':
      return <TrophicAgLab />;
    case 'g178-biomagnification':
      return <BiomagnificationEndocrineLab defaultTab="bio" />;
    case 'g178-endocrine':
      return <BiomagnificationEndocrineLab defaultTab="endocrine" />;
    case 'g178-oceans-enso':
      return <OceansEnsoLab />;
    case 'g178-coral-fishing':
      return <CoralFishingLab />;
    case 'g178-eroi-rebound':
      return <EroiReboundLab />;
    default:
      return null;
  }
};
