import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { getDb, isUniqueViolation } from "@/lib/db/client";
import { posts } from "@/lib/db/schema";
import { slugify } from "@/lib/slug";
import type { Entry, Post, PostMeta } from "@/types/post";

const WORDS_PER_MINUTE = 200;
const MAX_SLUG_ATTEMPTS = 50;

type PostRow = typeof posts.$inferSelect;

export interface DashboardStats {
  totalPosts: number;
  totalDrafts: number;
  totalTags: number;
  totalReadingTime: number;
}

export interface CreatePostData {
  slug?: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  content: string;
  collectionSlug: string | null;
  projectSlug: string | null;
  orderIndex?: number | null;
  status: "draft" | "published";
}

export interface UpdatePostData {
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  content: string;
  collectionSlug: string | null;
  projectSlug: string | null;
  orderIndex?: number | null;
  status?: "draft" | "published";
}

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function mapRowToEntry(row: PostRow): Entry {
  const isDraft = row.status === "draft";
  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    excerpt: row.excerpt,
    tags: row.tags,
    readingTime: calculateReadingTime(row.content),
    draft: isDraft,
    updatedAt: row.updatedAt.toISOString(),
    collection: row.collectionSlug,
    order: row.orderIndex,
    project: row.projectSlug,
    content: row.content,
    location: isDraft ? "drafts" : "journal",
  };
}

function stripContent(post: Post): PostMeta {
  const { content: _content, ...meta } = post;
  void _content;
  return meta;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.date), desc(posts.updatedAt));

  return rows.map(mapRowToEntry);
}

export async function getPublishedPostMetas(): Promise<PostMeta[]> {
  const published = await getPublishedPosts();
  return published.map(stripContent);
}

export async function listDraftPosts(): Promise<Post[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.status, "draft"))
    .orderBy(desc(posts.date), desc(posts.updatedAt));

  return rows.map(mapRowToEntry);
}

export async function listDraftPostMetas(): Promise<PostMeta[]> {
  const drafts = await listDraftPosts();
  return drafts.map(stripContent);
}

export async function getPostBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<Entry | undefined> {
  const db = getDb();
  const includeDrafts = options.includeDrafts ?? false;

  const condition = includeDrafts
    ? eq(posts.slug, slug)
    : and(eq(posts.slug, slug), eq(posts.status, "published"));

  const [row] = await db.select().from(posts).where(condition).limit(1);
  return row ? mapRowToEntry(row) : undefined;
}

export async function slugExists(slug: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);
  return Boolean(row);
}

export async function getAdjacentPosts(slug: string): Promise<{
  previous: PostMeta | null;
  next: PostMeta | null;
}> {
  const published = await getPublishedPostMetas();
  const index = published.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return { previous: null, next: null };
  }

  const newerPost = index > 0 ? published[index - 1] ?? null : null;
  const olderPost =
    index < published.length - 1 ? published[index + 1] ?? null : null;

  return {
    previous: olderPost,
    next: newerPost,
  };
}

export async function getDashboardStats(
  options: { includeDrafts?: boolean } = {}
): Promise<DashboardStats> {
  const includeDrafts = options.includeDrafts ?? false;
  const published = await getPublishedPostMetas();
  const drafts = includeDrafts ? await listDraftPostMetas() : [];
  const combined = includeDrafts ? [...published, ...drafts] : published;
  const uniqueTags = new Set(combined.flatMap((post) => post.tags));
  const totalReadingTime = combined.reduce(
    (sum, post) => sum + post.readingTime,
    0
  );

  return {
    totalPosts: published.length,
    totalDrafts: drafts.length,
    totalTags: uniqueTags.size,
    totalReadingTime,
  };
}

export async function createPost(data: CreatePostData): Promise<Entry> {
  const collectionSlug = data.collectionSlug?.trim() || null;
  if (data.status === "published" && !collectionSlug) {
    throw new Error("A Collection is required to publish.");
  }

  const db = getDb();
  const baseSlug = data.slug?.trim() || slugify(data.title) || "untitled-entry";

  let suffix = 1;
  while (suffix <= MAX_SLUG_ATTEMPTS) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    if (suffix > 1 || !(await slugExists(candidate))) {
      try {
        const now = new Date();
        const [inserted] = await db
          .insert(posts)
          .values({
            slug: candidate,
            title: data.title.trim(),
            excerpt: data.excerpt.trim(),
            content: `${data.content.trim()}\n`,
            date: data.date,
            tags: data.tags,
            collectionSlug,
            projectSlug: data.projectSlug?.trim() || null,
            orderIndex: data.orderIndex ?? null,
            status: data.status,
            createdAt: now,
            updatedAt: now,
            publishedAt: data.status === "published" ? now : null,
          })
          .returning();

        if (!inserted) {
          throw new Error("Failed to insert post.");
        }
        return mapRowToEntry(inserted);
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

  throw new Error("Could not allocate a unique slug for this entry.");
}

export async function updatePost(
  slug: string,
  data: UpdatePostData
): Promise<Entry | undefined> {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);

  if (!existing) return undefined;

  const nextStatus = data.status ?? existing.status;
  const nextCollectionSlug = data.collectionSlug?.trim() || null;
  if (nextStatus === "published" && !nextCollectionSlug) {
    throw new Error("A Collection is required to publish.");
  }

  const now = new Date();
  const nextPublishedAt =
    nextStatus === "published"
      ? existing.publishedAt ?? now
      : null;

  const [updated] = await db
    .update(posts)
    .set({
      title: data.title.trim(),
      excerpt: data.excerpt.trim(),
      content: `${data.content.trim()}\n`,
      date: data.date,
      tags: data.tags,
      collectionSlug: nextCollectionSlug,
      projectSlug: data.projectSlug?.trim() || null,
      orderIndex:
        data.orderIndex !== undefined ? data.orderIndex : existing.orderIndex,
      status: nextStatus,
      updatedAt: now,
      publishedAt: nextPublishedAt,
    })
    .where(eq(posts.slug, slug))
    .returning();

  return updated ? mapRowToEntry(updated) : undefined;
}

export async function publishPost(
  slug: string,
  data?: UpdatePostData
): Promise<Entry | undefined> {
  if (data) {
    return updatePost(slug, { ...data, status: "published" });
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);

  if (!existing) return undefined;
  if (!existing.collectionSlug) {
    throw new Error("A Collection is required to publish.");
  }

  const now = new Date();
  const [updated] = await db
    .update(posts)
    .set({
      status: "published",
      publishedAt: existing.publishedAt ?? now,
      updatedAt: now,
    })
    .where(eq(posts.slug, slug))
    .returning();

  return updated ? mapRowToEntry(updated) : undefined;
}

export async function unpublishPost(slug: string): Promise<Entry | undefined> {
  const db = getDb();
  const [updated] = await db
    .update(posts)
    .set({
      status: "draft",
      publishedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(posts.slug, slug))
    .returning();

  return updated ? mapRowToEntry(updated) : undefined;
}

export async function deletePost(slug: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(posts)
    .where(eq(posts.slug, slug))
    .returning({ id: posts.id });

  return deleted.length > 0;
}
