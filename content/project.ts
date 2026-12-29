export type SiteLink = { label: string; href: string };

// Copy a file in projects/, give it a unique URL slug, then register it in
// projects/index.ts. Leave out any sections without verified content.
export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack?: string[];
  links?: SiteLink[];
  privateRepo?: boolean;
  problem?: string[];
  built?: string[];
  architecture?: string[];
  results?: string[];
};
