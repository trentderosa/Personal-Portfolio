function Surface() {
  return Array.from({ length: 29 }, (_, i) => (
    <path key={i} transform={`translate(${i * 3} ${i * 2.5})`}
      d="M68 86C120 86 115 25 166 25S232 117 293 117 339 57 404 57" />
  ));
}

function Candles() {
  const heights = [127, 112, 121, 89, 78, 96, 107, 83, 72, 48, 61, 78, 55, 32, 43];
  return (
    <>
      <path d="M62 170 472 38M62 132 472 0M62 208 472 76" strokeDasharray="4 5" opacity=".6" />
      {heights.map((y, i) => (
        <g key={i} transform={`translate(${88 + 26 * i} ${y})`}>
          <path d="M0-15v63" />
          <rect x="-6" width="12" height={i % 3 === 0 ? 36 : 24} fill={y > heights[i - 1] ? "var(--plate)" : "currentColor"} />
        </g>
      ))}
    </>
  );
}

function Network() {
  return (
    <>
      {[0, 1, 2].map((column) => (
        <g key={column} transform={`translate(${124 + column * 144} 96)`}>
          {[-56, 0, 56].map((y) => (
            <g key={y}>
              {column < 2 && [-56, 0, 56].map((end) => (
                <path key={end} d={`M0 ${y}C72 ${y} 72 ${end} 144 ${end}`} />
              ))}
              <circle cy={y} r="13" fill="var(--plate)" />
              <circle cy={y} r="7" fill={y === 0 ? "currentColor" : "none"} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

function Bowl() {
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx="268" cy={84 + i * 6} rx={124 - i * i * .46} ry={32 - i * i * .126} />
      ))}
      {[-44, 0, 44].map((x) => (
        <path key={x} transform={`translate(${268 + x} 0)`} d="M0 80C40 50 -38 50 0 10" strokeWidth="2" />
      ))}
    </>
  );
}

const drawings: Record<string, React.FC> = {
  "cortex-engine": Surface,
  "trading-bot": Candles,
  "client-ai-systems": Network,
  simmer: Bowl,
};

export default function ProjectPlate({ slug, index }: { slug: string; index: number }) {
  const Drawing = drawings[slug];
  return (
    <div aria-hidden="true" className="plate" data-project={slug}>
      <span className="absolute top-4 left-5 font-mono text-sm">{String(index + 1).padStart(2, "0")}</span>
      <svg viewBox="0 0 536 192" stroke="currentColor" strokeWidth="1.4" fill="none">
        {Drawing && <Drawing />}
      </svg>
    </div>
  );
}
