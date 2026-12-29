// An exploded view. The board and chip share a 2:1 isometric projection.
const pins = Array.from({ length: 12 }, (_, i) => i * 8 + 36);
const sides = [0, 90, 180, 270];

export default function Illustration() {
  return (
    <svg aria-hidden="true" className="assembly" viewBox="0 0 440 406" fill="none" stroke="currentColor" strokeLinejoin="round">
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 4 0" strokeWidth=".8" />
        </pattern>
        <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 16V0H16" strokeWidth=".7" />
        </pattern>
        <g id="board">
          <path d="M60 80v10l160 80 160-80V80" fill="var(--paper)" />
          <path d="M60 80v10l160 80v-10Z" fill="url(#hatch)" />
          <path d="M220 160v10l160-80V80Z" fill="currentColor" />
          <path d="M60 80 220 0l160 80-160 80Z" fill="var(--paper)" />
        </g>
        <g id="circuit">
          {sides.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 80 80)`}>
              <circle cx="10" cy="10" r="4" />
              <circle cx="10" cy="10" r="1.5" fill="currentColor" />
              <path d="M28 9h12l20 20v19M48 9l18 18v21M72 15v33M78 24v24M84 9v39M90 28v20M96 48V30l15-15h11M102 48V33l11-11h20" />
              {[28, 48, 72, 78, 84, 90, 122, 133].map((x, i) => (
                <circle key={x} cx={x} cy={[9, 9, 15, 24, 9, 28, 15, 22][i]} r="1.7" fill="currentColor" />
              ))}
            </g>
          ))}
        </g>
      </defs>
      <g opacity=".45" strokeWidth=".8">
        <path d="M16 195 400 387M424 195 40 387M20 138 396 326M420 138 44 326M20 94 396 282M420 94 44 282" />
        <path strokeDasharray="4 5" d="M60 86v228M380 86v228M220 6v394M100 92v181M340 92v181" />
        {[24, 416].map((x) => (
          <path key={x} transform={`translate(${x})`} d="M-6 38H6M0 32v12M-6 364H6M0 358v12" />
        ))}
      </g>
      <path d="M60 304 220 224l160 80-160 80Z" fill="url(#hatch)" opacity=".38" />
      <g className="board">
        <use href="#board" y="194" />
        <g transform="matrix(1 .5 -1 .5 220 194)">
          <use href="#circuit" />
          <rect x="34" y="34" width="92" height="92" fill="var(--tint)" />
          <rect x="40" y="40" width="80" height="80" fill="url(#hatch)" />
        </g>
      </g>
      <g className="substrate">
        <use href="#board" y="118" />
        <g transform="matrix(1 .5 -1 .5 220 118)">
          <rect width="160" height="160" fill="url(#grid)" />
          <rect x="24" y="24" width="112" height="112" fill="var(--paper)" />
          <rect x="31" y="31" width="98" height="98" fill="url(#hatch)" />
        </g>
      </g>
      <g stroke="var(--signal)" strokeDasharray="3 4">
        <path d="M100 84v114M340 84v114M220 144v114" />
      </g>
      <g className="processor">
        <path d="M100 84v22l120 60 120-60V84" fill="var(--paper)" />
        <path d="M220 144v22l120-60V84Z" fill="currentColor" />
        {pins.map((pin) => (
          <g key={pin}>
            <path d={`M${pin + 80} ${pin / 2 + 81}v14l-5 3v5`} strokeWidth="3" />
            <path d={`M${360 - pin} ${pin / 2 + 81}v14l5 3v5`} stroke="var(--signal)" strokeWidth="3" />
          </g>
        ))}
        <g transform="matrix(1 .5 -1 .5 220 4)">
          <rect x="20" y="20" width="120" height="120" fill="var(--paper)" />
          <rect x="26" y="26" width="108" height="108" />
          <rect x="30" y="30" width="100" height="100" fill="url(#grid)" />
        </g>
        <path d="m148 84 72 36 72-36v-9l-144 0z" fill="var(--signal)" />
        <path d="m220 111 72-36v9l-72 36Z" fill="url(#hatch)" />
        <path d="m148 75 72-36 72 36-72 36Z" fill="var(--signal)" />
        <path d="m159 75 61-30.5 61 30.5-61 30.5Z" stroke="var(--paper)" opacity=".75" />
        <ellipse cx="220" cy="94" rx="3.5" ry="1.75" fill="var(--paper)" stroke="none" />
      </g>
      <g stroke="none" fill="var(--signal)">
        <circle cx="60" cy="198" r="3.5" />
        <circle cx="380" cy="274" r="3.5" />
        <circle cx="220" cy="258" r="3.5" />
      </g>
    </svg>
  );
}
