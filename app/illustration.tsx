// The same isometric grid is used for each plane of the drawing.
export default function Illustration() {
  return (
    <svg aria-hidden="true" className="hidden w-full md:block" viewBox="0 0 400 350" fill="none">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1" fill="#c5d3ec" />
        </pattern>
        <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 16V0H16" stroke="#5982e6" strokeWidth="1" />
        </pattern>
        <g id="plane" stroke="currentColor" strokeLinejoin="round">
          <path d="M72 64v7l128 64 128-64v-7" fill="#acccff" />
          <path d="M72 64v7l128 64v-7" fill="#e5eeff" />
          <g transform="matrix(1 .5 -1 .5 200 0)">
            <rect width="128" height="128" fill="#f6f9ff" fillOpacity=".88" />
            <rect width="128" height="128" fill="url(#grid)" />
          </g>
        </g>
      </defs>
      <rect x="8" y="8" width="384" height="336" fill="url(#dots)" />
      <g className="text-accent">
        <g stroke="currentColor" strokeOpacity=".6" strokeDasharray="3 4">
          <path d="M24 161 376 337M376 161 24 337M24 89l352 176M376 89 24 265" />
          <path d="M72 89v176M328 89v176M200 9v336" />
        </g>
        <use href="#plane" y="177" />
        <use href="#plane" y="121" />
        <use href="#plane" y="65" />
        <g transform="translate(0 -24)" stroke="currentColor" strokeLinejoin="round">
          <path d="m152 105 48 24 48-24v48l-48 24-48-24z" fill="#ccdeff" />
          <path d="m200 129 48-24v48l-48 24z" fill="#80aaff" />
          <path d="m152 57 48-24 48 24v48l-48 24-48-24z" fill="currentColor" />
          <path d="m152 57 48-24 48 24-48 24z" fill="#81aeff" />
          <path d="m152 57 48 24v48l-48-24z" fill="#4984ff" />
        </g>
        <g fill="currentColor">
          <circle cx="72" cy="129" r="3.5" />
          <circle cx="328" cy="185" r="3.5" />
          <circle cx="200" cy="305" r="3.5" />
          <circle cx="72" cy="241" r="3.5" />
        </g>
      </g>
    </svg>
  );
}
