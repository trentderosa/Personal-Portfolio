import Link from "next/link";
import type { Project, SiteLink } from "@/content/project";
import { projects } from "@/content/projects";
import {
  bio, certifications, contact, education, emailHref, experience, moreProjects, name,
  outsideCode, profileLinks, subtitle,
} from "@/content/site";
import ProjectPlate from "./project-plate";
import ChipLink from "./chip-link";
import CopyEmail from "./copy-email";
import Illustration from "./illustration";
import MicroMark, { UniversityLogo } from "./micro-mark";
import { Links, linkTarget, PrivateRepo } from "./links";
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
        {experience.map(({ title, dates, description, mark }) => (
          <li key={title} className="relative grid gap-3 pb-12 pl-6 last:pb-0 sm:pl-9 md:grid-cols-[14rem_1fr]">
            <span aria-hidden="true" className="marker" />
            <span className="pt-1 font-mono text-sm text-accent">{dates}</span>
            <div>
              <h3>{mark && <UniversityLogo name={mark} />}{title}</h3>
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
        {education.map(({ school, degree, details, mark }) => (
          <div key={school}>
            <h3><UniversityLogo name={mark} />{school}</h3>
            <p className="mt-2">{degree}</p>
            <p className="mt-1 text-sm">{details}</p>
          </div>
        ))}
        <div>
          <h3>Certifications</h3>
          <ul className="mt-2 leading-relaxed tracking-[-0.015em] text-muted">
            {certifications.map(({ mark, label }) => (
              <li key={mark} className="pl-[22px] -indent-[22px]">
                <MicroMark name={mark} />{label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function PersonalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-line py-12 sm:py-16 md:grid-cols-[1fr_2fr]">
      <h2 className="text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function ContactIcon({ label, href, children }: SiteLink & { children: React.ReactNode }) {
  if (!href) return null;
  return (
    <a href={href} {...linkTarget(href)} aria-label={label} className="grid size-11 place-items-center">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        {children}
      </svg>
    </a>
  );
}

function Contact() {
  return (
    <PersonalSection title="Get in Touch">
      <div>
        {contact.email && (
          <p>
            Let's get in touch:{" "}
            <CopyEmail email={contact.email} />
          </p>
        )}
        <div className="mt-3 -ml-[11px] flex gap-2 text-muted">
          <ContactIcon label="GitHub" href={contact.github}>
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.3c0 .32.22.69.83.58A12 12 0 0 0 12 0Z" />
          </ContactIcon>
          <ContactIcon label="LinkedIn" href={contact.linkedin}>
            <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm3.1 3a1.9 1.9 0 1 0 0 3.8A1.9 1.9 0 0 0 6.1 4ZM4.5 9.3V20h3.2V9.3Zm5.4 0V20h3.2v-5.3c0-1.5.3-2.8 2.1-2.8s1.8 1.6 1.8 2.9V20h3.2v-5.9c0-2.9-.6-5.1-4-5.1-1.6 0-2.7.9-3.2 1.7V9.3Z" />
          </ContactIcon>
          <ContactIcon label="Email" href={emailHref}>
            <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <rect x="1.5" y="4" width="21" height="16" rx="2" />
              <path d="m2 5 10 8L22 5" />
            </g>
          </ContactIcon>
        </div>
      </div>
    </PersonalSection>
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
          <div className="profile-links mt-7"><Links links={profileLinks} /></div>
        </div>
        <ChipLink><Illustration /></ChipLink>
      </section>
      <SelectedWork />
      <Experience />
      <MoreProjects />
      <Education />
      <PersonalSection title="Outside of Code">
        <p className="max-w-[65ch] text-pretty">
          {outsideCode.beforeSchool}{" "}
          <span className="whitespace-nowrap"><MicroMark name="methodist" />{outsideCode.school}</span>{" "}
          {outsideCode.afterSchool}
        </p>
      </PersonalSection>
      <Contact />
    </>
  );
}
