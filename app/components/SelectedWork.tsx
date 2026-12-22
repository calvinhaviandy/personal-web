import Link from "next/link";
import ProjectJourney from "./ProjectJourney";
import ProjectPlanet from "./ProjectPlanet";
import { featuredProjects, projects } from "@/app/data/projects";

const otherProjects = projects.filter((project) => !project.featured);

export default function SelectedWork() {
  return (
    <>
      <ProjectJourney projects={featuredProjects} />
      <div className="content-section journey-end">
        <ul className="next-planets" aria-label="More projects">
          {otherProjects.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={`/project/${slug}`}>
                <ProjectPlanet slug={slug} place="next" />
                {title}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/project" className="archive-link">
          View all {projects.length} projects
        </Link>
      </div>
    </>
  );
}
