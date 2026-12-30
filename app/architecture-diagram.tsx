"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Architecture, DiagramTone } from "@/content/project";
import styles from "./architecture-diagram.module.css";

const controls = {
  cortex: ["Local Cortex (Apple Silicon)", "Public / Hosted (cortex-engine.com)"],
  trading: ["Normal Run", "Simulate Halt"],
  simmer: ["Full Loop", "Weeknight Path", "Cook Anything"],
};

const telemetry = {
  local: ["MODE: LOCAL_ONLY=true ($0)", "RUNTIME: APPLE SILICON + OLLAMA", "SANDBOX: --network none",
    "REVIEW: CROSS-MODEL SHA GATE", "VAULT: ZERO-LLM-EXPOSURE"],
  hosted: ["MODE: HOSTED (LOCAL_ONLY=false)", "HOST: RENDER + SUPABASE POSTGRES",
    "GROUNDING: SOURCES-ONLY RAG", "LOCAL TOOLS: 403 GATED"],
  trading: ["MODE: PAPER ONLY", "HOST: paper-api.alpaca.markets", "FILLS: T+1 REGULAR OPEN",
    "LEVERAGE: 1.0x MAX", "LIVE ORDERS: HARD-BLOCKED"],
  simmer: [],
};

type Layout = keyof typeof telemetry;

type Zone = { id: string; title: string; caption?: string; tone: DiagramTone };

const zones: Record<Layout, Zone[]> = {
  local: [
    { id: "host", title: "Host macOS trust zone", caption: "127.0.0.1:8000 · LOCAL_ONLY=true · Zero Cloud Fallback", tone: "cyan" },
    { id: "offline", title: "Offline coding micro-VM", caption: "Apple container · --network none · No .git mount", tone: "amber" },
    { id: "gate", title: "Cross-model verification gate", caption: "Separate local model family", tone: "violet" },
    { id: "isolated", title: "Isolated persistent desktop VM", caption: "Zero host mounts · No open VNC port", tone: "teal" },
  ],
  hosted: [
    { id: "edge", title: "Client & edge", tone: "cyan" },
    { id: "cloudCore", title: "Hosted cloud core", caption: "Render + Supabase", tone: "indigo" },
    { id: "disabled", title: "Disabled local boundary", tone: "rose" },
  ],
  trading: [
    { id: "inset", title: "Offline validation gate", tone: "slate" },
    { id: "spine", title: "Daily paper execution pipeline", tone: "green" },
    { id: "state", title: "Persisted state & shadow lane", tone: "violet" },
    { id: "airGap", title: "mode=ro · 405 ON MUTATIONS", tone: "cyan" },
  ],
  simmer: [
    { id: "client", title: "01 · Client app · Expo", tone: "coral" },
    { id: "database", title: "02 · Deterministic layer · Supabase / Postgres", tone: "jade" },
    { id: "ai", title: "03 · Local AI & guardrails · Express + Ollama", tone: "coral" },
    { id: "external", title: "04 · External media · Quota-safe cache", tone: "blue" },
  ],
};

type Trace = {
  from: string;
  to: string;
  tone: DiagramTone;
  label: string;
  // Desktop ports are fractions of the top/bottom edge. Omit for horizontal runs.
  ports?: [number, number];
  bend?: number;
  dashed?: boolean;
  both?: boolean;
  // Signed lane number for narrow screens, negative on the left.
  lane: number;
};

const adaptiveLoop = "Last 3 check-ins → <user_data> → next Coach's Note";

const traces: Record<Layout, Trace[]> = {
  local: [
    { from: "ui", to: "agent", tone: "cyan", label: "Prompt, mode & effort", lane: -1 },
    { from: "agent", to: "workspace", tone: "cyan", label: "Confined reads, search, diffs & undo", both: true, lane: -1 },
    { from: "workspace", to: "sandbox", tone: "amber", label: "Filtered copy without .git or secrets", ports: [.35, .84], lane: -1 },
    { from: "sandbox", to: "agent", tone: "amber", label: "Compiler, linter & test output", ports: [.36, .6], bend: .7, lane: -2 },
    { from: "workspace", to: "vault", tone: "violet", label: "Branch, commit & host gh PR", lane: 1 },
    { from: "vault", to: "review", tone: "violet", label: "Full PR diff + head SHA", ports: [.48, .63], lane: 1 },
    { from: "review", to: "agent", tone: "rose", label: "Reviewer findings for the next fix pass", ports: [.24, .83], dashed: true, bend: .28, lane: -3 },
    { from: "review", to: "vault", tone: "green", label: "Approved SHA + green checks unlock host merge", ports: [.81, .72], lane: 2 },
    { from: "agent", to: "desktop", tone: "teal", label: "Browser actions & snapshots", ports: [.18, .8], both: true, lane: 3 },
    { from: "vault", to: "desktop", tone: "green", label: "Host-filled Keychain credentials", ports: [.2, .6], bend: .48, lane: -4 },
    { from: "desktop", to: "ui", tone: "cyan", label: "Authenticated localhost desktop stream", ports: [.36, .5], lane: 4 },
  ],
  hosted: [
    { from: "ui", to: "api", tone: "cyan", label: "HTTPS prompt & files", bend: .38, lane: -1 },
    { from: "api", to: "rag", tone: "indigo", label: "Retrieve project chunks", lane: 1 },
    { from: "rag", to: "store", tone: "indigo", label: "Project chunks", both: true, lane: -1 },
    { from: "rag", to: "cloud", tone: "indigo", label: "Grounded context", ports: [.5, .23], lane: 1 },
    { from: "cloud", to: "api", tone: "green", label: "Streamed response", ports: [.08, .78], lane: -2 },
    { from: "api", to: "ui", tone: "green", label: "Streamed response + inline [source] citations", bend: .62, lane: 1 },
    { from: "api", to: "blocked", tone: "rose", label: "403 route guard", ports: [.4, .12], dashed: true, lane: 2 },
  ],
  trading: [
    { from: "validation", to: "strategy", tone: "slate", label: "Offline promotion", ports: [.75, .5], dashed: true, lane: 1 },
    { from: "data", to: "strategy", tone: "green", label: "Verified bars", lane: -1 },
    { from: "strategy", to: "risk", tone: "green", label: "Target weights", lane: -1 },
    { from: "risk", to: "execution", tone: "green", label: "Paper orders", lane: -1 },
    { from: "execution", to: "ledger", tone: "green", label: "Reconciled fills & equity", ports: [.5, .76], lane: -1 },
    { from: "ledger", to: "risk", tone: "amber", label: "Persisted halt state", ports: [.23, .5], dashed: true, lane: 1 },
    { from: "data", to: "shadow", tone: "violet", label: "Same daily bars", ports: [.5, .24], dashed: true, lane: -2 },
    { from: "ledger", to: "desk", tone: "cyan", label: "Read-only sync", dashed: true, lane: 2 },
  ],
  simmer: [
    { from: "profile", to: "path", tone: "coral", label: "Profile preferences", lane: -2 },
    { from: "path", to: "core", tone: "coral", label: "Personalized dish", bend: .26, lane: -2 },
    { from: "anything", to: "core", tone: "coral", label: "Free-form dish", bend: .75, dashed: true, lane: 1 },
    { from: "core", to: "media", tone: "blue", label: "Media lookup", both: true, lane: -1 },
    { from: "core", to: "cook", tone: "coral", label: "Recipe + media", ports: [.23, .5], lane: 2 },
    { from: "cook", to: "coach", tone: "jade", label: "Idempotent check-in", lane: -1 },
    { from: "coach", to: "core", tone: "amber", label: adaptiveLoop, ports: [.77, .75], dashed: true, bend: .24, lane: 3 },
  ],
};

// Each glyph uses a 24-unit viewBox and the same stroke as the board's traces.
const glyphs: Record<string, string> = {
  ui: "M3 4h18v16H3zM3 9h18M9 9v11M6 6.5h1",
  agent: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  workspace: "M2 6h8l2 2h10v12H2zM7 12l3 2-3 2m6 0h4",
  vault: "M6 10V8a6 6 0 0 1 12 0v2M4 10h16v11H4zM12 14v3",
  sandbox: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10",
  review: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  desktop: "M2 4h20v13H2zM12 17v4m-5 0h10M6 8l3 2-3 2m6 0h4",
  api: "M8 5 2 12l6 7m8-14 6 7-6 7M14 3l-4 18",
  rag: "M5 2h10l4 4v5M5 2v20h7M8 7h5m-5 4h3m8 7 3 3m-2-6a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  store: "M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0",
  cloud: "M6 18a5 5 0 0 1-1-10 7 7 0 0 1 14 2 4 4 0 0 1-1 8z",
  blocked: "M5 5l14 14M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0",
  validation: "M5 3h14v18H5zM8 8h8m-8 4h4m-4 4 2 2 5-5",
  data: "M5 5v14M3 9h4v6H3zM12 2v16M10 4h4v9h-4zM19 7v15m-2-11h4v7h-4z",
  strategy: "M2 18l6-8 5 4 8-10M2 7l6 8 5-5 8 8",
  risk: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM12 7v6m0 3v.5",
  execution: "M3 7h17l-4-4m4 4-4 4m5 6H4l4-4m-4 4 4 4",
  ledger: "M4 3h16v18H4zM9 3v18m0-12h11m-11 6h11",
  shadow: "M3 17l6-8 5 3 7-9M3 22l6-8 5 3 7-9",
  desk: "M2 4h20v14H2zM8 21h8m-4-3v3M6 14v-3m5 3V8m5 6V6",
  profile: "M5 21v-2a7 5 0 0 1 14 0v2M8 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0",
  anything: "M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2zM19 2v5m-2.5-2.5h5",
  cook: "M2 10h20M5 10v7q0 3 3 3h8q3 0 3-3v-7M7 6l-1-2m6 2V2m5 4 1-2",
  path: "M5 5h12a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h13m-3-3 3 3-3 3",
  coach: "M6 16H3V3h18v13H12l-6 5zM8 9l3 3 5-5",
  core: "M6 14a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v7H6zM6 17h12m-8-8v4m4-4v4",
  media: "M3 4h18v16H3zM10 8l6 4-6 4z",
};

type Point = [number, number];

// Round only the bends. Short runs between adjacent modules stay straight.
function route(points: Point[]) {
  let path = `M${points[0]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [px, py] = points[i - 1];
    const [nx, ny] = points[i + 1];
    const r = Math.min(9, Math.hypot(px - x, py - y) / 2, Math.hypot(nx - x, ny - y) / 2);
    path += ` L${x + Math.sign(px - x) * r},${y + Math.sign(py - y) * r}`;
    path += ` Q${x},${y} ${x + Math.sign(nx - x) * r},${y + Math.sign(ny - y) * r}`;
  }
  return path + ` L${points.at(-1)}`;
}

function tracePath(trace: Trace, a: DOMRect, b: DOMRect, board: DOMRect, narrow: boolean) {
  const { ports, bend = .5, lane } = trace;
  const blocked = trace.to === "blocked" ? 10 : 0;
  if (narrow) {
    const left = lane < 0;
    const inset = 28 - Math.abs(lane) * 6;
    const x = left ? inset : board.width - inset;
    const offset = (.07 + Math.abs(lane) * .075) * (a.top < b.top ? 1 : -1);
    const y1 = a.top - board.top + a.height * (.5 + offset);
    const y2 = b.top - board.top + b.height * (.5 - offset);
    return route([[(left ? a.left : a.right) - board.left, y1], [x, y1], [x, y2],
      [(left ? b.left - blocked : b.right + blocked) - board.left, y2]]);
  }
  if (trace.to === "desk") {
    const x = b.left - board.left + b.width / 2;
    const y = a.top - board.top + a.height / 2;
    return route([[a.right - board.left, y], [x, y], [x, b.bottom - board.top]]);
  }
  if (ports) {
    const down = a.top < b.top;
    const x2 = b.left - board.left + b.width * ports[1];
    const start = a.left - board.left + a.width * ports[0];
    // Nearly aligned ports share one vertical line instead of a tiny jog.
    const x1 = Math.abs(start - x2) < 12 ? x2 : start;
    const y1 = (down ? a.bottom : a.top) - board.top;
    const y2 = (down ? b.top - blocked : b.bottom) - board.top;
    const y = y1 + (y2 - y1) * bend;
    return route([[x1, y1], [x1, y], [x2, y], [x2, y2]]);
  }
  const right = a.left < b.left;
  const x1 = (right ? a.right : a.left) - board.left;
  const x2 = (right ? b.left : b.right) - board.left;
  const y = Math.max(a.top, b.top) - board.top + (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) * bend;
  return route([[x1, y], [x2, y]]);
}

function Wiring({ layout, active, mode }: { layout: Layout; active?: string; mode: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const [paths, setPaths] = useState<string[]>([]);
  const wires = traces[layout];

  useLayoutEffect(() => {
    const canvas = svg.current!;
    const board = canvas.parentElement!;
    const modules = board.querySelectorAll<HTMLElement>("[data-node]");
    function measure() {
      const bounds = canvas.getBoundingClientRect();
      const narrow = getComputedStyle(board).getPropertyValue("--stacked") === "1";
      const rects = new Map(Array.from(modules, el => [el.dataset.node, el.getBoundingClientRect()]));
      setPaths(wires.map(wire => tracePath(wire, rects.get(wire.from)!, rects.get(wire.to)!, bounds, narrow)));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    modules.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [wires]);

  return (
    <svg aria-hidden="true" className={styles.wiring} ref={svg}>
      {wires.map(({ from, to, tone, both, dashed }, index) => {
        const halted = layout === "trading" && mode === 1;
        const stopped = to === "blocked" || (halted && (to === "execution" || from === "execution"));
        const feedback = from === "ledger" && to === "risk";
        const connected = active === from || active === to;
        const filtered = layout === "simmer" && (
          (mode === 1 && from === "anything") || (mode === 2 && (from === "profile" || from === "path"))
        );
        const dim = active ? !connected : filtered;
        const marker = `${id}-${index}-${stopped ? "stop" : "flow"}`;
        return (
          <g key={marker} data-tone={halted && feedback ? "rose" : tone}
            data-emphasis={dim ? "dim" : connected || (feedback && halted) ? "lit" : "normal"}
            data-stopped={stopped} data-wire={`${from}-${to}`}>
            <marker id={marker} markerWidth="10" markerHeight="10" refX="9" refY="5"
              markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d={stopped ? "M2 2l6 6M2 8l6-6" : "M2 2l6 3-6 3"} fill="none"
                stroke="currentColor" strokeWidth="1.7" />
            </marker>
            <path d={paths[index]} stroke="currentColor"
              strokeDasharray={to === "desk" ? "1 4" : dashed ? "5 4" : undefined}
              markerStart={both ? `url(#${marker})` : undefined} markerEnd={`url(#${marker})`} />
            {!stopped && !dim && (
              <path d={paths[index]} className={styles.pulse} pathLength="100" data-both={both} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Guardrails() {
  return (
    <span className={styles.gates}>
      {["<user_data>", "Zod", "diet-guard", "165°F safety"].map(gate => <span key={gate}>{gate}</span>)}
      <small>max 2 retries</small>
    </span>
  );
}

export default function ArchitectureDiagram({ diagram }: { diagram: Architecture }) {
  const [mode, setMode] = useState(0);
  const [hover, setHover] = useState<string>();
  const [pinned, setPinned] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const layout = diagram.kind === "cortex" ? (mode ? "hosted" : "local") : diagram.kind;
  const nodes = diagram.kind === "cortex" ? (mode ? diagram.hosted : diagram.local) : diagram.nodes;
  const current = nodes.find(node => node.id === (hover ?? focus ?? pinned));
  const halted = layout === "trading" && mode === 1;
  const routes = traces[layout];
  const strips: Layout[] = diagram.kind === "cortex" ? ["local", "hosted"] : [layout];
  const title = { cortex: "Cortex", trading: "Paper execution", simmer: "Recipe pipeline" }[diagram.kind];

  function clear() {
    setHover(undefined);
    setFocus(undefined);
    setPinned(undefined);
  }

  function unrelated(id: string) {
    return current && current.id !== id && !routes.some(({ from, to }) =>
      (from === id && to === current.id) || (from === current.id && to === id));
  }

  return (
    <figure className={styles.figure} aria-label={`${title} architecture`} data-project={diagram.kind}
      data-halted={halted} onKeyDown={event => { if (event.key === "Escape") clear(); }}>
      <div className={styles.header}>
        <div className={styles.title}><i aria-hidden="true" />{title}</div>
        <div className={styles.controls} role="group" aria-label={`${title} view`}>
          {controls[diagram.kind].map((label, index) => (
            <button type="button" key={label} aria-pressed={mode === index}
              onClick={() => { clear(); setMode(index); }}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {telemetry[layout].length > 0 && (
        <div className={styles.instruments}>
          {/* Reserve the taller strip so the workspace stays anchored when modes change. */}
          {strips.map(view => (
            <div key={view} className={styles.telemetry} aria-hidden={view !== layout}>
              {telemetry[view].map(value => <span key={value}>{value}</span>)}
            </div>
          ))}
        </div>
      )}
      <div className={styles.board} data-layout={layout}>
        {zones[layout].map(({ id, title, caption, tone }) => (
          <div key={id} className={styles.zone} data-zone={id} data-tone={tone}>
            <span>{title}</span>{caption && <small>{caption}</small>}
          </div>
        ))}
        {layout === "trading" && (
          <>
            <div className={styles.firewall}>
              <span>Hard risk boundary</span>
              <strong role="status">{halted ? "BLOCKED · MANUAL RESUME REQUIRED" : "Risk checks active"}</strong>
            </div>
            <span className={styles.feedback}>Persisted halt state</span>
          </>
        )}
        {layout === "simmer" && <span className={styles.bus}>{adaptiveLoop}</span>}
        <Wiring layout={layout} active={current?.id} mode={mode} />
        {nodes.map(({ id, tone, title, subtitle, tag, detail }, index) => (
          <button type="button" className={styles.node} key={id} data-tone={tone} data-node={id}
            style={{ gridArea: id }} aria-pressed={pinned === id} aria-description={detail}
            data-emphasis={current?.id === id ? "lit" : unrelated(id) ? "dim" : "normal"}
            onPointerEnter={e => { if (e.pointerType !== "touch") setHover(id); }}
            onPointerLeave={() => setHover(undefined)}
            onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setFocus(id); }}
            onBlur={() => setFocus(undefined)}
            onClick={() => setPinned(pinned === id ? undefined : id)}>
            <span className={styles.nodeHead} aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d={glyphs[id]} /></svg>
              <span>0{index + 1}</span>
            </span>
            <strong>{title}</strong>
            <span className={styles.subtitle}>{subtitle}</span>
            {tag && <span className={styles.tag}>{tag}</span>}
            {id === "core" && <Guardrails />}
          </button>
        ))}
      </div>
      <ul className="sr-only">
        {routes.map(({ from, to, label, both }) => (
          <li key={label}>
            {nodes.find(node => node.id === from)?.title} {both ? "↔" : "→"} {nodes.find(node => node.id === to)?.title}
            {" · "}{halted && to === "execution" ? "Orders blocked"
              : halted && from === "execution" ? "Fill flow stopped in this simulation" : label}
          </li>
        ))}
      </ul>
      <figcaption className={styles.inspector} data-active={!!current}>
        <span className={styles.readout}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
            <path d="M0 9h4l3-6 4 12 3-6h4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Inspector
        </span>
        <span role="status">{current?.detail ?? "Hover, focus or tap a node to inspect its connections."}</span>
        {pinned && <button type="button" onClick={clear} aria-label="Clear inspection">×</button>}
      </figcaption>
    </figure>
  );
}
