import type { Project } from "../project";

const liveUrl = "https://cortex-engine.com";
const repoUrl = "https://github.com/trentderosa/Cortex-Engine";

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
    kind: "cortex",
    local: [
      {
        id: "ui", tone: "cyan",
        title: "Cortex Workspace UI & FastAPI",
        subtitle: "Cortex / Cortex Code modes · SQLite",
        detail: "Local-only web workspace with collapsible project folders, Chat vs. Code mode switching, and a local SQLite database—zero external API calls.",
      },
      {
        id: "agent", tone: "cyan",
        title: "Local Agent Runtime (Ollama)",
        subtitle: "qwen4:35b-a3b · Native effort · Tool loop",
        detail: "Runs locally on Apple Silicon unified memory with configurable thinking effort, smart file-context retention, and Full Autonomy mode.",
      },
      {
        id: "workspace", tone: "cyan",
        title: "Confined Workspace & Approvals",
        subtitle: "Diff cards · Snapshot undo · Secret guard",
        detail: "Confines reads and edits to the active project folder, blocks .env/secrets and path escapes, and supports per-edit diff approvals with instant snapshot rollback.",
      },
      {
        id: "vault", tone: "violet",
        title: "Host Git/GitHub & Keychain Vault",
        subtitle: "Host-only PR/merge · macOS Keychain fill",
        detail: "Runs git/gh branch, PR, and merge tools strictly on the host and fills macOS Keychain logins into the browser on exact HTTPS origins without ever exposing passwords to the LLM.",
      },
      {
        id: "sandbox", tone: "amber",
        title: "Ephemeral Multi-Language Sandbox",
        subtitle: "Python · Node · C (ASan) · Java (JUnit 5)",
        detail: "Executes compilers, linters (ruff, gcc -Wall -Werror, javac), and test suites on a filtered workspace copy with zero network access and zero host credentials.",
      },
      {
        id: "review", tone: "violet",
        title: "Independent Reviewer & SHA Gate",
        subtitle: "gemma4:31b audit · Anti-fake-test · SHA lock",
        detail: "Audits the full PR diff using a second local model family (gemma4:31b), blocks hard-coded fake tests, and unlocks host merge only for the exact reviewed commit SHA after green checks.",
      },
      {
        id: "desktop", tone: "teal",
        title: "Watchable Linux Desktop & Chromium",
        subtitle: "Authenticated localhost stream · SSRF block",
        detail: "Runs a persistent Xvfb + Chromium browser in an isolated Linux VM streamed through Cortex's authenticated session, with SSRF/LAN blocking, untrusted-content framing, and Vault/human sign-in handoff.",
      },
    ],
    hosted: [
      {
        id: "ui", tone: "cyan",
        title: "Cortex Engine Web UI",
        subtitle: "Project folders · Chat workspaces · Inline citations",
        detail: "Multi-project web workspace with collapsible project folders, streaming chat, and clickable source citations.",
      },
      {
        id: "api", tone: "indigo",
        title: "FastAPI Orchestration Layer",
        subtitle: "Auth · Rate limits · LOCAL_ONLY=false",
        detail: "Hosted on Render; enforces session auth, project-level access control, and strict route gating so local-only tools are unreachable.",
      },
      {
        id: "rag", tone: "indigo",
        title: "Sources-Only RAG & Grounding",
        subtitle: "Chunk retrieval · Strict citation binding",
        detail: "Retrieves uploaded project documents and binds answers strictly to verified sources with inline citations—no ungrounded fabrication.",
      },
      {
        id: "store", tone: "indigo",
        title: "Supabase Postgres Store",
        subtitle: "Users · Projects · Chats · Document chunks",
        detail: "Dedicated Supabase Postgres database persisting workspaces, chat history, and indexed project files across sessions.",
      },
      {
        id: "cloud", tone: "green",
        title: "Cloud LLM & Web Search",
        subtitle: "Hosted model API · Formatted web citations",
        detail: "Handles synthesis and optional live web search with clean Markdown citation links when running in hosted mode.",
      },
      {
        id: "blocked", tone: "rose",
        title: "Local-Only Surface (Hard-Gated)",
        subtitle: "Ollama · Micro-VMs · Desktop VM · Keychain · Git/GH",
        tag: "403 FORBIDDEN",
        detail: "Every local execution, VM, browser, Vault, and Git/GitHub endpoint is hard-blocked (403) at the API boundary in hosted mode.",
      },
    ],
  },
  architecture: [
    "The default mode runs locally on 127.0.0.1 with Ollama and web search off. The opt-in hosted mode at cortex-engine.com runs on Render with Supabase Postgres and Stripe.",
    "On Apple Silicon, Ollama runs qwen4:35b-a3b on the host. An offline Linux micro-VM runs compilers and tests on a filtered copy of the workspace. A second local model, gemma4:31b, reviews the code. Merge gates check the commit SHA.",
  ],
} satisfies Project;
