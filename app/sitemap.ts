import { projects } from "@/app/data/projects";
import { siteUrl } from "@/app/data/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/project` },
    ...projects.map((project) => ({ url: `${siteUrl}/project/${project.slug}` })),
  ];
}
