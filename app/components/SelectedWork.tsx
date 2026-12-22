import Link from "next/link";
import ProjectJourney from "./ProjectJourney";
import { featuredProjects, projects } from "@/app/data/projects";

export default function SelectedWork() {
  return (
    <>
      <ProjectJourney projects={featuredProjects} />
      <div className="content-section journey-end">
        <Link href="/project" className="archive-link">
          View all {projects.length} projects
        </Link>
      </div>
    </>
  );
}
