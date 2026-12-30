export type SiteLink = { label: string; href: string };

export type ProjectDemo = {
  src: string;
  poster?: string;
  label: string;
  caption?: string;
  note?: string;
};

export type DiagramTone = "cyan" | "teal" | "indigo" | "violet" | "green" | "amber"
  | "rose" | "slate" | "coral" | "blue" | "jade";

export type DiagramNode = {
  id: string;
  tone: DiagramTone;
  title: string;
  subtitle: string;
  detail: string;
  tag?: string;
};

export type Architecture =
  | { kind: "cortex"; local: DiagramNode[]; hosted: DiagramNode[] }
  | { kind: "trading" | "simmer"; nodes: DiagramNode[] };

type Outline = {
  overview: string;
  bullets: string[];
};

// Copy a file in projects/, give it a unique URL slug, then register it in
// projects/index.ts. Leave out any sections without verified content.
export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack?: string[];
  links?: SiteLink[];
  demoVideo?: ProjectDemo;
  liveUrl?: string;
  repoUrl?: string;
  privateRepo?: boolean;
  problem?: string[];
  builtTitle?: string;
  built?: string[];
  architecture?: string[] | Outline;
  diagram?: Architecture;
  tradeoffs?: Outline;
  results?: string[];
};
