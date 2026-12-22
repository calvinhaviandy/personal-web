import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Icon from "@/app/components/Icon";
import ProjectVisual from "@/app/components/ProjectVisual";
import { projects } from "@/app/data/projects";
import { sharedOpenGraph } from "@/app/data/site";
import type { Metadata } from "next";

interface Params {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) return { title: "Project" };

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/project/${project.slug}` },
    openGraph: {
      ...sharedOpenGraph,
      title: `${project.title} — Calvin Haviandy`,
      description: project.summary,
      url: `/project/${project.slug}`,
    },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projects[projectIndex];

  if (!project) notFound();

  const nextProject = projects[(projectIndex + 1) % projects.length];
  const sourceLabel = project.repository.includes("figma.com") ? "Open Figma file" : "View source";

  return (
    <main className="detail-page" id="top">
      <div className="detail-content">
        <Link href="/project" className="back-link">
          <Icon name="arrow-left" /> All projects
        </Link>
        <p className="project-detail-label">
          PROJECT {String(projectIndex + 1).padStart(2, "0")} / {project.year}
        </p>
        <h1 className="detail-heading">
          {project.title}
          <span className="title-period">.</span>
        </h1>
        <p className="detail-summary">{project.summary}</p>

        <div className="detail-actions">
          {project.website && (
            <Link
              href={project.website}
              target="_blank"
              rel="noreferrer"
              className="detail-action primary"
            >
              Visit live site{" "}
              <span aria-hidden="true">
                <Icon name="arrow-up-right" />
              </span>
            </Link>
          )}
          <Link
            href={project.repository}
            target="_blank"
            rel="noreferrer"
            className={`detail-action${project.website ? "" : " primary"}`}
          >
            {sourceLabel}{" "}
            <span aria-hidden="true">
              <Icon name="arrow-up-right" />
            </span>
          </Link>
        </div>

        <div className="detail-visual-wrap">
          <ProjectVisual slug={project.slug} title={project.title} cover={project.cover} eager />
        </div>

        <div className="detail-body">
          <dl className="detail-meta">
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{project.category}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.tag.join(" / ")}</dd>
            </div>
          </dl>
          <p className="detail-description">{project.description}</p>
        </div>

        {project.story && (
          <div className="detail-story">
            <section>
              <h2>The problem</h2>
              <p>{project.story.problem}</p>
            </section>
            <section>
              <h2>What I did</h2>
              <p>{project.story.approach}</p>
            </section>
            <section>
              <h2>Where it is now</h2>
              <p>{project.story.result}</p>
            </section>
          </div>
        )}

        {project.gallery.length > 0 && (
          <section className="detail-gallery" aria-label={`${project.title} screens`}>
            {project.gallery.map((image, index) => (
              <figure key={image.src}>
                <Image
                  src={`/image/project/${image.src}`}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes={
                    index === 0
                      ? "(max-width: 1200px) 100vw, 1120px"
                      : "(max-width: 839px) 100vw, 550px"
                  }
                />
                <figcaption>{image.caption}</figcaption>
              </figure>
            ))}
          </section>
        )}
      </div>

      <Link href={`/project/${nextProject.slug}`} className="next-project">
        <span>
          <small>Next project</small>
          <strong>{nextProject.title}</strong>
        </span>
        <span aria-hidden="true">
          <Icon name="arrow-up-right" />
        </span>
      </Link>
    </main>
  );
}
