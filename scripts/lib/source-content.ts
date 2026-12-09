import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import type { CollectionDefinition } from "@/types/collection";
import type { ProjectDefinition, ProjectStatus } from "@/types/project";
import type { ResearchStatus } from "@/types/research";

export interface SourceCollection extends CollectionDefinition {
  icon: string | null;
}

export type SourceProject = ProjectDefinition;

export interface SourcePost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  tags: string[];
  collectionSlug: string | null;
  projectSlug: string | null;
  orderIndex: number | null;
  status: "draft" | "published";
  updatedAt: Date;
  publishedAt: Date | null;
  warnings: string[];
}

export interface SourceResearchNote {
  slug: string;
  title: string;
  description: string;
  status: ResearchStatus;
  tags: string[];
  completed: boolean;
  draft: boolean;
  content: string;
  updatedAt: Date;
}

export interface ParsedSourceContent {
  collections: SourceCollection[];
  projects: SourceProject[];
  posts: SourcePost[];
  researchNotes: SourceResearchNote[];
  discrepancies: string[];
}

export function normalizeDateString(value: unknown, fallback?: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  if (fallback && /^\d{4}-\d{2}-\d{2}$/.test(fallback)) {
    return fallback;
  }
  throw new Error(`Invalid date value encountered: ${String(value)}`);
}

function normalizeTimestamp(value: unknown, fallbackDate: string): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value.trim());
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date(`${fallbackDate}T00:00:00.000Z`);
}

function getMdxFilenames(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".mdx"))
    .sort();
}

export function readSourceContent(rootDir = process.cwd()): ParsedSourceContent {
  const discrepancies: string[] = [];

  const collectionsPath = path.join(rootDir, "content", "meta", "collections.json");
  const rawCollections = JSON.parse(
    fs.readFileSync(collectionsPath, "utf-8")
  ) as Array<CollectionDefinition & { icon?: string | null }>;

  const collections: SourceCollection[] = rawCollections.map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: typeof c.icon === "string" && c.icon.trim() ? c.icon.trim() : null,
  }));

  const projectsPath = path.join(rootDir, "content", "meta", "projects.json");
  const rawProjects = JSON.parse(
    fs.readFileSync(projectsPath, "utf-8")
  ) as ProjectDefinition[];

  const projects: SourceProject[] = rawProjects.map((p) => {
    const status: ProjectStatus =
      p.status === "completed" ? "completed" : "ongoing";
    if (p.status !== "completed" && p.status !== "ongoing") {
      discrepancies.push(`Project ${p.slug} had unexpected status "${String(p.status)}"`);
    }
    return {
      slug: p.slug,
      title: p.title,
      description: p.description,
      status,
      techStack: Array.isArray(p.techStack) ? p.techStack : [],
      timeline: p.timeline || "2026 — Present",
      overview: p.overview ?? p.description ?? "",
      progress: typeof p.progress === "number" ? p.progress : 0,
    };
  });

  const posts: SourcePost[] = [];
  const seenPostSlugs = new Set<string>();

  const postDirs: Array<{ dir: string; dirStatus: "published" | "draft" }> = [
    { dir: path.join(rootDir, "content", "journal"), dirStatus: "published" },
    { dir: path.join(rootDir, "content", "drafts"), dirStatus: "draft" },
  ];

  for (const { dir, dirStatus } of postDirs) {
    for (const filename of getMdxFilenames(dir)) {
      const slug = filename.replace(/\.mdx$/, "");
      if (seenPostSlugs.has(slug)) {
        discrepancies.push(`Duplicate post slug across journal/drafts: ${slug}`);
      }
      seenPostSlugs.add(slug);

      const fullPath = path.join(dir, filename);
      const raw = fs.readFileSync(fullPath, "utf-8");
      const { data, content } = matter(raw);
      const warnings: string[] = [];

      const expectedDraft = dirStatus === "draft";
      if (typeof data.draft === "boolean" && data.draft !== expectedDraft) {
        const msg = `Post ${slug} in ${dirStatus} directory has conflicting frontmatter draft=${String(data.draft)}`;
        warnings.push(msg);
        discrepancies.push(msg);
      }
      if (typeof data.status === "string" && data.status !== dirStatus) {
        const msg = `Post ${slug} in ${dirStatus} directory has conflicting frontmatter status=${data.status}`;
        warnings.push(msg);
        discrepancies.push(msg);
      }

      const date = normalizeDateString(data.date);
      const updatedAt = normalizeTimestamp(data.updatedAt ?? data.date, date);
      const collectionSlug =
        typeof data.collection === "string" && data.collection.trim()
          ? data.collection.trim()
          : null;

      if (dirStatus === "published" && !collectionSlug) {
        discrepancies.push(`Published post ${slug} is missing collection`);
      }

      posts.push({
        slug,
        title: (typeof data.title === "string" && data.title.trim()) || "Untitled Entry",
        excerpt: typeof data.excerpt === "string" ? data.excerpt : "",
        content,
        date,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        collectionSlug,
        projectSlug:
          typeof data.project === "string" && data.project.trim()
            ? data.project.trim()
            : null,
        orderIndex: typeof data.order === "number" ? data.order : null,
        status: dirStatus,
        updatedAt,
        publishedAt: dirStatus === "published" ? updatedAt : null,
        warnings,
      });
    }
  }

  const researchDir = path.join(rootDir, "content", "research");
  const validStatuses = new Set<ResearchStatus>([
    "idea",
    "researching",
    "building",
    "completed",
    "archived",
  ]);
  const researchNotes: SourceResearchNote[] = [];

  for (const filename of getMdxFilenames(researchDir)) {
    const slug = filename.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(researchDir, filename), "utf-8");
    const { data, content } = matter(raw);

    const status = (
      typeof data.status === "string" && validStatuses.has(data.status as ResearchStatus)
        ? data.status
        : "idea"
    ) as ResearchStatus;
    if (typeof data.status === "string" && !validStatuses.has(data.status as ResearchStatus)) {
      discrepancies.push(`Research ${slug} has invalid status "${data.status}"`);
    }

    const fallbackDate = "2026-07-13";
    const updatedAt = normalizeTimestamp(data.updatedAt, fallbackDate);

    researchNotes.push({
      slug,
      title: (typeof data.title === "string" && data.title.trim()) || "Untitled Idea",
      description: typeof data.description === "string" ? data.description : "",
      status,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      completed: Boolean(data.completed),
      draft: Boolean(data.draft),
      content,
      updatedAt,
    });
  }

  return {
    collections,
    projects,
    posts,
    researchNotes,
    discrepancies,
  };
}
