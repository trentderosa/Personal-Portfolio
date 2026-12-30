import type { SiteLink } from "@/content/project";

export function linkTarget(href: string) {
  if (/^https?:\/\//i.test(href) || (href.startsWith("/") && href.endsWith(".pdf"))) {
    return { target: "_blank", rel: "noopener noreferrer" };
  }
}

export function Links({ links }: { links: SiteLink[] }) {
  return (
    <ul className="link-list -my-2 flex-wrap gap-x-6 font-semibold text-accent">
      {links.map(({ label, href }) => (
        <li key={label}>
          <a href={href} {...linkTarget(href)} className="relative inline-flex min-h-11 items-center gap-1 hover:underline">
            {label}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PrivateRepo() {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-muted">
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="7" width="10" height="8" rx="2" />
        <path d="M5 7V4a3 3 0 0 1 6 0v3" />
      </svg>
      Private repo
    </span>
  );
}
