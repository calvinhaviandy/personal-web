import Link from "next/link";
import ProjectCard from "./ProjectCard";
import { featuredProjects, projects } from "@/app/data/projects";

export default function SelectedWork() {
  return (
    <section id="work" className="content-section" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">
        Things I&apos;ve built<span className="title-period">.</span>
      </h2>
      <p className="section-intro">A few projects from code, design, and everything in between.</p>

      <div className="project-list">
        {featuredProjects.map((project, index) => (
          <ProjectCard project={project} wide={index === 0} key={project.slug} />
        ))}
      </div>

      <Link href="/project" className="archive-link">
        View all {projects.length} projects
      </Link>
    </section>
  );
}
