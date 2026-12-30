import type { Project } from "../project";

const liveUrl = "https://cortex-engine.com";
const repoUrl = "https://github.com/trentderosa/gpt-project";

export default {
  slug: "cortex-engine",
  title: "Cortex Engine + Local Cortex",
  summary:
    "Local-first AI workspace with source-only document citations and an autonomous local coding agent running in a loop inside its own offline Linux VM on Apple Silicon.",
  liveUrl,
  repoUrl,
  demoVideo: {
    src: "/demos/cortex-local.mp4",
    label: "Watch Local Cortex Demo",
    caption: "Local Cortex on Apple Silicon, from the UI to the offline Linux VM coding loop.",
    note: "This demo runs locally. The hosted app uses the opt-in hosted mode.",
  },
  stack: [
    "Ollama", "Render", "Supabase Postgres", "Stripe", "Linux",
    "Apple container runtime", "qwen4:35b-a3b", "gemma4:31b", "pytest", "ruff",
  ],
  links: [
    { label: "Website", href: liveUrl },
    { label: "GitHub", href: repoUrl },
  ],
  built: [
    "Cortex Engine uses sources-only retrieval-augmented generation (RAG). Answers include clickable page and slide citations. The system refuses prompt injections.",
    "Local Cortex runs an autonomous coding loop. It creates Git branches and pull requests, reads failed CI logs, and iterates on the code. One click restores a snapshot with Undo.",
  ],
  diagram: {
    nodes: [
      { title: "Cortex Engine UI & FastAPI", subtitle: "Workspaces, RAG citations, local/hosted" },
      { title: "Local Agent Loop (qwen4:35b-a3b)", subtitle: "Ollama tool calling, effort levels" },
      { title: "Confined Workspace & Approvals", subtitle: "Diff cards, snapshot undo, secret guard" },
      { title: "Offline Linux Micro-VM", subtitle: "Apple container (--network none), tests" },
      { title: "Cross-Model Reviewer & Gate", subtitle: "gemma4:31b diff audit, SHA checks" },
      { title: "Host Git/GitHub & Desktop VM", subtitle: "Host-only PR/CI, isolated Chromium + Vault" },
    ],
    edges: [
      { from: 1, to: 2, label: "prompt & context" },
      { from: 2, to: 3, label: "read/search & diffs" },
      { from: 3, to: 4, label: "filtered copy → tests" },
      { from: 4, to: 2, label: "test/lint output → fix loop" },
      { from: 3, to: 5, label: "PR diff + commit SHA" },
      { from: 5, to: 6, label: "approved SHA + CI → merge" },
    ],
    note: "Hosted mode (cortex-engine.com): Render + Postgres + Sources-Only RAG; local VM/Git/Vault routes disabled (403)",
  },
  architecture: [
    "The default mode runs locally on 127.0.0.1 with Ollama and web search off. The opt-in hosted mode at cortex-engine.com runs on Render with Supabase Postgres and Stripe.",
    "On Apple Silicon, Local Cortex runs qwen4:35b-a3b in its own offline Linux micro-VM using the Apple container runtime, with pytest and ruff. A second local model, gemma4:31b, reviews the code. Merge gates check the commit SHA.",
  ],
  results: ["Local Cortex passed 24/24 (100%) live local coding evaluations."],
} satisfies Project;
