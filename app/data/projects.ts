import projectData from "@/public/api/project.json";

export type ProjectImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type Project = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  cover: string;
  gallery: ProjectImage[];
  story?: { problem: string; approach: string; result: string };
  repository: string;
  website: string;
  category: string;
  year: string;
  role: string;
  tag: string[];
  featured: boolean;
};

export const projects: Project[] = projectData;
export const featuredProjects = projects.filter((project) => project.featured);
