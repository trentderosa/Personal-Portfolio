import Image from "next/image";

function logoUrl(file: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/${file}`;
}

function Cortex() {
  return (
    <>
      <svg className="absolute inset-0" viewBox="0 0 536 192" fill="none" stroke="#91b4d2">
        <g opacity=".16" strokeWidth=".8">
          <path d="M-16 96H552M108 0L428 192M108 192L428 0" />
          <path d="M44 96 156 32H380L492 96 380 160H156ZM108 96 268 0 428 96 268 192Z" />
          <circle cx="268" cy="96" r="116" />
        </g>
        {[44, 108, 428, 492].map((x) => (
          <circle key={x} cx={x} cy="96" r="2.5" fill="#101923" opacity=".45" />
        ))}
      </svg>
      <Image className="relative h-[70%] w-auto" src={logoUrl("cortex-engine-logo.png")} width={192} height={192} alt="" />
    </>
  );
}

function Breakaway() {
  return (
    <Image className="h-[72%] w-auto" src={logoUrl("breakaway-logo.png")} width={2035} height={1210} alt="" />
  );
}

// Illustrative price trace in SVG coordinates. Each three segments form one candle.
const trace = [
  134, 129, 133, 122, 126, 115, 119, 116, 123, 120, 134, 129, 141, 139, 148, 143,
  154, 143, 146, 133, 135, 122, 131, 126, 128, 119, 116, 106, 111, 102, 109,
  104, 118, 113, 121, 110, 114, 105, 109, 94, 97, 91, 95, 83, 87, 76,
  82, 80, 94, 90, 98, 95, 104, 101, 93, 97, 89, 95, 109, 103, 115,
  110, 125, 120, 129, 121, 126, 116, 119, 108, 107, 96, 100, 89, 96, 92,
  100, 96, 108, 100, 104, 94, 97, 81, 85, 78, 83, 71, 75, 64, 70,
  67, 81, 77, 84, 78, 88, 85, 92, 87, 104, 98, 107, 109, 99, 102,
  91, 94, 83, 89, 85, 94, 87, 90, 80, 84, 75, 77, 65, 69, 61,
  68, 65, 76, 73, 80, 75, 83, 78, 81, 73, 77, 68, 69, 59, 64,
];

function TradingChart() {
  return (
    <>
      <svg viewBox="0 0 536 192" fill="none">
        <defs>
          <pattern id="trading-grid" width="48" height="32" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V32" stroke="#b4d1c4" strokeOpacity=".18" />
          </pattern>
        </defs>
        <rect width="536" height="192" fill="url(#trading-grid)" />
        <g opacity=".6" transform="translate(0 14)">
          {Array.from({ length: (trace.length - 1) / 3 }, (_, i) => {
            const sample = trace.slice(i * 3, i * 3 + 4);
            const open = sample[0];
            const close = sample[3];
            return (
              <g key={i} transform={`translate(${i * 12 + 6} 0)`} color={close < open ? "#76b7a3" : "#cc877a"}>
                <line y1={Math.min(...sample) - 4} y2={Math.max(...sample) + 4} stroke="currentColor" />
                <rect x="-3" y={Math.min(open, close)} width="6" height={Math.abs(close - open)} fill="currentColor" />
              </g>
            );
          })}
        </g>
        <path d="M0 138C62 125 57 159 114 132S166 93 204 98 248 137 290 115 345 75 376 84 408 119 454 97 488 76 536 82"
          stroke="#e4b579" strokeWidth="1.8" />
        <polyline points={trace.map((y, i) => `${i * 4},${y}`).join(" ")}
          stroke="#d5eee5" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div className="chart-legend">
        <span>PAPER MODE</span>
        <span>ETF REGIME</span>
      </div>
    </>
  );
}

function Bowl() {
  return (
    <svg viewBox="0 0 536 192" stroke="currentColor" strokeWidth="1.4" fill="none">
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx="268" cy={84 + i * 6} rx={124 - i * i * .46} ry={32 - i * i * .126} />
      ))}
      {[-44, 0, 44].map((x) => (
        <path key={x} transform={`translate(${268 + x} 0)`} d="M0 80C40 50 -38 50 0 10" strokeWidth="2" />
      ))}
    </svg>
  );
}

const drawings: Record<string, React.FC> = {
  "cortex-engine": Cortex,
  "trading-bot": TradingChart,
  "client-ai-systems": Breakaway,
  simmer: Bowl,
};

export default function ProjectPlate({ slug, index }: { slug: string; index: number }) {
  const Drawing = drawings[slug];
  return (
    <div aria-hidden="true" className="plate" data-project={slug}>
      {Drawing && <Drawing />}
      <span className="absolute top-[8%] left-5 font-mono text-sm">{String(index + 1).padStart(2, "0")}</span>
    </div>
  );
}
