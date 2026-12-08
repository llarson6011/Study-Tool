import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Layers,
  Printer,
  Target,
} from 'lucide-react';
import type { StudyForgeState } from '../types';
import { TOPIC_LESSONS } from '../data/topics';
import { LessonVisualLab } from './LessonVisualLab';
import { ExplainWhyBox } from './ExplainWhyBox';

interface ExamReviewSheetViewProps {
  state: StudyForgeState;
  onOpenTopic: (topicId: string) => void;
  onStartDrill: (topicId: string) => void;
  onStartExam: (variant: 'A' | 'B' | 'P', mode?: 'study' | 'timed') => void;
  onOpenCitation: (sourceId: string, pdfPage: number, label: string) => void;
}

type ReviewFilter = 'all' | 'lab6' | 'lab7' | 'lab8' | 'lab9' | 'traps';

const FILTER_TABS: { id: ReviewFilter; label: string }[] = [
  { id: 'all', label: 'Everything (All 10)' },
  { id: 'lab6', label: 'Lab 6 · Climate' },
  { id: 'lab7', label: 'Lab 7 · Soils' },
  { id: 'lab8', label: 'Lab 8 · Aerial & Strata' },
  { id: 'lab9', label: 'Lab 9 + 5 · Rivers & Slope' },
  { id: 'traps', label: 'My Graded Traps' },
];

const MASTER_FORMULA_KEYS: {
  lab: ReviewFilter;
  tag: string;
  title: string;
  formula: string;
  detail: string;
  citation: { sourceId: string; pdfPage: number; label: string };
}[] = [
  {
    lab: 'lab6',
    tag: 'Lab 6 · Flowchart & Case',
    title: 'Köppen Classification Order & Exact Casing',
    formula: 'E (all T < 10°C) → B (Graph 1) → A (all T ≥ 18°C) → C (all T ≥ -3°C) → D',
    detail:
      'Graph 1B ≥70% high-sun · 1C ≥70% low-sun · else 1A. Case: 1st CAPS; 2nd CAPS only for BW/BS/ET/EF; 3rd always lowercase (Dfb, BSk, BWh, Cfa).',
    citation: { sourceId: 'lab6-key', pdfPage: 4, label: 'Pre-lab 6 · p. 4' },
  },
  {
    lab: 'lab6',
    tag: 'Lab 6 · Biomes Key',
    title: '6 Biomes → 2-Letter Köppen Match',
    formula: 'Tundra = ET · Grassland = BS · Rainforest = Af · Desert = BW · Broadleaf = Cf · Conifer = Df',
    detail:
      'Practice Sheet Q5 & Lab 6 Q15–23. Remember f always means "no dry season" (not "no dry summer").',
    citation: { sourceId: 'practice-exam', pdfPage: 1, label: 'Practice Sheet · Q5' },
  },
  {
    lab: 'lab7',
    tag: 'Lab 7 · Munsell & Soil',
    title: 'Munsell Soil Color (Hue / Value / Chroma)',
    formula: 'Hue = iron oxide type · Value = organic matter (humus) · Chroma = iron oxide concentration',
    detail:
      'Low Value (e.g. 2/1) = dark/rich humus (A horizon). High Chroma (e.g. /6) = strong iron coating (B horizon).',
    citation: { sourceId: 'practice-exam', pdfPage: 1, label: 'Practice Sheet · Q4' },
  },
  {
    lab: 'lab7',
    tag: 'Lab 7 · Texture & Consistence',
    title: 'USDA Triangle Reading & Plasticity',
    formula: 'Clay = horizontal ← · Silt = diagonal ↙ · Sand = diagonal ↖ · Sum = 100%',
    detail:
      'Clay drives Plasticity (worm test) → predicts foundation sinking/oozing when wet → best as impermeable landfill liner.',
    citation: { sourceId: 'lab7-key', pdfPage: 3, label: 'Pre-lab 7 · p. 3' },
  },
  {
    lab: 'lab8',
    tag: 'Lab 8 · Aerial Photos & RF',
    title: 'Shadows, Stereo Overlap & RF Scale',
    formula: 'RF = 1 : (ground / photo)  [same units: 1 mi = 63,360 in · 1 km = 100,000 cm]',
    detail:
      '60% sequential overlap for 3-D stereovision. Shadows point opposite the sun (NW shadows = SE sun = mid-morning). Tone reveals suspended sediment & lava age.',
    citation: { sourceId: 'lab8-key', pdfPage: 2, label: 'Lab 8 · p. 2' },
  },
  {
    lab: 'lab8',
    tag: 'Lab 8 · Geologic Time',
    title: 'Superposition & Cross-Cutting Relationships',
    formula: 'Bottom undisturbed bed = oldest · Any dike/fault cutting beds = younger than everything it cuts',
    detail:
      'Practice Q6 order: W → X → Y → dike Z → fault F (oldest → youngest). Mt. St. Helens started with a north-flank landslide.',
    citation: { sourceId: 'practice-exam', pdfPage: 2, label: 'Practice Sheet · Q6' },
  },
  {
    lab: 'lab9',
    tag: 'Lab 9 · Stream Discharge',
    title: 'Metric Discharge & Continuity Equation',
    formula: 'Q = w × d × v  (m³/s)  ·  Rearranged: v = Q / (w × d)  (m/s)',
    detail:
      'Always metric on Lab 9 & Practice Q10 (m³/s, NOT cfs). Doubling width W doubles discharge Q if D and V stay constant.',
    citation: { sourceId: 'formula-sheet', pdfPage: 1, label: 'Formula Sheet · p. 1' },
  },
  {
    lab: 'lab9',
    tag: 'Lab 9 + 5 · Floods & Slope',
    title: 'Flood Frequency & Slope Gradient (DEG Mode!)',
    formula: 'T = (N + 1) / M · %P = (1 / T) × 100 · %Slope = (rise/run)×100 · ° = tan⁻¹(rise/run)',
    detail:
      'Mean Annual Flood = 2.33 yr. (K)nickpoint = abrupt change in gradient along longitudinal profile. Keep calculator in DEG mode!',
    citation: { sourceId: 'formula-sheet', pdfPage: 1, label: 'Formula Sheet · p. 1' },
  },
];

const PRACTICE_SHEET_KEY: {
  q: string;
  lab: ReviewFilter;
  topicId: string;
  prompt: string;
  answer: string;
  note: string;
}[] = [
  {
    q: 'Q1',
    lab: 'lab6',
    topicId: 'koppen-classification',
    prompt: 'Key out Table 1 cities (exact case)',
    answer: 'Int’l Falls: Dfb · Presque Isle: Dfb · Paducah: Cfa · Brownsville: Cfa',
    note: 'Brownsville Jan = 16.2°C (<18°C → NOT A, it is Cfa!).',
  },
  {
    q: 'Q2',
    lab: 'lab7',
    topicId: 'soil-texture-consistence',
    prompt: 'Hand texture, most variable consistence & land use',
    answer: 'Clay · Plasticity (worm test) · Hazardous waste / landfill liner',
    note: 'Smooth 5 cm+ ribbon + very plastic 2 mm worms = impermeable clay.',
  },
  {
    q: 'Q3',
    lab: 'lab7',
    topicId: 'soil-texture-consistence',
    prompt: 'Exact starred point on USDA Textural Triangle',
    answer: '20% Sand · 40% Silt · 40% Clay (Silty Clay)',
    note: 'Read left to Clay (40), up-right to Silt (40), down-right to Sand (20); sum = 100%.',
  },
  {
    q: 'Q4',
    lab: 'lab7',
    topicId: 'soil-horizons-color',
    prompt: 'Munsell color criteria (3 factors)',
    answer: 'Iron type = Hue · Iron amount = Chroma · Organic matter/humus = Value',
    note: 'Hue is the page (10YR), Value is darkness (vertical), Chroma is vividness (horizontal).',
  },
  {
    q: 'Q5',
    lab: 'lab6',
    topicId: 'climate-biomes',
    prompt: 'Match 6 biomes to 2-letter Köppen codes',
    answer: 'Tundra ET · Grassland BS · Rainforest Af · Desert BW · Broadleaf Cf · Conifer Df',
    note: 'Keep 2nd letter CAPS on ET, BS, BW and lowercase on Af, Cf, Df.',
  },
  {
    q: 'Q6',
    lab: 'lab8',
    topicId: 'geologic-time-hazards',
    prompt: 'Stratigraphic block order (oldest → youngest) + fault rule',
    answer: 'W, X, Y, Z, F · Law of Cross-Cutting Relationships',
    note: 'Bottom bed W is oldest; dike Z cuts beds; fault F offsets Z last.',
  },
  {
    q: 'Q7',
    lab: 'lab8',
    topicId: 'aerial-photo-interpretation',
    prompt: 'How aerial photos differ from maps + scale check',
    answer: 'Lack contours, symbol legend, clear printed scale, north arrow · False (photos DO have a scale)',
    note: 'You calculate photo scale from a known ground feature (RF = 1 : ground/photo).',
  },
  {
    q: 'Q8',
    lab: 'lab8',
    topicId: 'aerial-photo-interpretation',
    prompt: 'Stereo overlap, NW shadows time/property & sediment property',
    answer: '60% overlap · Mid-morning (Shadow) · Tone',
    note: 'NW shadows mean SE sun (morning). Lighter Tone = more suspended river sediment.',
  },
  {
    q: 'Q9',
    lab: 'lab9',
    topicId: 'slope-gradient-knickpoints',
    prompt: '(K)nickpoint, UWEC campus flood/erosion, Mt. St. Helens & Tsunami',
    answer: 'Abrupt gradient change · South bank riprap & McIntyre Library pillars · Landslide · Submarine earthquake',
    note: 'UWEC Upper Campus sits on an alluvial terrace (abandoned floodplain).',
  },
  {
    q: 'Q10',
    lab: 'lab9',
    topicId: 'stream-discharge',
    prompt: 'Discharge Q = w·d·v & velocity V = Q/(w·d) + doubling W',
    answer: 'a) 1.0 m³/s · b) 9.0 m³/s · c) 0.44 m/s · d) Q doubles (2×)',
    note: 'Always write units (m³/s for discharge, m/s for velocity).',
  },
  {
    q: 'Q11',
    lab: 'lab9',
    topicId: 'flood-frequency',
    prompt: 'Mean Annual Flood RI, 20-yr %P & largest flood (n=96, m=1)',
    answer: '2.33 years · 5.00% · 97 years',
    note: 'Don’t stop at 0.05 for %P—multiply by 100! RI = (96+1)/1 = 97.',
  },
  {
    q: 'Q12',
    lab: 'lab9',
    topicId: 'fluvial-landforms',
    prompt: 'Identify all 4 fluvial landforms',
    answer: 'Alluvial terraces · Braided stream · Entrenched meanders · Oxbow lake',
    note: 'Active river = lighter gray tone (sediment); cutoff oxbow = darker tone (still/clear).',
  },
];

const GRADED_PERSONAL_TRAPS: {
  lab: string;
  lost: string;
  topicId: string;
  whatHappened: string;
  exactFix: string;
  citation: { sourceId: string; pdfPage: number; label: string };
}[] = [
  {
    lab: 'Graded Lab 6 (72%)',
    lost: '-4 pts ("case")',
    topicId: 'koppen-classification',
    whatHappened: 'Wrote DFA, Bwh/Bwk, and Bs with wrong letter capitalization.',
    exactFix: 'Write Dfa, BWh, BWk, BS. 1st CAPS; 2nd CAPS only on B (BW/BS) & E (ET/EF); 3rd always lowercase.',
    citation: { sourceId: 'graded-lab6', pdfPage: 10, label: 'Your Graded Lab 6 · p. 5' },
  },
  {
    lab: 'Graded Lab 6 (72%)',
    lost: '-5 pts + -13 blank',
    topicId: 'koppen-classification',
    whatHappened: 'Wrote "no dry summer" for f, missed 3rd-letter climate modifiers, and left lat/long blanks empty.',
    exactFix: 'f ALWAYS means "no dry season". Always include the 3rd-letter temperature word (cool/hot summer) and never leave coordinate/table blanks empty.',
    citation: { sourceId: 'graded-lab6', pdfPage: 7, label: 'Your Graded Lab 6 · p. 2' },
  },
  {
    lab: 'Graded Lab 7 (87%)',
    lost: '-3 pts ("see key")',
    topicId: 'soil-texture-consistence',
    whatHappened: 'Mixed up clay vs. silt behavior and which consistence test varies most (Q14–18).',
    exactFix: 'Plasticity (worm test) varies most across samples and predicts foundation sinking/oozing when saturated. Sand = highest permeability; Clay = lowest permeability & highest plasticity.',
    citation: { sourceId: 'graded-lab7', pdfPage: 4, label: 'Your Graded Lab 7 · p. 4' },
  },
  {
    lab: 'Graded Lab 7 (87%)',
    lost: '-2 pts (Q11)',
    topicId: 'soil-texture-consistence',
    whatHappened: 'Flipped permeability ranking between Sample 2 (Sandy Loam) and Sample 3 (Sandy Clay Loam).',
    exactFix: 'More % Sand = larger macropores = faster drainage (higher permeability). Sample 2 > Sample 3 > Sample 1 (Clay).',
    citation: { sourceId: 'graded-lab7', pdfPage: 3, label: 'Your Graded Lab 7 · p. 3' },
  },
  {
    lab: 'Graded Lab 8 (86%)',
    lost: '-4 pts (Shadows)',
    topicId: 'aerial-photo-interpretation',
    whatHappened: 'Flipped sun vs. shadow direction when determining time of day from aerial photo shadows.',
    exactFix: 'Shadows point OPPOSITE the sun (NW shadows = SE sun = mid-morning; NE shadows = SW sun = mid-afternoon; N shadows = S sun = solar noon).',
    citation: { sourceId: 'graded-lab8', pdfPage: 3, label: 'Your Graded Lab 8 · p. 3' },
  },
  {
    lab: 'Graded Lab 8 (86%)',
    lost: '-2 pts (RF Scale)',
    topicId: 'geologic-time-hazards',
    whatHappened: 'Unit-conversion slip when solving RF scale ground distance.',
    exactFix: 'Convert both distances into the SAME unit before dividing: 1 mi = 63,360 in; 1 ft = 12 in; 1 km = 100,000 cm.',
    citation: { sourceId: 'graded-lab8', pdfPage: 2, label: 'Your Graded Lab 8 · p. 2' },
  },
];

function topicMatchesFilter(labLabel: string, filter: ReviewFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'lab6') return labLabel === 'Lab 6';
  if (filter === 'lab7') return labLabel === 'Lab 7';
  if (filter === 'lab8') return labLabel === 'Lab 8';
  if (filter === 'lab9') return labLabel.startsWith('Lab 9') || labLabel.includes('Lab 5');
  return false;
}

export const ExamReviewSheetView: React.FC<ExamReviewSheetViewProps> = ({
  state,
  onOpenTopic,
  onStartDrill,
  onStartExam,
  onOpenCitation,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showCharts, setShowCharts] = useState(true);

  const toggleReveal = (key: string) => {
    if (!quizMode) return;
    setRevealedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderAnswerSpan = (key: string, text: string, className = '') => {
    if (!quizMode) {
      return <span className={`review-reveal ${className}`}>{text}</span>;
    }
    const masked = !revealedIds[key];
    return (
      <button
        type="button"
        className={`review-reveal review-reveal-btn ${masked ? 'masked' : 'revealed'} ${className}`}
        onClick={() => toggleReveal(key)}
        aria-pressed={!masked}
        title={masked ? 'Click to reveal answer' : 'Click to hide again'}
      >
        {text}
      </button>
    );
  };

  const visibleFormulas =
    filter === 'all'
      ? MASTER_FORMULA_KEYS
      : filter === 'traps'
        ? []
        : MASTER_FORMULA_KEYS.filter((f) => f.lab === filter);

  const visiblePracticeKey =
    filter === 'all'
      ? PRACTICE_SHEET_KEY
      : filter === 'traps'
        ? []
        : PRACTICE_SHEET_KEY.filter((p) => p.lab === filter);

  const visibleTopics =
    filter === 'traps'
      ? []
      : TOPIC_LESSONS.filter((t) => topicMatchesFilter(t.labLabel, filter));

  const showTrapsSection = filter === 'all' || filter === 'traps';

  return (
    <div className="page-container review-sheet-page">
      {/* Header */}
      <header className="review-sheet-header">
        <div>
          <p className="course-kicker">Complete Lab Exam 2 Study Sheet · Labs 6, 7, 8, 9 &amp; 5</p>
          <h1 className="page-title" style={{ marginBottom: 6 }}>
            Full Exam Review — Charts, Keys &amp; Must-Knows
          </h1>
          <p className="muted" style={{ margin: 0, maxWidth: '68ch', fontSize: 14.5 }}>
            Every formula, flowchart, interactive chart, official Practice Sheet answer key (Q1–Q12), and your personal Graded Labs 6–8 traps on one fast-scan page.
          </p>
        </div>

        <div className="review-sheet-controls no-print">
          <button
            type="button"
            className={quizMode ? 'btn-primary' : 'btn-secondary'}
            onClick={() => {
              setQuizMode((q) => !q);
              setRevealedIds({});
            }}
            title="Hide key answers so you can rapid-fire quiz yourself"
          >
            {quizMode ? <Eye size={15} /> : <EyeOff size={15} />}
            {quizMode ? 'Quiz mode: ON' : 'Quiz mode (hide answers)'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowCharts((s) => !s)}
            title="Toggle all 10 interactive charts on or off for faster text skimming"
          >
            <Layers size={15} />
            {showCharts ? 'Charts: Shown' : 'Charts: Hidden'}
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => window.print()}
            title="Print or save this review sheet as PDF"
          >
            <Printer size={15} />
            Print / PDF
          </button>
        </div>
      </header>

      {quizMode && (
        <div className="notice ok no-print" style={{ marginBottom: 18 }}>
          <EyeOff size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Quiz mode active:</strong> Key formulas and answers are blurred below. Click any blurred chip to check yourself, or turn Quiz mode off to reveal everything.
          </span>
        </div>
      )}

      {/* Lab Jump / Filter Pills */}
      <div className="review-filter-bar no-print" role="tablist" aria-label="Filter review sheet by lab">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`visual-pill ${filter === tab.id ? 'active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: Master Formulas & Rules Key */}
      {visibleFormulas.length > 0 && (
        <section className="review-section" aria-labelledby="formulas-heading">
          <div className="review-section-head">
            <div>
              <h2 id="formulas-heading" className="section-title" style={{ marginBottom: 2 }}>
                Master Formula &amp; Rule Keys
              </h2>
              <p className="subtle" style={{ margin: 0, fontSize: 13 }}>
                Grounded directly in the official Formula Sheet and Labs 6–9 keys.
              </p>
            </div>
            <button
              type="button"
              className="citation-btn no-print"
              onClick={() => onOpenCitation('formula-sheet', 1, 'Formula Sheet · p. 1')}
            >
              Open Formula Sheet PDF
            </button>
          </div>

          <div className="review-key-grid">
            {visibleFormulas.map((item, idx) => (
              <div key={item.title} className="card review-key-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="label-tag accent">{item.tag}</span>
                  <button
                    type="button"
                    className="citation-btn no-print"
                    onClick={() => onOpenCitation(item.citation.sourceId, item.citation.pdfPage, item.citation.label)}
                  >
                    {item.citation.label}
                  </button>
                </div>
                <strong style={{ fontSize: 14.5, display: 'block', marginBottom: 6 }}>{item.title}</strong>
                <div className="formula-block mono" style={{ marginBottom: 8 }}>
                  {renderAnswerSpan(`formula-${idx}`, item.formula)}
                </div>
                <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: Official Practice Sheet Q1-Q12 Complete Key */}
      {visiblePracticeKey.length > 0 && (
        <section className="review-section" aria-labelledby="practice-key-heading">
          <div className="review-section-head">
            <div>
              <h2 id="practice-key-heading" className="section-title" style={{ marginBottom: 2 }}>
                Official Lab Exam 2 Practice Sheet — Complete Key (Q1–Q12)
              </h2>
              <p className="subtle" style={{ margin: 0, fontSize: 13 }}>
                Every official practice question &amp; Table 1 city in one glance.
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary no-print"
              style={{ padding: '7px 13px', fontSize: 13 }}
              onClick={() => onStartExam('P')}
            >
              <ClipboardCheck size={14} />
              Take Practice Sheet (Form P)
            </button>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="review-table-wrap">
              <table className="review-key-table">
                <thead>
                  <tr>
                    <th style={{ width: 52 }}>Q</th>
                    <th>What’s tested</th>
                    <th>Exact Key Answer</th>
                    <th className="no-print" style={{ width: 84 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePracticeKey.map((row) => (
                    <tr key={row.q}>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--accent-ink)' }}>
                        {row.q}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: 13.5 }}>{row.prompt}</div>
                        <div className="subtle" style={{ fontSize: 12.2, marginTop: 2 }}>{row.note}</div>
                      </td>
                      <td className="mono" style={{ fontSize: 12.8 }}>
                        {renderAnswerSpan(`pk-${row.q}`, row.answer)}
                      </td>
                      <td className="no-print">
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          onClick={() => onOpenTopic(row.topicId)}
                        >
                          Lesson →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: Personal Graded Labs 6-8 Trap Checklist */}
      {showTrapsSection && (
        <section className="review-section" aria-labelledby="graded-traps-heading">
          <div className="review-section-head">
            <div>
              <h2 id="graded-traps-heading" className="section-title" style={{ marginBottom: 2 }}>
                Your Personal Graded-Lab Traps (Labs 6–8)
              </h2>
              <p className="subtle" style={{ margin: 0, fontSize: 13 }}>
                Exact points missed on your returned Lab 6 (72%), Lab 7 (87%), and Lab 8 (86%). Lab 9 has not been returned yet.
              </p>
            </div>
          </div>

          <div className="review-key-grid">
            {GRADED_PERSONAL_TRAPS.map((t, i) => (
              <div key={i} className="card review-trap-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={14} style={{ color: 'var(--warn)' }} />
                    <span className="label-tag warn">{t.lab}</span>
                    <span className="label-tag err mono">{t.lost}</span>
                  </div>
                  <button
                    type="button"
                    className="citation-btn no-print"
                    onClick={() => onOpenCitation(t.citation.sourceId, t.citation.pdfPage, t.citation.label)}
                  >
                    {t.citation.label}
                  </button>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  <strong>Slip to avoid:</strong> {t.whatHappened}
                </p>
                <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>
                  <strong style={{ color: 'var(--ok)' }}>Exam fix:</strong>{' '}
                  {renderAnswerSpan(`trap-${i}`, t.exactFix)}
                </p>
                <div className="no-print">
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '5px 11px', fontSize: 12.5 }}
                    onClick={() => onStartDrill(t.topicId)}
                  >
                    <Target size={13} />
                    Drill this fix
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: All 10 Topic Modules (Interactive Charts + Keys + Traps + Explain Why) */}
      {visibleTopics.length > 0 && (
        <section className="review-section" aria-labelledby="all-topics-heading">
          <div className="review-section-head">
            <div>
              <h2 id="all-topics-heading" className="section-title" style={{ marginBottom: 2 }}>
                Complete Topic-by-Topic Visual Review ({visibleTopics.length}{' '}
                {visibleTopics.length === 1 ? 'topic' : 'topics'})
              </h2>
              <p className="subtle" style={{ margin: 0, fontSize: 13 }}>
                Interactive charts, must-know keys, traps, source PDF citations, and plain-English “Explain why” cards.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {visibleTopics.map((topic, idx) => {
              const bucket = state.missedBucket[topic.id];
              const checked = Boolean(state.completedQuickChecks[topic.id]);
              return (
                <article key={topic.id} className="card review-topic-card">
                  <div className="review-topic-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span className="label-tag accent">{topic.labLabel}</span>
                        <span className="mono subtle" style={{ fontSize: 12 }}>
                          Topic {idx + 1} of {visibleTopics.length}
                        </span>
                        {bucket && !bucket.mastered && (
                          <span className="label-tag warn">
                            Missed Bucket · {bucket.streak}/3 streak
                          </span>
                        )}
                        {bucket?.mastered && (
                          <span className="label-tag ok">
                            <CheckCircle2 size={12} /> Mastered
                          </span>
                        )}
                        {checked && (
                          <span className="label-tag ok">Check passed</span>
                        )}
                      </div>
                      <h3 style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>{topic.title}</h3>
                    </div>

                    <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: 12.5 }}
                        onClick={() => onOpenTopic(topic.id)}
                      >
                        <BookOpen size={13} />
                        Full lesson
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '6px 10px', fontSize: 12.5 }}
                        onClick={() => onStartDrill(topic.id)}
                      >
                        <Target size={13} />
                        Drill
                      </button>
                    </div>
                  </div>

                  {/* Key Rule / Formula Strip */}
                  <div className="formula-block mono" style={{ marginBottom: 14 }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: 4 }}>
                      Core Rule / Formula
                    </span>
                    {renderAnswerSpan(`topic-rule-${topic.id}`, topic.quick.keyFormulaOrRule)}
                  </div>

                  {/* Live Interactive Visual Chart */}
                  {showCharts && (
                    <div style={{ marginBottom: 16 }}>
                      <LessonVisualLab
                        topicId={topic.id}
                        compact
                        onOpenCitation={(sourceId, pdfPage, label) => onOpenCitation(sourceId, pdfPage, label)}
                      />
                    </div>
                  )}

                  {/* Must-Know Keys vs Common Traps */}
                  <div className="review-two-col">
                    <div className="card-subtle">
                      <p className="eyebrow" style={{ marginBottom: 8 }}>Important things to know</p>
                      <ul className="review-bullet-list">
                        {topic.quick.bullets.map((b, bi) => (
                          <li key={bi}>{b}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="card-subtle">
                      <p className="eyebrow" style={{ marginBottom: 8, color: 'var(--warn)' }}>
                        Top exam traps to watch
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {topic.standard.commonTraps.slice(0, 2).map((tr, ti) => (
                          <div key={ti} style={{ fontSize: 13.2, lineHeight: 1.5 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{tr.trap}</div>
                            <div className="muted" style={{ marginTop: 2 }}>
                              <strong style={{ color: 'var(--ok)' }}>Fix:</strong>{' '}
                              {renderAnswerSpan(`topic-trap-${topic.id}-${ti}`, tr.fix)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Citations + Explain Why */}
                  <div className="no-print" style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span className="subtle" style={{ fontSize: 12, marginRight: 4 }}>Course sources:</span>
                    {topic.citations.map((c) => (
                      <button
                        key={`${c.sourceId}-${c.pdfPage}`}
                        type="button"
                        className="citation-btn"
                        onClick={() => onOpenCitation(c.sourceId, c.pdfPage, c.label)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>

                  <div className="no-print" style={{ marginTop: 10 }}>
                    <ExplainWhyBox
                      topicId={topic.id}
                      compactButton
                      onOpenCitation={(sourceId, pdfPage, label) => onOpenCitation(sourceId, pdfPage, label)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Action Footer */}
      <section className="card no-print" style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div>
          <strong style={{ fontSize: 16, display: 'block', marginBottom: 3 }}>
            Ready to test yourself without hints?
          </strong>
          <span className="muted" style={{ fontSize: 13.5 }}>
            Jump straight into the official 12-question Practice Sheet (Form P) or a timed 50-minute Form A/B exam.
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={() => onStartExam('A', 'timed')}>
            Timed Form A
          </button>
          <button type="button" className="btn-primary" onClick={() => onStartExam('P', 'study')}>
            <ClipboardCheck size={15} />
            Take Practice Sheet (Form P)
          </button>
        </div>
      </section>
    </div>
  );
};
