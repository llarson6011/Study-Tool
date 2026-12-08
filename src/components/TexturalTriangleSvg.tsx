import React from 'react';
import type { TexturalTriangleMarker } from '../types';

interface TexturalTriangleSvgProps {
  marker: TexturalTriangleMarker;
}

// Converts (sand, silt, clay) summing to 100 into equilateral triangle SVG coordinates
// Vertices: Top = 100% clay (200, 30), Bottom-Left = 100% sand (40, 307), Bottom-Right = 100% silt (360, 307)
function toXY(sand: number, silt: number, clay: number): [number, number] {
  const top = { x: 200, y: 30 };
  const bl = { x: 40, y: 307 };
  const br = { x: 360, y: 307 };
  const c = clay / 100;
  const sa = sand / 100;
  const si = silt / 100;
  const x = c * top.x + sa * bl.x + si * br.x;
  const y = c * top.y + sa * bl.y + si * br.y;
  return [x, y];
}

export const TexturalTriangleSvg: React.FC<TexturalTriangleSvgProps> = ({ marker }) => {
  const [mx, my] = toXY(marker.sand, marker.silt, marker.clay);
  const ticks = [10, 20, 30, 40, 50, 60, 70, 80, 90];

  // Simplified USDA boundary polylines in (sand, silt, clay) coordinates
  const boundaries: [number, number, number][][] = [
    // 40% clay line from sand=45 to silt=60
    [[45, 15, 40], [0, 60, 40]],
    // 60% clay -> sandy clay
    [[45, 0, 55], [45, 20, 35]],
    // Sandy clay loam lower edge at 20% clay
    [[80, 0, 20], [52, 28, 20]],
    // Clay loam / silty clay loam boundary at 20% sand
    [[20, 40, 40], [20, 53, 27]],
    // 27% clay horizontal across loam / clay loam / silty clay loam
    [[45, 28, 27], [0, 73, 27]],
    // 50% silt line separating loam from silt loam
    [[23, 50, 27], [50, 50, 0]],
    // 80% silt line separating silt loam from silt
    [[8, 80, 12], [20, 80, 0]],
    // 12% clay short cap on silt
    [[8, 80, 12], [0, 88, 12]],
    // Sandy loam vs loam
    [[52, 28, 20], [43, 50, 7]],
    [[52, 41, 7], [43, 50, 7]],
    [[52, 41, 7], [52, 48, 0]],
    // Sand & loamy sand
    [[85, 15, 0], [90, 0, 10]],
    [[70, 30, 0], [85, 0, 15]],
    // Silty clay boundary at 40% silt
    [[0, 40, 60], [20, 40, 40]],
  ];

  const regionLabels: { text: string; sand: number; silt: number; clay: number }[] = [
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

  return (
    <div
      style={{
        background: 'var(--chart-bg)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: 14,
        margin: '14px 0',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <svg viewBox="0 0 400 355" style={{ width: '100%', maxWidth: 420, height: 'auto' }} role="img" aria-label="Soil textural triangle with starred sample">
        {/* Outer triangle */}
        <polygon points="200,30 40,307 360,307" fill="var(--surface)" stroke="var(--chart-ink)" strokeWidth="1.8" />

        {/* Subtle 10% grid lines */}
        {ticks.map((t) => {
          const [c1x, c1y] = toXY(100 - t, 0, t);
          const [c2x, c2y] = toXY(0, 100 - t, t);
          const [s1x, s1y] = toXY(t, 100 - t, 0);
          const [s2x, s2y] = toXY(t, 0, 100 - t);
          const [si1x, si1y] = toXY(100 - t, t, 0);
          const [si2x, si2y] = toXY(0, t, 100 - t);
          return (
            <g key={t} stroke="var(--chart-grid)" strokeWidth="1">
              <line x1={c1x} y1={c1y} x2={c2x} y2={c2y} />
              <line x1={s1x} y1={s1y} x2={s2x} y2={s2y} />
              <line x1={si1x} y1={si1y} x2={si2x} y2={si2y} />
            </g>
          );
        })}

        {/* USDA region boundaries */}
        {boundaries.map((seg, i) => {
          const pts = seg.map(([sa, si, cl]) => toXY(sa, si, cl).join(',')).join(' ');
          return <polyline key={i} points={pts} fill="none" stroke="var(--chart-muted)" strokeWidth="1.2" opacity="0.6" />;
        })}

        {/* Outer triangle border on top of grid */}
        <polygon points="200,30 40,307 360,307" fill="none" stroke="var(--chart-ink)" strokeWidth="1.8" />

        {/* Axis tick marks & labels (angled to match reading directions) */}
        {ticks.map((t) => {
          const [cx, cy] = toXY(100 - t, 0, t);
          const [six, siy] = toXY(0, t, 100 - t);
          const [sax, say] = toXY(t, 100 - t, 0);
          return (
            <g key={`lbl-${t}`} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              <line x1={cx - 6} y1={cy} x2={cx} y2={cy} stroke="var(--chart-accent)" strokeWidth="1.2" />
              <text x={cx - 10} y={cy + 3} textAnchor="end" fill="var(--chart-accent)">{t}</text>

              <line x1={six} y1={siy} x2={six + 4} y2={siy - 5} stroke="var(--chart-cool)" strokeWidth="1.2" />
              <text x={six + 8} y={siy - 2} textAnchor="start" fill="var(--chart-cool)">{t}</text>

              <line x1={sax} y1={say} x2={sax + 4} y2={say + 6} stroke="var(--chart-warm)" strokeWidth="1.2" />
              <text x={sax + 4} y={say + 17} textAnchor="middle" fill="var(--chart-warm)">{t}</text>
            </g>
          );
        })}

        {/* Axis titles */}
        <text x="82" y="160" transform="rotate(-60 82 160)" fill="var(--chart-accent)" fontSize="11.5" fontWeight="700" textAnchor="middle">
          PERCENT CLAY →
        </text>
        <text x="318" y="160" transform="rotate(60 318 160)" fill="var(--chart-cool)" fontSize="11.5" fontWeight="700" textAnchor="middle">
          PERCENT SILT →
        </text>
        <text x="200" y="344" fill="var(--chart-warm)" fontSize="11.5" fontWeight="700" textAnchor="middle">
          ← PERCENT SAND
        </text>

        {/* Region names */}
        {regionLabels.map((r) => {
          const [rx, ry] = toXY(r.sand, r.silt, r.clay);
          return (
            <text
              key={r.text}
              x={rx}
              y={ry}
              fill="var(--chart-muted)"
              fontSize="8.5"
              fontWeight="500"
              textAnchor="middle"
            >
              {r.text}
            </text>
          );
        })}

        {/* Starred sample marker */}
        <g transform={`translate(${mx}, ${my})`}>
          <circle r="11" fill="var(--accent-soft)" />
          <polygon
            points="0,-8 2.3,-2.5 8,-2.5 3.4,1.2 5,7 0,3.6 -5,7 -3.4,1.2 -8,-2.5 -2.3,-2.5"
            fill="var(--chart-accent)"
            stroke="var(--chart-bg)"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
};
