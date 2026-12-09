import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { getDb, isUniqueViolation } from "@/lib/db/client";
import { researchNotes } from "@/lib/db/schema";
import { slugify } from "@/lib/slug";
import type {
  ResearchFormInput,
  ResearchNote,
  ResearchNoteMeta,
  ResearchStatus,
} from "@/types/research";

const MAX_SLUG_ATTEMPTS = 50;

type ResearchRow = typeof researchNotes.$inferSelect;

function mapRowToNote(row: ResearchRow): ResearchNote {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    status: row.status,
    tags: row.tags,
    completed: row.completed,
    updatedAt: row.updatedAt.toISOString(),
    draft: row.draft,
    content: row.content,
  };
}

function stripContent(note: ResearchNote): ResearchNoteMeta {
  const { content: _content, ...meta } = note;
  void _content;
  return meta;
}

export async function getAllResearchNotes(
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNote[]> {
  const db = getDb();
  const includeDrafts = options.includeDrafts ?? false;

  const query = includeDrafts
    ? db
        .select()
        .from(researchNotes)
        .orderBy(desc(researchNotes.updatedAt))
    : db
        .select()
        .from(researchNotes)
        .where(eq(researchNotes.draft, false))
        .orderBy(desc(researchNotes.updatedAt));

  const rows = await query;
  return rows.map(mapRowToNote);
}

export async function getAllResearchNoteMetas(
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNoteMeta[]> {
  const notes = await getAllResearchNotes(options);
  return notes.map(stripContent);
}

export async function getResearchNoteBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<ResearchNote | undefined> {
  const db = getDb();
  const includeDrafts = options.includeDrafts ?? false;

  const condition = includeDrafts
    ? eq(researchNotes.slug, slug)
    : and(eq(researchNotes.slug, slug), eq(researchNotes.draft, false));

  const [row] = await db
    .select()
    .from(researchNotes)
    .where(condition)
    .limit(1);

  return row ? mapRowToNote(row) : undefined;
}

export async function researchSlugExists(slug: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ id: researchNotes.id })
    .from(researchNotes)
    .where(eq(researchNotes.slug, slug))
    .limit(1);
  return Boolean(row);
}

export async function createResearchNote(
  input: ResearchFormInput & { draft: boolean; slug?: string }
): Promise<ResearchNote> {
  const db = getDb();
  const baseSlug = input.slug?.trim() || slugify(input.title) || "untitled-idea";

  let suffix = 1;
  while (suffix <= MAX_SLUG_ATTEMPTS) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    if (suffix > 1 || !(await researchSlugExists(candidate))) {
      try {
        const now = new Date();
        const [inserted] = await db
          .insert(researchNotes)
          .values({
            slug: candidate,
            title: input.title.trim(),
            description: input.description.trim(),
            status: input.status,
            tags: input.tags,
            completed: input.completed,
            draft: input.draft,
            content: `${input.content.trim()}\n`,
            createdAt: now,
            updatedAt: now,
          })
          .returning();

        if (!inserted) {
          throw new Error("Failed to insert research note.");
        }
        return mapRowToNote(inserted);
      } catch (error) {
        if (isUniqueViolation(error)) {
          suffix += 1;
          continue;
        }
        throw error;
      }
    }
    suffix += 1;
  }

  throw new Error("Could not allocate a unique slug for this research note.");
}

export async function updateResearchNote(
  slug: string,
  input: ResearchFormInput & { draft: boolean }
): Promise<ResearchNote | undefined> {
  const db = getDb();
  const [updated] = await db
    .update(researchNotes)
    .set({
      title: input.title.trim(),
      description: input.description.trim(),
      status: input.status,
      tags: input.tags,
      completed: input.completed,
      draft: input.draft,
      content: `${input.content.trim()}\n`,
      updatedAt: new Date(),
    })
    .where(eq(researchNotes.slug, slug))
    .returning();

  return updated ? mapRowToNote(updated) : undefined;
}

export async function toggleResearchCompletion(
  slug: string,
  completed: boolean,
  nextStatus?: ResearchStatus
): Promise<ResearchNote | undefined> {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(researchNotes)
    .where(eq(researchNotes.slug, slug))
    .limit(1);

  if (!existing) return undefined;

  const resolvedStatus: ResearchStatus = completed
    ? "completed"
    : nextStatus ??
      (existing.status === "completed" ? "researching" : existing.status);

  const [updated] = await db
    .update(researchNotes)
    .set({
      completed,
      status: resolvedStatus,
      updatedAt: new Date(),
    })
    .where(eq(researchNotes.slug, slug))
    .returning();

  return updated ? mapRowToNote(updated) : undefined;
}

export async function deleteResearchNote(slug: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(researchNotes)
    .where(eq(researchNotes.slug, slug))
    .returning({ id: researchNotes.id });

  return deleted.length > 0;
}
