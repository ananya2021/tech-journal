import fs from "fs";
import path from "path";
import matter from "gray-matter";

import type { Project, ProjectMeta, ProjectStatus } from "@/types/project";
import { getMdxFilenames, calculateReadingTime, sortByDateDesc } from "@/lib/content";

const PROJECTS_DIRECTORY = path.join(process.cwd(), "content", "projects");

const VALID_STATUSES: ProjectStatus[] = ["in-progress", "completed", "archived"];

function normalizeStatus(value: unknown): ProjectStatus {
  return (VALID_STATUSES as string[]).includes(value as string)
    ? (value as ProjectStatus)
    : "in-progress";
}

function parseFile(filename: string): Project {
  const slug = filename.replace(/\.mdx$/, "");
  const fullPath = path.join(PROJECTS_DIRECTORY, filename);
  const rawContent = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(rawContent);

  const started =
    (data.started as string) ?? new Date().toISOString().slice(0, 10);

  return {
    slug,
    title: (data.title as string) ?? "Untitled Project",
    description: (data.description as string) ?? "",
    status: normalizeStatus(data.status),
    started,
    updated: (data.updated as string) ?? started,
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    featured: Boolean(data.featured),
    readingTime: calculateReadingTime(content),
    content,
  };
}

function stripContent(project: Project): ProjectMeta {
  const { content, ...meta } = project;
  return meta;
}

export function getAllProjects(): Project[] {
  const filenames = getMdxFilenames(PROJECTS_DIRECTORY);
  const projects = filenames.map(parseFile);
  return sortByDateDesc(projects, (project) => project.started);
}

export function getAllProjectMetas(): ProjectMeta[] {
  return getAllProjects().map(stripContent);
}

export function getProjectBySlug(slug: string): Project | undefined {
  const filenames = getMdxFilenames(PROJECTS_DIRECTORY);
  const filename = filenames.find((f) => f.replace(/\.mdx$/, "") === slug);
  if (!filename) return undefined;
  return parseFile(filename);
}

export interface ProjectsByStatus {
  "in-progress": ProjectMeta[];
  completed: ProjectMeta[];
  archived: ProjectMeta[];
}

export function getProjectsGroupedByStatus(): ProjectsByStatus {
  const metas = getAllProjectMetas();
  return {
    "in-progress": metas.filter((p) => p.status === "in-progress"),
    completed: metas.filter((p) => p.status === "completed"),
    archived: metas.filter((p) => p.status === "archived"),
  };
}

export function getProjectsDirectory(): string {
  return PROJECTS_DIRECTORY;
}