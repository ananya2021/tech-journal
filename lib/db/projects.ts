import "server-only";

import { asc, eq } from "drizzle-orm";

import { getDb, isUniqueViolation } from "@/lib/db/client";
import { getPublishedPostMetas } from "@/lib/db/posts";
import { projects } from "@/lib/db/schema";
import { slugify } from "@/lib/slug";
import type { PostMeta } from "@/types/post";
import type { ProjectDefinition, ProjectStatus } from "@/types/project";

const MAX_SLUG_ATTEMPTS = 50;

export interface CreateProjectData {
  slug?: string;
  title: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  timeline?: string;
  overview?: string;
  progress?: number;
}

function mapRowToProject(row: typeof projects.$inferSelect): ProjectDefinition {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    status: row.status,
    techStack: row.techStack,
    timeline: row.timeline,
    overview: row.overview,
    progress: row.progress,
  };
}

export async function getAllProjects(): Promise<ProjectDefinition[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.createdAt), asc(projects.slug));

  return rows.map(mapRowToProject);
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDefinition | undefined> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, slug))
    .limit(1);

  return row ? mapRowToProject(row) : undefined;
}

export async function getJournalsForProject(
  projectSlug: string
): Promise<PostMeta[]> {
  const published = await getPublishedPostMetas();
  return published.filter((post) => post.project === projectSlug);
}

export async function createProject(
  data: CreateProjectData
): Promise<ProjectDefinition> {
  const db = getDb();
  const baseSlug = data.slug?.trim() || slugify(data.title) || "project";

  let suffix = 1;
  while (suffix <= MAX_SLUG_ATTEMPTS) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    try {
      const now = new Date();
      const [inserted] = await db
        .insert(projects)
        .values({
          slug: candidate,
          title: data.title.trim(),
          description: data.description.trim(),
          status: data.status,
          techStack: data.techStack,
          timeline: data.timeline?.trim() || "2026 — Present",
          overview: data.overview?.trim() || data.description.trim(),
          progress: data.progress ?? 0,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      if (!inserted) {
        throw new Error("Failed to insert project.");
      }
      return mapRowToProject(inserted);
    } catch (error) {
      if (isUniqueViolation(error)) {
        suffix += 1;
        continue;
      }
      throw error;
    }
  }

  throw new Error("Could not allocate a unique slug for this project.");
}

export async function deleteProject(slug: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(projects)
    .where(eq(projects.slug, slug))
    .returning({ slug: projects.slug });

  return deleted.length > 0;
}
