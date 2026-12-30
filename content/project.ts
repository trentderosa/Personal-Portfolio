export type SiteLink = { label: string; href: string };

export type ProjectDemo = {
  src: string;
  poster?: string;
  label: string;
  caption?: string;
  note?: string;
};

type DiagramNode = {
  title: string;
  subtitle: string;
  entry?: string;
  tag?: string;
};

type Step = 1 | 2 | 3 | 4 | 5 | 6;

export type Architecture = {
  nodes: [DiagramNode, DiagramNode, DiagramNode, DiagramNode, DiagramNode, DiagramNode];
  edges: { from: Step; to: Step; label: string }[];
  badge?: string;
  note?: string;
};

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
  built?: string[];
  architecture?: string[] | Outline;
  diagram?: Architecture;
  tradeoffs?: Outline;
  results?: string[];
};
