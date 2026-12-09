import React, { useMemo } from 'react';
import { PACIFIC_LAND } from '../../design/pacificLand';

/**
 * Lens visual for g178-u3-circulation-enso: a schematic equatorial Pacific map and cross-section.
 * Every statement below restates the topic's own course data (Apr 28 · Slides 29–39, Ch. 16 pp. 421–429):
 * the normal/El Niño pressure, wind, warm-pool and upwelling states, plus the La Niña deep note.
 * Temperatures and winds are drawn schematically; land is Natural Earth 1:110m (public domain).
 */

export type EnsoMode = 'normal' | 'nino' | 'nina';
export type EnsoRegion = 'pool' | 'winds' | 'peru';

const X = (lon: number) => ((lon < 0 ? lon + 360 : lon) - 100) * 8;
const Y = (lat: number) => (45 - lat) * 8;

export const ENSO_REGIONS: Record<EnsoRegion, { lon: number; lat: number; name: string } & Record<EnsoMode, string>> = {
  pool: {
    lon: 140,
    lat: 2,
    name: 'Western Pacific warm pool',
    normal:
      'Strong east-to-west trade winds push warm surface water toward Indonesia, where it piles up as a deep warm pool. Air pressure is low here and the weather is wet.',
    nino: 'Air pressure rises over the western Pacific (high pressure, drought) and the warm water sloshes back east toward South America.',
    nina: 'Extra-strong trade winds push warm water even farther west.',
  },
  winds: {
    lon: 205,
    lat: 6,
    name: 'Equatorial trade winds',
    normal: 'Strong trade winds blow from east to west along the equator, dragging warm surface water toward Indonesia.',
    nino: 'Air pressure drops in the eastern Pacific and rises in the western Pacific, so the equatorial trade winds weaken or reverse.',
    nina: 'The trade winds blow extra-strong, the opposite extreme of El Niño.',
  },
  peru: {
    lon: -84,
    lat: -9,
    name: 'Peru coast upwelling',
    normal:
      'Trade winds push surface water away from the coast, so cold, nutrient-rich deep water rises to replace it. That upwelling feeds huge anchovy fisheries. Pressure is high and the weather is dry.',
    nino: 'Warm surface water sloshes east and caps the coast. Cold nutrient upwelling shuts down and the fisheries collapse; low pressure brings floods.',
    nina: 'Cold upwelling off South America intensifies.',
  },
};

export const ENSO_FLIPS = [
  'Air pressure drops in the eastern Pacific and rises in the western Pacific',
  'Equatorial trade winds weaken or reverse',
  'Warm surface water flows east toward South America',
  'Cold nutrient upwelling off Peru shuts down and fisheries collapse',
];

/** Distance test used by the optional "find it on the map" task (not recorded toward mastery). */
export const judgeUpwellingClick = (x: number, y: number): 'right' | 'west' | 'open' => {
  const dist = Math.hypot(x - X(-82), y - Y(-8));
  if (dist < 110 && x > X(-100)) return 'right';
  if (x < X(170)) return 'west';
  return 'open';
};

interface MapProps {
  mode: EnsoMode;
  region: EnsoRegion;
  onRegion: (r: EnsoRegion) => void;
  onMapClick?: (pt: { x: number; y: number }) => void;
  mark?: { x: number; y: number; showAnswer: boolean; ok: boolean } | null;
}

export const PacificMap: React.FC<MapProps> = ({ mode, region, onRegion, onMapClick, mark }) => {
  const warmX = mode === 'nino' ? X(-125) : mode === 'nina' ? X(135) : X(155);
  const warmW = mode === 'nino' ? 620 : mode === 'nina' ? 300 : 420;
  const coldW = mode === 'nina' ? 560 : 360;
  const coldX = X(-100) - (mode === 'nina' ? 160 : 40);
  const wind = mode === 'nino' ? 0.25 : mode === 'nina' ? 1.35 : 1;
  const westH = mode === 'nino';

  const arrows = useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let lon = 255; lon >= 150; lon -= 21) {
      const x = X(lon > 180 ? lon - 360 : lon);
      if (mode === 'nino' && lon < 185) {
        out.push(<path key={`r${lon}`} className="pl-wind rev" d={`M${x - 30} ${Y(-2)} l60 0`} markerEnd="url(#pl-wa)" />);
        continue;
      }
      [Y(8), Y(-6)].forEach((y) =>
        out.push(
          <path
            key={`${lon}-${y}`}
            className="pl-wind"
            d={`M${x} ${y} l${-120 * wind} 0`}
            markerEnd="url(#pl-wa)"
            style={{ opacity: 0.35 + 0.5 * Math.min(1, wind) }}
          />,
        ),
      );
    }
    return out;
  }, [mode, wind]);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onMapClick) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const p = pt.matrixTransform(m.inverse());
    onMapClick({ x: p.x, y: p.y });
  };

  return (
    <svg
      className={`pl-map ${onMapClick ? 'answering' : ''}`}
      viewBox="40 96 1520 528"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Schematic equatorial Pacific map with sea surface temperature, trade winds and air pressure"
      onClick={handleClick}
    >
      <defs>
        <radialGradient id="pl-gw">
          <stop offset="0" stopColor="var(--magma)" stopOpacity=".62" />
          <stop offset=".55" stopColor="var(--magma)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--magma)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-gc">
          <stop offset="0" stopColor="var(--ocean)" stopOpacity=".7" />
          <stop offset=".6" stopColor="var(--ocean)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--ocean)" stopOpacity="0" />
        </radialGradient>
        <marker id="pl-wa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0L10 5L0 10z" fill="var(--text)" />
        </marker>
        <pattern id="pl-grid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M80 0H0V80" fill="none" stroke="var(--line)" strokeWidth="1" />
        </pattern>
        <linearGradient id="pl-lg">
          <stop offset="0" stopColor="var(--ocean)" />
          <stop offset=".5" stopColor="var(--bg-2)" />
          <stop offset="1" stopColor="var(--magma)" />
        </linearGradient>
      </defs>
      <rect width="1600" height="720" fill="var(--bg-2)" />
      <rect width="1600" height="720" fill="url(#pl-grid)" />
      <ellipse className="pl-anim" cx={warmX} cy={Y(2)} rx={warmW} ry={170} fill="url(#pl-gw)" />
      {mode !== 'nino' && <ellipse className="pl-anim" cx={coldX} cy={Y(-4)} rx={coldW} ry={110} fill="url(#pl-gc)" />}
      <line x1="0" x2="1600" y1={Y(0)} y2={Y(0)} stroke="var(--border-strong)" strokeDasharray="2 6" />
      <text className="pl-lbl" x={X(-170) + 6} y={Y(0) - 8}>
        Equator
      </text>
      <path d={PACIFIC_LAND.d} fill="var(--bg-3)" stroke="var(--border-strong)" strokeWidth=".8" />
      {arrows}
      <text className="pl-press" x={X(130)} y={Y(17)} textAnchor="middle" fill={westH ? 'var(--warn)' : 'var(--ice)'}>
        {westH ? 'H' : 'L'}
      </text>
      <text className="pl-press" x={X(-110)} y={Y(17)} textAnchor="middle" fill={westH ? 'var(--ice)' : 'var(--warn)'}>
        {westH ? 'L' : 'H'}
      </text>
      <text className="pl-lbl" x={X(120)} y={Y(-12)} textAnchor="middle">
        Indonesia
      </text>
      <text className="pl-lbl" x={X(133)} y={Y(-27)} textAnchor="middle">
        Australia
      </text>
      <text className="pl-lbl" x={X(-68)} y={Y(-26)} textAnchor="end">
        South America
      </text>
      {!onMapClick &&
        (Object.keys(ENSO_REGIONS) as EnsoRegion[]).map((k) => {
          const r = ENSO_REGIONS[k];
          const cx = X(r.lon);
          const cy = Y(r.lat);
          return (
            <g
              key={k}
              className={`pl-hot ${k === region ? 'sel' : ''}`}
              tabIndex={0}
              role="button"
              aria-label={r.name}
              aria-pressed={k === region}
              onClick={() => onRegion(k)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onRegion(k)}
            >
              <circle className="pl-hr" cx={cx} cy={cy} r={16} />
              <circle className="pl-h" cx={cx} cy={cy} r={7} />
              <text x={cx + (k === 'peru' ? -18 : 18)} y={cy + 5} textAnchor={k === 'peru' ? 'end' : 'start'}>
                {r.name}
              </text>
            </g>
          );
        })}
      {mark && (
        <g>
          {mark.showAnswer && (
            <ellipse
              cx={X(-85)}
              cy={Y(-9)}
              rx={70}
              ry={95}
              fill="none"
              stroke={mark.ok ? 'var(--ok)' : 'var(--warn)'}
              strokeWidth={2.5}
              strokeDasharray="6 6"
            />
          )}
          <circle cx={mark.x} cy={mark.y} r={9} fill="none" stroke="var(--text)" strokeWidth={2} />
          <text className="pl-you" x={mark.x + 14} y={mark.y - 10}>
            your click
          </text>
        </g>
      )}
      <g transform={`translate(${X(-178)}, ${Y(-34)})`}>
        <text className="pl-lbl" x={0} y={0}>
          Sea surface, schematic
        </text>
        <rect x={0} y={10} width={180} height={8} rx={4} fill="url(#pl-lg)" />
        <text className="pl-lbl" x={0} y={36}>
          cold
        </text>
        <text className="pl-lbl" x={180} y={36} textAnchor="end">
          warm
        </text>
      </g>
    </svg>
  );
};

export const PacificSection: React.FC<{ mode: EnsoMode }> = ({ mode }) => {
  const dW = mode === 'nino' ? 78 : mode === 'nina' ? 140 : 118;
  const dE = mode === 'nino' ? 66 : mode === 'nina' ? 14 : 26;
  const x0 = X(120);
  const x1 = X(-82);
  return (
    <svg className="pl-xs" viewBox="140 0 1300 190" preserveAspectRatio="none" role="img" aria-label="Equatorial Pacific cross-section with the thermocline">
      <path
        className="pl-anim"
        d={`M${x0} 20 L${x1} 20 L${x1} ${20 + dE} C ${x1 - 300} ${20 + dE}, ${x0 + 400} ${20 + dW}, ${x0} ${20 + dW} Z`}
        fill="var(--magma)"
        fillOpacity=".28"
      />
      <path
        d={`M${x0} ${20 + dW} C ${x0 + 400} ${20 + dW}, ${x1 - 300} ${20 + dE}, ${x1} ${20 + dE} L${x1} 182 L${x0} 182Z`}
        fill="var(--ocean)"
        fillOpacity=".18"
      />
      <path
        d={`M${x0} ${20 + dW} C ${x0 + 400} ${20 + dW}, ${x1 - 300} ${20 + dE}, ${x1} ${20 + dE}`}
        stroke="var(--text)"
        strokeWidth={1.6}
        fill="none"
        strokeDasharray="5 5"
        vectorEffect="non-scaling-stroke"
      />
      {mode !== 'nino' ? (
        <path
          d={`M${x1 - 70} 170 C ${x1 - 70} 120, ${x1 - 40} 60, ${x1 - 20} 30`}
          stroke="var(--ocean)"
          strokeWidth={2.4}
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  );
};

/** HTML labels for the cross-section (kept out of the stretched SVG so text never distorts). */
export const PacificSectionLabels: React.FC<{ mode: EnsoMode }> = ({ mode }) => (
  <div className="pl-xs-labels" aria-hidden="true">
    <span>West · warm surface layer (Indonesia)</span>
    <span className="pl-xs-mid">Equatorial cross-section · dashed line = thermocline</span>
    <span className={mode === 'nino' ? 'warn' : 'cold'}>
      East (Peru) · {mode === 'nino' ? 'upwelling shut down' : mode === 'nina' ? 'cold upwelling, stronger' : 'cold upwelling'}
    </span>
  </div>
);
