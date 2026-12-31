import type { SiteLink } from "./project";

export const name = "Trent DeRosa";
const consultingRole = "Breakaway — AI Engineer (Independent Consultant)";
export const subtitle =
  `Computer Science & Data Analytics at James Madison University · Incoming Full Stack Engineer Intern at Greystone · ${consultingRole}`;
export const bio =
  "I build cloud, enterprise, and local systems — from backend services and data pipelines to AI agents and client apps that actually ship.";

// Empty values hide their links. Use a full LinkedIn URL and a bare email
// address. For a PDF, use an HTTPS URL or put the file in public/ and enter
// its path (e.g. /resume.pdf) without the Pages base path.
export const contact = {
  github: "https://github.com/trentderosa",
  linkedin: "https://www.linkedin.com/in/trent-derosa-40857323a/",
  resume: "/Trent_DeRosa_Resume.pdf",
  email: "trentderosa@gmail.com",
};
export const emailHref = contact.email && `mailto:${contact.email}`;

export const profileLinks: SiteLink[] = [
  { label: "GitHub", href: contact.github },
  { label: "LinkedIn", href: contact.linkedin },
  {
    label: "Resume PDF",
    href: contact.resume.startsWith("/")
      ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${contact.resume}`
      : contact.resume,
  },
  { label: "Email", href: emailHref },
].filter(({ href }) => href);

export const experience = [
  {
    title: consultingRole,
    dates: "Sept 2026 – Present",
    description:
      "I scope projects directly with stakeholders, build custom AI agents and automations, and help teams roll out AI accounts and usage policies.",
  },
  {
    title: "Greystone — IT Intern (Returning Summer 2027 as Full Stack Engineer Intern)",
    dates: "June 2026 – Aug 2026",
    description:
      "Built a Power BI/Power Query vulnerability dashboard from Tenable scan data, audited TopDesk ticket queues, shipped a Python (Microsoft Fabric) + NoSQL + Salesforce Apex duplicate-contact detection workflow, and conducted enterprise loan-servicing platform research to help inform leadership’s decision.",
  },
  {
    mark: "jmu" as const,
    title: "James Madison University — Undergraduate Research Assistant (AI & Education)",
    dates: "Spring 2026",
    description:
      "Researching AI tools and data visualization in education with Dr. Byrd and Dr. Veiga.",
  },
];

export const moreProjects = [
  {
    title: "LCO Junk Removal",
    summary:
      "Live production client website showing what the business does, paired with a Formspree-backed quote-intake backend for customer leads (HTML/CSS/JS, Netlify).",
    links: [
      { label: "Website", href: "https://lcojunkremoval.com" },
    ],
  },
  {
    title: "Local AI Coding Agent",
    summary:
      "Multi-agent Claude Code workflow on macOS with a lead agent delegating to dedicated coder, reviewer, tester, tutor, and explorer agents.",
  },
];

export const education = [
  {
    mark: "jmu" as const,
    school: "James Madison University",
    degree: "B.S. Computer Science, Data Analytics minor",
    details: "Expected May 2028, 3.52 GPA, Spring 2026 Dean’s List",
  },
  {
    mark: "methodist" as const,
    school: "Methodist University",
    degree: "B.S. Information Technology",
    details: "Aug 2024 – May 2025, 3.87 GPA",
  },
];

export const certifications = [
  { mark: "azure", label: "Azure Fundamentals (AZ-900)" },
  { mark: "python", label: "Python Certification — Python Institute (PCEP)" },
  { mark: "dataops", label: "DataOps Fundamentals" },
] as const;

export const outsideCode = {
  beforeSchool: "I started playing baseball at five and played my freshman year at",
  school: "Methodist University",
  afterSchool: "before transferring to JMU. These days, I play golf and pickleball. I spend a lot of time with my friends, my girlfriend Krystiana, and my boxer Bailey. My dad and I are both into watches, and I love going shopping with my mom. If I weren’t a software engineer, I’d probably be in architectural engineering.",
};
