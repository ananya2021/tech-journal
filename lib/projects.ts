
import type { PostMeta } from "@/types/post";
import { getAllPostMetas } from "@/lib/posts";
import { readProjectDefinitions } from "@/lib/projects-store";
import type { ProjectDefinition } from "@/types/project";

export const PROJECTS: ProjectDefinition[] = [
  {
    slug: "tech-journal",
    title: "Tech Journal",
    description:
      "A personal learning operating system for documenting AI, programming, research, and technology.",
    status: "ongoing",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MDX"],
    timeline: "2026 — Present",
    overview:
      "Building a notebook-like publishing system with a writing studio, collections, and project tracking, all backed by the filesystem instead of a database.",
    progress: 65,
  },
  {
    slug: "turboquant",
    title: "TurboQuant",
    description:
      "Experiments in fast approximate nearest neighbor search for large-scale vector retrieval.",
    status: "ongoing",
    techStack: ["Python", "Rust", "FAISS"],
    timeline: "2026 — Present",
    overview:
      "Investigating quantization-first filtering strategies to speed up ANN search at scale, with a focus on recall under real-world embedding distributions.",
    progress: 30,
  },
];

export function getAllProjects(): ProjectDefinition[] {
  return readProjectDefinitions();
}

export function getProjectBySlug(slug: string): ProjectDefinition | undefined {
  return readProjectDefinitions().find((project) => project.slug === slug);
}

export function getJournalsForProject(projectSlug: string): PostMeta[] {
  return getAllPostMetas()
    .filter((post) => post.project === projectSlug)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export type ProjectsByStatus = Record<
  "ongoing" | "completed",
  ProjectDefinition[]>