import Link from "next/link";
import Icon from "./Icon";
import ProjectPlanet, { hasPlanet } from "./ProjectPlanet";
import ProjectVisual from "./ProjectVisual";
import type { Project } from "@/app/data/projects";

export default function ProjectCard({
  project,
  headingLevel = "h3",
  eager = false,
  wide = false,
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  /** Load the preview right away. For cards visible before any scrolling. */
  eager?: boolean;
  /** Fill the whole row on large screens. */
  wide?: boolean;
}) {
  const Heading = headingLevel;
  const externalUrl = project.website || project.repository;
  const externalLabel = project.website
    ? "Visit live site"
    : project.repository.includes("figma.com")
      ? "Open Figma file"
      : "View source";

  return (
    <article className={`work-card${wide ? " work-card-wide" : ""}`}>
      <Link href={`/project/${project.slug}`} className="work-card-main">
        <ProjectVisual
          slug={project.slug}
          title={project.title}
          cover={project.cover}
          eager={eager}
          wide={wide}
        />
        <div className="work-card-copy">
          <div className="work-card-heading">
            <Heading>
              {hasPlanet(project.slug) && <ProjectPlanet slug={project.slug} place="card" />}
              {project.title}
            </Heading>
            <span className="work-card-arrow" aria-hidden="true">
              <Icon name="arrow-up-right" />
            </span>
          </div>
          <p>{project.summary}</p>
          <p className="work-card-meta">
            {project.category}, {project.year}
          </p>
        </div>
      </Link>
      <a
        href={externalUrl}
        target="_blank"
        rel="noreferrer"
        className="work-card-external"
        aria-label={`${externalLabel} — ${project.title}`}
      >
        {externalLabel}
        <span aria-hidden="true">
          <Icon name="arrow-up-right" />
        </span>
      </a>
    </article>
  );
}
