import React from 'react';

interface StratigraphySvgProps {
  variant: 'A' | 'B';
}

export const StratigraphySvg: React.FC<StratigraphySvgProps> = ({ variant }) => {
  const isA = variant === 'A';
  // Form A: Bottom W (shale), middle X (limestone), top Y (sandstone), basalt dike Z cuts W/X/Y, fault F offsets W/X/Y/Z -> Oldest to youngest: W, X, Y, Z, F
  // Form B: Bottom J (shale), middle L (limestone), basalt dike K cuts ONLY J & L (stops below M), top M (sandstone) deposited over K, fault F offsets all -> Oldest to youngest: J, L, K, M, F
  return (
    <div
      style={{
        background: 'var(--chart-bg)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: 14,
        margin: '14px 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <svg
        viewBox="0 0 460 220"
        style={{ width: '100%', maxWidth: 460, height: 'auto' }}
        role="img"
        aria-label={isA ? 'Geologic cross-section diagram with units W, X, Y, Z, and fault F' : 'Geologic cross-section diagram with units J, L, K, M, and fault F'}
      >
        <defs>
          <pattern id="shalePat" width="16" height="8" patternUnits="userSpaceOnUse">
            <line x1="2" y1="4" x2="12" y2="4" stroke="var(--chart-grid)" strokeWidth="1" />
          </pattern>
          <pattern id="limePat" width="22" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 7 H22 M11 0 V7 M0 7 V14" fill="none" stroke="var(--chart-grid)" strokeWidth="1" />
          </pattern>
          <pattern id="sandPat" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="0.9" fill="var(--chart-grid)" />
            <circle cx="9" cy="8" r="0.9" fill="var(--chart-grid)" />
          </pattern>
          <pattern id="basaltPat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M2 8 L5 2 L8 8" fill="none" stroke="var(--accent-text)" strokeWidth="1.2" opacity="0.45" />
          </pattern>
        </defs>

        {/* Left block (shifted UP slightly relative to right block along Fault F) */}
        <g>
          {/* Top layer (Y or M) */}
          <polygon points="20,34 190,34 212,84 20,84" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="20,34 190,34 212,84 20,84" fill="url(#sandPat)" />

          {/* Middle layer (X or L) */}
          <polygon points="20,84 212,84 234,136 20,136" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="20,84 212,84 234,136 20,136" fill="url(#limePat)" />

          {/* Bottom layer (W or J) */}
          <polygon points="20,136 234,136 260,196 20,196" fill="var(--chart-surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="20,136 234,136 260,196 20,196" fill="url(#shalePat)" />
        </g>

        {/* Right block (shifted DOWN by 20px along Fault F) */}
        <g>
          <polygon points="198,54 440,54 440,104 220,104" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="198,54 440,54 440,104 220,104" fill="url(#sandPat)" />

          <polygon points="220,104 440,104 440,156 242,156" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="220,104 440,104 440,156 242,156" fill="url(#limePat)" />

          <polygon points="242,156 440,156 440,196 260,196" fill="var(--chart-surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <polygon points="242,156 440,156 440,196 260,196" fill="url(#shalePat)" />
        </g>

        {/* Igneous basalt dike (Z in Form A cuts all 3 beds & is offset by Fault F; K in Form B stops cleanly at base of M!) */}
        {isA ? (
          <g>
            {/* Left dike segment */}
            <polygon points="100,196 124,196 218,104 208,80" fill="var(--chart-accent)" stroke="var(--chart-ink)" strokeWidth="1.2" />
            <polygon points="100,196 124,196 218,104 208,80" fill="url(#basaltPat)" opacity="0.55" />
            {/* Right dike segment (offset downward by fault F) */}
            <polygon points="224,116 234,140 370,54 344,54" fill="var(--chart-accent)" stroke="var(--chart-ink)" strokeWidth="1.2" />
            <polygon points="224,116 234,140 370,54 344,54" fill="url(#basaltPat)" opacity="0.55" />
          </g>
        ) : (
          <g>
            {/* Form B: dike K cuts bottom J and middle L, stopping cleanly under top sandstone M */}
            <polygon points="110,196 134,196 178,84 154,84" fill="var(--chart-accent)" stroke="var(--chart-ink)" strokeWidth="1.2" />
            <polygon points="110,196 134,196 178,84 154,84" fill="url(#basaltPat)" opacity="0.55" />
          </g>
        )}

        {/* Fault line F cutting all units */}
        <line x1="176" y1="10" x2="262" y2="206" stroke="var(--chart-warm)" strokeWidth="2.4" strokeDasharray="6 3" />
        <text x="164" y="22" fill="var(--chart-warm)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          F
        </text>

        {/* Unit labels */}
        <g fill="var(--chart-ink)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          <text x="42" y="64">{isA ? 'Y' : 'M'}</text>
          <text x="404" y="84">{isA ? 'Y' : 'M'}</text>
          <text x="42" y="114">{isA ? 'X' : 'L'}</text>
          <text x="404" y="134">{isA ? 'X' : 'L'}</text>
          <text x="42" y="172">{isA ? 'W' : 'J'}</text>
          <text x="404" y="182">{isA ? 'W' : 'J'}</text>
        </g>

        <text
          x={isA ? 305 : 144}
          y={isA ? 90 : 144}
          fill="var(--accent-text)"
          fontSize="13"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          {isA ? 'Z' : 'K'}
        </text>
      </svg>

      <div className="mono subtle" style={{ fontSize: 12, textAlign: 'center' }}>
        {isA
          ? 'W = Shale · X = Limestone · Y = Sandstone · Z = Basalt intrusion (offset by F) · F = Fault'
          : 'J = Shale · L = Limestone · K = Basalt intrusion (stops below M) · M = Sandstone · F = Fault'}
      </div>
    </div>
  );
};
