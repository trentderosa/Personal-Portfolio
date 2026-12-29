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
          On macOS, I use Claude Code, Codex, and Cursor for multi-agent workflows.
          I also run local models with Ollama on Apple Silicon for projects like
          Local Cortex and Simmer.
        </p>
      </section>
      <section className="case-section border-t border-line">
        <h2>How This Site Is Built</h2>
        <p>
          I built this site with the Next.js App Router, TypeScript, and Tailwind CSS.
          In my Codex workflow, a coder implements changes, an independent reviewer
          checks the diff, and a researcher investigates blockers. I run automated
          PR readiness checks before merging. GitHub Actions deploys the static
          export to GitHub Pages.
        </p>
      </section>
      <section className="case-section border-t border-line">
        <h2>On the Bench Next</h2>
        <div className="space-y-4">
          <p>
            I’m continually testing and refining Local Cortex so I can use it as
            my daily local AI workspace, from planning through implementation and review.
          </p>
          <p>
            I’m extending paper-trading validation for my Algorithmic Trading Bot.
            My goal is to start trading with live capital by April 2027, only if
            the strategy holds up in testing.
          </p>
          <p>I’ll return to Greystone in Summer 2027 as a Full Stack Engineer Intern.</p>
        </div>
      </section>
    </article>
  );
}
