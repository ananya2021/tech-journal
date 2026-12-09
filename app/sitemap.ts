import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/constants";
import { getAllCollectionDefinitions } from "@/lib/collections";
import { getPublishedPostMetas } from "@/lib/posts";
import { getAllProjects } from "@/lib/projects";
import { getAllResearchNoteMetas } from "@/lib/research";

export const dynamic = "force-dynamic";

function toDate(value: string): Date {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function Sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;

  const [posts, collections, projects, researchNotes] = await Promise.all([
    getPublishedPostMetas(),
    getAllCollectionDefinitions(),
    getAllProjects(),
    getAllResearchNoteMetas({ includeDrafts: false }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/collections`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/projects`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/research`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/dashboard`, changeFrequency: "daily", priority: 0.7 },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/journal/${post.slug}`,
    lastModified: toDate(post.updatedAt || post.date),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((collection) => ({
    url: `${baseUrl}/collections/${collection.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const researchRoutes: MetadataRoute.Sitemap = researchNotes.map((note) => ({
    url: `${baseUrl}/research/${note.slug}`,
    lastModified: toDate(note.updatedAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...postRoutes,
    ...collectionRoutes,
    ...projectRoutes,
    ...researchRoutes,
  ];
}
