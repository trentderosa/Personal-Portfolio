import Link from "next/link";
import type { Project } from "@/content/project";
import { projects } from "@/content/projects";
import {
  bio, certifications, education, experience, moreProjects, name, outsideCode, profileLinks, subtitle,
} from "@/content/site";
import ProjectPlate from "./project-plate";
import ChipLink from "./chip-link";
import Illustration from "./illustration";
import { Links, PrivateRepo } from "./links";
import { resolveDemo } from "./demo-video";

function ProjectCardLinks({ project }: { project: Project }) {
  const links = [...(project.links ?? [])];
  const demo = resolveDemo(project.demoVideo);
  if (demo) {
    links.push({
      label: demo.label,
      href: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/projects/${project.slug}/#demo`,
    });
  }
  if (!links.length) return null;
  return <div className="mt-5 text-sm"><Links links={links} /></div>;
}

function SelectedWork() {
  return (
    <section id="work" className="home-section">
      <div className="section-title">
        <h2>Selected Work</h2>
        <span className="label">Flagship Case Studies</span>
      </div>
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-y-16">
        {projects.map((project, index) => (
          <article key={project.slug} className="project-card">
            <ProjectPlate slug={project.slug} index={index} />
            <h3 className="mt-5 flex items-start justify-between gap-3">
              <Link href={`/projects/${project.slug}/`} className="after:absolute after:inset-0">
                {project.title}
              </Link>
              <svg aria-hidden="true" className="arrow mt-1 shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </h3>
            <p className="mt-2 grow text-pretty">{project.summary}</p>
            <ProjectCardLinks project={project} />
            {project.privateRepo && <div className="mt-5 text-sm"><PrivateRepo /></div>}
          </article>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="home-section">
      <h2>Experience Timeline</h2>
      <ol className="timeline">
        {experience.map(({ title, dates, description }) => (
          <li key={title} className="relative grid gap-3 pb-12 pl-6 last:pb-0 sm:pl-9 md:grid-cols-[14rem_1fr]">
            <span aria-hidden="true" className="marker" />
            <span className="pt-1 font-mono text-sm text-accent">{dates}</span>
            <div>
              <h3>{title}</h3>
              <p className="mt-2">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function MoreProjects() {
  return (
    <section className="home-section more">
      <h2>More Projects</h2>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        {moreProjects.map(({ title, summary, links }) => (
          <article key={title} className="border-t border-line pt-5">
            <h3>{title}</h3>
            <p className="mt-2 mb-4">{summary}</p>
            {links && <Links links={links} />}
          </article>
        ))}
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education" className="home-section">
      <h2>Education &amp; Certifications</h2>
      <div className="grid gap-7 lg:grid-cols-[1.25fr_1fr_1fr]">
        {education.map(({ school, degree, details }) => (
          <div key={school}>
            <h3>{school}</h3>
            <p className="mt-2">{degree}</p>
            <p className="mt-1 text-sm">{details}</p>
          </div>
        ))}
        <div>
          <h3>Certifications</h3>
          <ul className="mt-2 leading-relaxed text-muted">
            {certifications.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>{name}</h1>
          <p className="mt-6 text-lg font-medium text-pretty text-ink lg:text-xl">{subtitle}</p>
          <p className="mt-4 text-pretty sm:text-lg">{bio}</p>
          <div className="mt-7"><Links links={profileLinks} /></div>
        </div>
        <ChipLink><Illustration /></ChipLink>
      </section>
      <SelectedWork />
      <Experience />
      <MoreProjects />
      <Education />
      <section className="grid gap-5 border-t border-line py-12 sm:py-16 md:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl">Outside Code</h2>
        <p className="max-w-[65ch] text-pretty">{outsideCode}</p>
      </section>
    </>
  );
}
