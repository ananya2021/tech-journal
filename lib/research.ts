import {
  getAllResearchNoteMetas as dbGetAllResearchNoteMetas,
  getAllResearchNotes as dbGetAllResearchNotes,
  getResearchNoteBySlug as dbGetResearchNoteBySlug,
  researchSlugExists as dbResearchSlugExists,
} from "@/lib/db/research";
import type { ResearchNote, ResearchNoteMeta } from "@/types/research";

export async function getAllResearchNotes(
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNote[]> {
  return dbGetAllResearchNotes(options);
}

export async function getAllResearchNoteMetas(
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNoteMeta[]> {
  return dbGetAllResearchNoteMetas(options);
}

export async function getResearchNoteBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNote | undefined> {
  return dbGetResearchNoteBySlug(slug, options);
}

export async function researchSlugExists(slug: string): Promise<boolean> {
  return dbResearchSlugExists(slug);
}
