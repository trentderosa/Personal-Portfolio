import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import ArchitectureDiagram from "../../architecture-diagram";
import DemoVideo, { resolveDemo } from "../../demo-video";
import { Links, linkTarget, PrivateRepo } from "../../links";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getProject(params: Props["params"]) {
  const { slug } = await params;
  return projects.find((project) => project.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(params);
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject(params);
  const demo = resolveDemo(project.demoVideo);
  const links = [...(project.links ?? [])];
  if (project.repoUrl && !links.some(({ href }) => href === project.repoUrl)) {
    links.push({ label: "Repository", href: project.repoUrl });
  }
  const sections = [
    { title: "The Problem", content: project.problem },
    { title: project.builtTitle ?? "What I Built", content: project.built },
    {
      title: project.tradeoffs || project.diagram ? "Architecture" : "Architecture/Tradeoffs",
      content: project.architecture,
      callout: true,
      diagram: project.diagram,
    },
    { title: "Tradeoffs", content: project.tradeoffs },
    { title: "Results", content: project.results },
  ];

  return (
    <article className="case-study mx-auto max-w-[960px]">
      <Link href="/#work" className="text-sm font-medium text-accent hover:underline">
        ← Selected Work
      </Link>
      <h1>{project.title}</h1>
      <section>
        <h2 className="label">Summary</h2>
        <p className="mt-2 max-w-[66ch] text-lg text-pretty sm:text-xl">{project.summary}</p>
      </section>
      {(project.liveUrl || demo) && (
        <div className="mt-7 flex flex-wrap gap-3">
          {project.liveUrl && (
            <a className="action primary" href={project.liveUrl} {...linkTarget(project.liveUrl)}>
              Try Live Hosted App <span aria-hidden="true">↗</span>
            </a>
          )}
          {demo && (
            <a className="action" href="#demo">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
                <path fill="currentColor" d="M2 1v12l10-6z" />
              </svg>
              {demo.label}
            </a>
          )}
        </div>
      )}
      <div className="metadata">
        {!!project.stack?.length && (
          <section className="grow">
            <h2 className="label">Stack</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {project.stack.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        )}
        {(links.length > 0 || project.privateRepo) && (
          <section className="shrink-0 space-y-3 text-sm">
            <h2 className="label">Links</h2>
            {links.length > 0 && <Links links={links} />}
            {project.privateRepo && <PrivateRepo />}
          </section>
        )}
      </div>
      {demo && <DemoVideo demo={demo} />}
      {sections.map(({ title, content, callout, diagram }) =>
        content && (!Array.isArray(content) || content.length > 0) ? (
          <section key={title} className={callout ? "case-section callout" : "case-section"}>
            <h2>{title}</h2>
            {diagram && <ArchitectureDiagram diagram={diagram} />}
            <div className={diagram ? "col-span-full max-w-[72ch] space-y-4" : "space-y-4"}>
              {Array.isArray(content) ? (
                content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
              ) : (
                <>
                  <p>{content.overview}</p>
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed sm:text-lg">
                    {content.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                </>
              )}
            </div>
          </section>
        ) : null,
      )}
    </article>
  );
}
