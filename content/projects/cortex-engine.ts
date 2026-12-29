import type { Project } from "../project";

export default {
  slug: "cortex-engine",
  title: "Cortex Engine + Local Cortex",
  summary:
    "Local-first AI workspace with source-only document citations and an autonomous local coding agent running in a loop inside its own offline Linux VM on Apple Silicon.",
  stack: [
    "Ollama", "Render", "Supabase Postgres", "Stripe", "Linux",
    "Apple container runtime", "qwen4:35b-a3b", "gemma4:31b", "pytest", "ruff",
  ],
  links: [
    { label: "Website", href: "https://cortex-engine.com" },
    { label: "GitHub", href: "https://github.com/trentderosa/gpt-project" },
  ],
  built: [
    "Cortex Engine uses sources-only retrieval-augmented generation (RAG). Answers include clickable page and slide citations. The system refuses prompt injections.",
    "Local Cortex runs an autonomous coding loop. It creates Git branches and pull requests, reads failed CI logs, and iterates on the code. One click restores a snapshot with Undo.",
  ],
  architecture: [
    "The default mode runs locally on 127.0.0.1 with Ollama and web search off. The opt-in hosted mode at cortex-engine.com runs on Render with Supabase Postgres and Stripe.",
    "On Apple Silicon, Local Cortex runs qwen4:35b-a3b in its own offline Linux micro-VM using the Apple container runtime, with pytest and ruff. A second local model, gemma4:31b, reviews the code. Merge gates check the commit SHA.",
  ],
  results: ["Local Cortex passed 24/24 (100%) live local coding evaluations."],
} satisfies Project;
