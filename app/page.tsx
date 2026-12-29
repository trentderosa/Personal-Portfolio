import Link from "next/link";
import { projects } from "@/content/projects";
import {
  bio, certifications, education, experience, moreProjects, name, profileLinks, subtitle,
} from "@/content/site";
import Illustration from "./illustration";
import { Links, PrivateRepo } from "./links";

function SelectedWork() {
  return (
    <section id="work" className="home-section">
      <h2>Selected Work</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((project, index) => (
          <article key={project.slug} className="project-card">
            <div aria-hidden="true" className="mb-5 flex items-center justify-between text-accent">
              <span className="font-mono text-sm font-semibold tracking-wide">
                {String(index + 1).padStart(2, "0")}
              </span>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </div>
            <h3 className="text-xl sm:text-2xl">
              <Link href={`/projects/${project.slug}/`} className="after:absolute after:inset-0">
                {project.title}
              </Link>
            </h3>
            <p className="mt-3 grow">{project.summary}</p>
            {project.links && <div className="mt-5 text-sm"><Links links={project.links} /></div>}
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
      <ol className="ml-1.5 border-l border-line">
        {experience.map(({ title, dates, description }) => (
          <li key={title} className="relative grid gap-2 pb-10 pl-6 last:pb-0 sm:pl-9 md:grid-cols-[13rem_1fr]">
            <span aria-hidden="true" className="absolute top-2 -left-1.5 size-3 rounded-full bg-accent" />
            <span className="pt-0.5 text-sm font-medium text-accent">{dates}</span>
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
    <section className="home-section">
      <h2>More Projects</h2>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        {moreProjects.map(({ title, summary, links }) => (
          <article key={title}>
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
      <section className="grid items-center gap-8 py-14 md:grid-cols-[1.65fr_1fr] lg:gap-14 lg:py-16">
        <div>
          <h1 className="text-[clamp(2.75rem,7.1vw,5.25rem)]">{name}</h1>
          <p className="mt-5 text-lg font-medium text-pretty text-ink sm:text-xl">{subtitle}</p>
          <p className="mt-4 text-pretty sm:text-lg">{bio}</p>
          <div className="mt-6"><Links links={profileLinks} /></div>
        </div>
        <Illustration />
      </section>
      <SelectedWork />
      <Experience />
      <MoreProjects />
      <Education />
    </>
  );
}
