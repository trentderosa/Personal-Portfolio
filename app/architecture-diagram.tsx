import { useId } from "react";
import type { Architecture } from "@/content/project";
import styles from "./architecture-diagram.module.css";

type Edge = Architecture["edges"][number];

// Both layouts use the same labels and endpoints. Each SVG fills its own grid
// track so the node text can wrap without measuring anything in the browser.
function Connection({ edge: { from, to, label }, fork, marker }: {
  edge: Edge;
  fork: boolean;
  marker: string;
}) {
  const id = `e${from}${to}`;
  const feedback = from > to;
  const bypass = to !== from + 1;
  const turn = fork ? id === "e34" : feedback;
  const across = from < 3 || (!fork && from > 3 && !feedback);
  const under = fork && id === "e56";

  return (
    <>
      {bypass && (
        <svg
          aria-hidden="true"
          className={styles.rail}
          style={{ gridRow: `n${feedback ? to : from}-start / ${id}-end` }}
          data-from={from}
          data-feedback={feedback}
        >
          <svg y="100%">
            <line y2={feedback ? "-2rem" : "2rem"} markerEnd={feedback ? undefined : marker} />
          </svg>
          <line y1="100%" x2="100%" y2="100%" />
          <line x1="100%" y1="100%" x2="100%" />
          <svg x="100%">
            <line x2="-1rem" markerEnd={feedback ? marker : undefined} />
          </svg>
        </svg>
      )}
      <div className={styles.edge} style={{ gridArea: id }} data-feedback={feedback}
        data-route={turn ? "turn" : across ? "across" : under ? "under" : "down"}
        data-from={from}
        data-reverse={feedback || (!fork && from > 3)}
        data-bypass={bypass}
      >
        {!bypass && (
          <svg aria-hidden="true" className={styles.mobile}>
            <line y2="100%" markerEnd={marker} />
          </svg>
        )}
        <svg aria-hidden="true" className={styles.desktop}>
          {turn ? (
            <>
              <line x1="100%" x2="100%" y2="50%" />
              <line x1="100%" y1="50%" y2="50%" />
              <line y1="50%" y2="100%" markerEnd={marker} />
            </>
          ) : across ? (
            <line x2="100%" markerEnd={marker} />
          ) : under ? (
            <>
              <line x1="100%" x2="100%" y2="100%" />
              <line x1="100%" y1="100%" y2="100%" />
              <line y1="100%" markerEnd={marker} />
            </>
          ) : (
            <line y2="100%" markerEnd={marker} />
          )}
        </svg>
        <span>
          <span className="sr-only">Step {from} to step {to}: </span>
          {label}
        </span>
      </div>
    </>
  );
}

export default function ArchitectureDiagram({ diagram }: { diagram: Architecture }) {
  const markerId = useId();
  const fork = diagram.edges.some(({ from, to }) => from === 3 && to === 5);
  const loop = diagram.edges.find(({ from, to }) => from > to);

  return (
    <figure className={styles.figure} aria-label="System architecture">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <marker id={markerId} markerWidth="8" markerHeight="8" refX="8" refY="4"
            markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0L8 4L0 8Z" fill="var(--accent)" />
          </marker>
        </defs>
      </svg>
      {diagram.badge && <div className={styles.badge}>{diagram.badge}</div>}
      <div className={styles.grid} data-fork={fork} data-loop={loop?.from}>
        {diagram.nodes.map(({ title, subtitle, entry, tag }, index) => (
          <div key={title} className={styles.node} style={{ gridArea: `n${index + 1}` }}>
            <div className={styles.head}>
              {entry && <span className={styles.entry}>{entry}</span>}
              <span className={styles.number}>0{index + 1}</span>
            </div>
            <strong>{title}</strong>
            <span className={styles.subtitle}>{subtitle}</span>
            {tag && <span className={styles.tag}>{tag}</span>}
          </div>
        ))}
        {diagram.note && <div className={styles.note}>{diagram.note}</div>}
        {diagram.edges.map((edge) => (
          <Connection key={edge.label} edge={edge} fork={fork} marker={`url(#${markerId})`} />
        ))}
      </div>
    </figure>
  );
}
