// Manhattan from the water. Each row of towers sits in front of the previous one.
// Tower coordinates are the left edge, roof elevation, and facade width.
const distant = [
  [-20, 355, 85], [60, 403, 43], [98, 319, 70], [177, 387, 63],
  [245, 275, 61], [322, 331, 60], [460, 282, 72], [524, 311, 43],
  [580, 364, 58], [641, 391, 46], [679, 334, 61], [749, 373, 55],
  [788, 303, 58], [929, 345, 68], [1077, 311, 46], [1121, 274, 57],
  [1198, 381, 88], [1305, 304, 69], [1394, 363, 53],
];
const near = [
  [-25, 467, 111], [94, 422, 89], [167, 478, 65], [219, 384, 69],
  [293, 428, 54], [354, 456, 89], [438, 408, 64], [505, 445, 43],
  [553, 405, 80], [623, 478, 59], [693, 429, 80], [778, 456, 61],
  [817, 395, 58], [886, 447, 74], [950, 386, 53], [1009, 458, 78],
  [1082, 423, 56], [1132, 472, 86], [1223, 405, 67], [1281, 448, 87],
  [1376, 416, 76],
];

function Towers({ row }: { row: number[][] }) {
  return row.map(([x, y, width], i) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <path d={`M8 0v-9h${width / 2}v9M15-9v-13`} />
      <rect width={width} height={575 - y} fill={i % 2 ? "url(#ny-ribs)" : "url(#ny-windows)"} />
      <path d={`M0 6h${width}M${width * .75} 0V${575 - y}`} fill="none" />
    </g>
  ));
}

export default function Skyline() {
  return (
    <div className="skyline" aria-hidden="true">
      <svg viewBox="0 0 1440 630" preserveAspectRatio="xMidYMax meet" strokeWidth="1.6">
        <defs>
          <pattern id="ny-windows" width="10" height="13" patternUnits="userSpaceOnUse">
            <rect width="10" height="13" stroke="none" />
            <path d="M3 10V3h4v7" strokeWidth=".8" opacity=".55" />
          </pattern>
          <pattern id="ny-ribs" width="8" height="18" patternUnits="userSpaceOnUse">
            <rect width="8" height="18" stroke="none" />
            <path d="M2 0v18M6 0v18" strokeWidth=".9" opacity=".6" />
          </pattern>
          <pattern id="ny-glass" width="12" height="8" patternUnits="userSpaceOnUse">
            <rect width="12" height="8" stroke="none" />
            <path d="M0 4h12M6 0v8" strokeWidth=".8" opacity=".55" />
          </pattern>
          <g id="ny-tank">
            <path d="M-8 0v-24H8V0M-8 0 8-11M8 0-8-11M-11-24 0-31 11-24ZM-8-11H8" />
          </g>
        </defs>

        <g opacity=".6"><Towers row={distant} /></g>
        {/* Downtown, including the pyramidal crown of 40 Wall Street. */}
        <path fill="url(#ny-ribs)" d="M147 575V360h9v-50h7v-28h30v28h7v50h9v215Z" />
        <path d="M163 282l15-63 15 63ZM178 219v-17M178 219v63M156 318h44" />
        <path fill="url(#ny-glass)" d="M277 575V251l54-18v342ZM331 233l25 19v323h-25Z" />
        <path d="M277 290l54-15 25 14M277 351l54-10 25 10" fill="none" />
        <path fill="url(#ny-glass)" d="M514 575V256h27v-13h44v332Z" />
        <path d="M541 256v201M514 267h71M514 322h71M514 377h71" />
        {/* One World Trade Center, with its antenna ring and folded glass faces. */}
        <g transform="translate(430)">
          <path d="M0 20v39M-2 59h4v36l3 46H-5l3-46ZM-5 105H5M-5 114H5M-6 124H6" />
          <path d="M-25 158v-18h50v18M-29 140h58M-29 145h58M-17 140v18M17 140v18" />
          <path fill="url(#ny-glass)" d="M-39 158h78l23 347v70H-62v-70Z" />
          <path d="M-39 158 0 505l39-347M-62 505H62M-40 169H40M-42 193H42" fill="none" />
        </g>

        {/* Midtown setbacks and slender residential towers. */}
        <path fill="url(#ny-ribs)" d="M735 575V290h10v-19h7v-22h28v22h7v19h10v285Z" />
        <path d="M752 249l14-30 14 30M766 219v-30M735 298h62" />
        <path fill="url(#ny-glass)" d="M1151 575V222h20v-47h23v400Z" />
        <path d="M1171 222v220M1151 231h43M1171 185h23" />
        <path fill="url(#ny-windows)" d="M1258 575V200h39v375Z" />
        {[230, 277, 324, 371].map((y) => <rect key={y} x="1258" y={y} width="39" height="7" />)}
        <path fill="url(#ny-glass)" d="M1320 575V346l79-56v285Z" />
        <path d="M1365 314v201M1399 290v-45" />

        {/* Empire State Building */}
        <g transform="translate(887)">
          <path d="M0 69v38M-2 107h4v25H-2ZM-5 132H5v17H-5ZM-8 149H8v36l8 23h-32l8-23Z" />
          <path d="M-10 155h20M-10 161h20M-8 184H8M0 161v44" />
          <path fill="url(#ny-ribs)" d="M-58 575V354h9v-43h8v-71h8v-17h10v-15h46v15h10v17h8v71h8v43h9v221Z" />
          <path d="M-41 246h82M-33 228h66M-26 208h52v7h-52ZM-49 317h8v151M49 317h-8v151M-33 240v204M33 240v204M-17 247v213M17 247v213" fill="none" />
        </g>
        {/* Chrysler Building: nested steel arches and triangular dormers. */}
        <g transform="translate(1038)">
          <path d="M0 140v42M-4 232l4-50 4 50Z" />
          <path fill="url(#ny-ribs)" d="M-46 575V360h9v-54h74v54h9v215Z" />
          {[9, 14, 19, 25, 31, 37].map((r, i) => (
            <g key={r} transform={`translate(0 ${214 + i * 15})`}>
              <path d={`M${-r} 30Q${-r} 7 0 0Q${r} 7 ${r} 30Z`} />
              <path d="M-3 16 0 6l3 10Z" />
              {i > 1 && <path d="M-13 20l1-9 6 7ZM13 20l-1-9-6 7Z" />}
            </g>
          ))}
          <path d="M-37 319h74M-37 327l-10-7 10 15M37 327l10-7-10 15M-23 321v149M23 321v149" />
        </g>

        <Towers row={near} />
        <use href="#ny-tank" x="202" y="478" />
        <use href="#ny-tank" x="409" y="456" />
        <use href="#ny-tank" x="724" y="429" />
        <use href="#ny-tank" x="1195" y="472" />
        <path fill="url(#ny-windows)" d="M0 537h112v-22h96v32h84v-40h128v28h75v-15h70v29h142v-35h43v21h66v-11h122v23h99v-37h73v30h113v-12h96v21h121v26H0Z" />
        <path d="M0 580h1440M38 594h225m38 15h125m-73-16h218m-6 20h77m-7-17h141m56 9h199m-85-14h231m-26 20h81m38-15h170" strokeWidth="1" />
      </svg>
    </div>
  );
}
