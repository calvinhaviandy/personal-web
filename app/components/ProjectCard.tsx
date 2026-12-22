import Link from "next/link";
import Icon from "./Icon";
import ProjectVisual from "./ProjectVisual";
import type { Project } from "@/app/data/projects";

export default function ProjectCard({
  project,
  index,
  headingLevel = "h3",
  eager = false,
}: {
  project: Project;
  index: number;
  headingLevel?: "h2" | "h3";
  /** Load the preview right away. For cards visible before any scrolling. */
  eager?: boolean;
}) {
  const Heading = headingLevel;
  const externalUrl = project.website || project.repository;
  const externalLabel = project.website
    ? "Visit live site"
    : project.repository.includes("figma.com")
      ? "Open Figma file"
      : "View source";

  return (
    <article className="work-card">
      <Link href={`/project/${project.slug}`} className="work-card-main">
        <ProjectVisual
          slug={project.slug}
          title={project.title}
          cover={project.cover}
          eager={eager}
        />
        <div className="work-card-copy">
          <div className="work-card-heading">
            <span className="work-card-index">{String(index + 1).padStart(2, "0")}</span>
            <Heading>{project.title}</Heading>
            <span className="work-card-arrow" aria-hidden="true">
              <Icon name="arrow-up-right" />
            </span>
          </div>
          <p>{project.summary}</p>
          <p className="work-card-meta">
            {project.category} / {project.year}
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
