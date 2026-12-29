import type { Project } from "../project";

export default {
  slug: "client-ai-systems",
  title: "Client AI Systems",
  summary:
    "Anonymized AI onboarding agents, swappable CRM integrations, member re-engagement demos, and operational dashboards built and demoed for SMB clients.",
  stack: [
    "React 19", "TypeScript", "Zod", "SQLite", "pdf-lib", "unpdf", "mammoth",
    "OpenAI", "Next.js 16", "Recharts", "Cloudflare Workers", "D1", "Drizzle",
  ],
  built: [
    "I ran discovery calls, scoped solutions with stakeholders, and gave live demos.",
    "For a financial advisory client, I built an agent that generates onboarding packets from notes and statements. The build also includes Everyday Helpers agents.",
    "For a fitness franchise, I built a member re-engagement demo and a performance dashboard for two locations. I also provided AI Foundations training for staff.",
  ],
  architecture: [
    "The onboarding agent uses React 19, TypeScript, Zod, SQLite, pdf-lib, unpdf, mammoth, and OpenAI. It supports swappable CRM adapters and idempotent sync. An action ledger lets users edit actions before approval.",
    "The member re-engagement demo uses Next.js 16, React 19, and Recharts. The two-location dashboard uses Cloudflare Workers, D1, and Drizzle.",
  ],
} satisfies Project;
