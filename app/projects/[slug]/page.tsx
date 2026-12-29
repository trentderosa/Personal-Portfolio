import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import { Links, PrivateRepo } from "../../links";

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
  const sections = [
    { title: "The Problem", paragraphs: project.problem },
    { title: "What I Built", paragraphs: project.built },
    { title: "Architecture/Tradeoffs", paragraphs: project.architecture },
    { title: "Results", paragraphs: project.results },
  ];

  return (
    <article className="mx-auto max-w-3xl py-10 sm:py-16">
      <Link href="/#work" className="font-medium text-accent hover:underline">
        ← Selected Work
      </Link>
      <h1 className="my-10 text-4xl sm:text-6xl">{project.title}</h1>
      <section className="case-section">
        <h2>Summary</h2>
        <p className="text-lg sm:text-xl">{project.summary}</p>
      </section>
      {project.stack && project.stack.length > 0 && (
        <section className="case-section">
          <h2>Stack</h2>
          <ul className="flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <li key={item} className="rounded bg-tint px-2.5 py-1 text-sm font-medium">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
      {(project.links?.length || project.privateRepo) && (
        <section className="case-section">
          <h2>Links</h2>
          {project.links && <Links links={project.links} />}
          {project.privateRepo && <PrivateRepo />}
        </section>
      )}
      {sections.map(({ title, paragraphs }) =>
        paragraphs?.length ? (
          <section key={title} className="case-section">
            <h2>{title}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ) : null,
      )}
    </article>
  );
}
