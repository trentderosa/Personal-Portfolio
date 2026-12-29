import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Lab" };

export default function Lab() {
  return (
    <article className="case-study mx-auto max-w-[960px]">
      <Link href="/" className="text-sm font-medium text-accent hover:underline">
        ← Back to portfolio
      </Link>
      <h1>Lab</h1>
      <section className="case-section border-t border-line">
        <h2>Local AI Setup</h2>
        <p>
          I run local models on Apple Silicon with Ollama. I use <code>qwen4:35b-a3b</code> for
          coding in Local Cortex and <code>gemma4:31b</code> for independent review of that
          code. Simmer uses <code>llama3.2</code>. I also run a multi-agent Claude Code
          workflow on macOS.
        </p>
      </section>
      <section className="case-section border-t border-line">
        <h2>How This Site Is Built</h2>
        <p>
          I built this site with the Next.js App Router, TypeScript, and Tailwind CSS.
          GitHub Pages serves the static export. My Cursor + Codex workflow pairs
          implementation by <code>gpt-6.3-astra</code> with independent review
          by <code>gpt-6.2-sol</code> and automated PR readiness checks.
        </p>
      </section>
      <section className="case-section border-t border-line">
        <h2>On the Bench Next</h2>
        <p>
          I plan to add C and Java sandboxes and a watchable VM desktop to Local Cortex
          and expand the ETF universe for my paper trading research engine. I’ll return
          to Greystone in Summer 2027 as a Full Stack Engineer Intern.
        </p>
      </section>
    </article>
  );
}
