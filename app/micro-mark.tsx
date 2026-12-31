const shield = <path d="M2 2h12v5c0 3.5-2.5 6-6 7.5C4.5 13 2 10.5 2 7Z" />;

const snake = "M5 4V3q0-2 3-2t3 2v3q0 1.5-1.5 1.5h-3A2.5 2.5 0 0 0 4 10v1H3q-2 0-2-3t2-3h5V4Zm1-1.25a.7.7 0 1 0 1.4 0 .7.7 0 1 0-1.4 0";

const marks = {
  jmu: (
    <>
      {shield}
      <path d="M7 4.75h4m-1.5 0V9a2 2 0 0 1-4 0" />
    </>
  ),
  methodist: (
    <>
      {shield}
      <path d="M5 9.5v-5l3 4 3-4v5" />
    </>
  ),
  azure: (
    <path d="M4.5 12.5a3.25 3.25 0 0 1-.6-6.44 4.5 4.5 0 0 1 8.77.85 2.8 2.8 0 0 1-.47 5.59Z" />
  ),
  python: (
    <g fill="currentColor" fillRule="evenodd" stroke="none">
      <path d={snake} />
      <path transform="rotate(180 8 8)" d={snake} />
    </g>
  ),
  dataops: (
    <>
      <circle cx="3" cy="11.5" r="1.75" />
      <circle cx="8" cy="4.5" r="1.75" />
      <circle cx="13" cy="11.5" r="1.75" />
      <path d="M3 9.75V6a1.5 1.5 0 0 1 1.5-1.5h1.75m3.5 0h1.75A1.5 1.5 0 0 1 13 6v3.75" />
    </>
  ),
};

export default function MicroMark({ name }: { name: keyof typeof marks }) {
  return (
    <svg
      aria-hidden="true"
      className="mr-1.5 inline-block align-[calc(0.35em-8px)] text-muted"
      width="16" height="16" viewBox="0 0 16 16"
      fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round"
    >
      {marks[name]}
    </svg>
  );
}
