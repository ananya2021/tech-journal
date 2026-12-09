import {
  getAllProjects as dbGetAllProjects,
  getJournalsForProject as dbGetJournalsForProject,
  getProjectBySlug as dbGetProjectBySlug,
} from "@/lib/db/projects";
import type { PostMeta } from "@/types/post";
import type { ProjectDefinition } from "@/types/project";

export async function getAllProjects(): Promise<ProjectDefinition[]> {
  return dbGetAllProjects();
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDefinition | undefined> {
  return dbGetProjectBySlug(slug);
}

export async function getJournalsForProject(
  projectSlug: string
): Promise<PostMeta[]> {
  return dbGetJournalsForProject(projectSlug);
}

export type ProjectsByStatus = Record<
  "ongoing" | "completed",
  ProjectDefinition[]
>;
