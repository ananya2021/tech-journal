import "server-only";

import { asc, eq } from "drizzle-orm";

import { getDb, isUniqueViolation } from "@/lib/db/client";
import { getPublishedPostMetas } from "@/lib/db/posts";
import { collections } from "@/lib/db/schema";
import { slugify } from "@/lib/slug";
import type { CollectionDefinition, CollectionMeta } from "@/types/collection";
import type { PostMeta } from "@/types/post";

const MAX_SLUG_ATTEMPTS = 50;

export interface DbCollectionDefinition extends CollectionDefinition {
  icon: string | null;
}

export interface CreateCollectionData {
  slug?: string;
  name: string;
  description: string;
  icon?: string | null;
}

export async function getAllCollectionDefinitions(): Promise<
  DbCollectionDefinition[]
> {
  const db = getDb();
  const rows = await db
    .select()
    .from(collections)
    .orderBy(asc(collections.createdAt), asc(collections.slug));

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: row.icon,
  }));
}

export async function getCollectionDefinition(
  slug: string
): Promise<DbCollectionDefinition | undefined> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(collections)
    .where(eq(collections.slug, slug))
    .limit(1);

  if (!row) return undefined;
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: row.icon,
  };
}

export async function getCollectionJournals(
  collectionSlug: string
): Promise<PostMeta[]> {
  const published = await getPublishedPostMetas();
  return published
    .filter((post) => post.collection === collectionSlug)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getAllCollectionMetas(): Promise<CollectionMeta[]> {
  const [defs, published] = await Promise.all([
    getAllCollectionDefinitions(),
    getPublishedPostMetas(),
  ]);

  return defs.map((collection) => {
    const journals = published
      .filter((post) => post.collection === collection.slug)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const estimatedReadingTime = journals.reduce(
      (sum, post) => sum + post.readingTime,
      0
    );
    const lastUpdated =
      journals.length > 0
        ? journals.reduce((latest, post) =>
            new Date(post.updatedAt).getTime() >
            new Date(latest.updatedAt).getTime()
              ? post
              : latest
          ).updatedAt
        : new Date().toISOString();

    return {
      slug: collection.slug,
      name: collection.name,
      description: collection.description,
      journalCount: journals.length,
      progress: journals.length > 0 ? 100 : 0,
      estimatedReadingTime,
      lastUpdated,
    };
  });
}

export async function getCollectionMeta(
  slug: string
): Promise<CollectionMeta | undefined> {
  const metas = await getAllCollectionMetas();
  return metas.find((collection) => collection.slug === slug);
}

export async function getCollectionAdjacency(
  collectionSlug: string | null,
  currentSlug: string
): Promise<{
  previousInCollection: PostMeta | null;
  nextInCollection: PostMeta | null;
  moreFromCollection: PostMeta[];
}> {
  if (!collectionSlug) {
    return {
      previousInCollection: null,
      nextInCollection: null,
      moreFromCollection: [],
    };
  }

  const journals = await getCollectionJournals(collectionSlug);
  const index = journals.findIndex((post) => post.slug === currentSlug);

  if (index === -1) {
    return {
      previousInCollection: null,
      nextInCollection: null,
      moreFromCollection: journals,
    };
  }

  return {
    previousInCollection: index > 0 ? journals[index - 1] ?? null : null,
    nextInCollection:
      index < journals.length - 1 ? journals[index + 1] ?? null : null,
    moreFromCollection: journals.filter((post) => post.slug !== currentSlug),
  };
}

export async function createCollection(
  data: CreateCollectionData
): Promise<DbCollectionDefinition> {
  const db = getDb();
  const baseSlug = data.slug?.trim() || slugify(data.name) || "collection";

  let suffix = 1;
  while (suffix <= MAX_SLUG_ATTEMPTS) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    try {
      const now = new Date();
      const [inserted] = await db
        .insert(collections)
        .values({
          slug: candidate,
          name: data.name.trim(),
          description: data.description.trim(),
          icon: data.icon?.trim() || null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      if (!inserted) {
        throw new Error("Failed to insert collection.");
      }

      return {
        slug: inserted.slug,
        name: inserted.name,
        description: inserted.description,
        icon: inserted.icon,
      };
    } catch (error) {
      if (isUniqueViolation(error)) {
        suffix += 1;
        continue;
      }
      throw error;
    }
  }

  throw new Error("Could not allocate a unique slug for this collection.");
}

export async function deleteCollection(slug: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(collections)
    .where(eq(collections.slug, slug))
    .returning({ slug: collections.slug });

  return deleted.length > 0;
}
