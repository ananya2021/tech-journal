import fs from "fs";
import path from "path";
import matter from "gray-matter";

import type { Post, PostMeta, Entry } from "@/types/post";

const JOURNAL_DIRECTORY = path.join(process.cwd(), "content", "journal");
const DRAFTS_DIRECTORY = path.join(process.cwd(), "content", "drafts");
const WORDS_PER_MINUTE = 200;

function ensureDirectory(directory: string): string {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
  return directory;
}

function getMdxFilenames(directory: string): string[] {
  if (!fs.existsSync(directory)) {
    return [];
  }
  return fs.readdirSync(directory).filter((file) => file.endsWith(".mdx"));
}

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function parseFile(directory: string, filename: string, isDraft: boolean): Post {
  const slug = filename.replace(/\.mdx$/, "");
  const fullPath = path.join(directory, filename);
  const rawContent = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(rawContent);

  return {
    slug,
    title: (data.title as string) ?? "Untitled Entry",
    date: (data.date as string) ?? new Date().toISOString().slice(0, 10),
    excerpt: (data.excerpt as string) ?? "",
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    readingTime: calculateReadingTime(content),
    draft: isDraft,
    updatedAt:
      (data.updatedAt as string) ??
      (data.date as string) ??
      new Date().toISOString(),
    collection: (data.collection as string) ?? null,
    order: typeof data.order === "number" ? (data.order as number) : null,
    project: (data.project as string) ?? null,
    content,
  };
}

function stripContent(post: Post): PostMeta {
  const { content, ...meta } = post;
  return meta;
}

function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getAllPosts(): Post[] {
  const filenames = getMdxFilenames(JOURNAL_DIRECTORY);
  const posts = filenames.map((filename) =>
    parseFile(JOURNAL_DIRECTORY, filename, false)
  );
  return sortByDateDesc(posts);
}

export function getAllDrafts(): Post[] {
  const filenames = getMdxFilenames(DRAFTS_DIRECTORY);
  const drafts = filenames.map((filename) =>
    parseFile(DRAFTS_DIRECTORY, filename, true)
  );
  return sortByDateDesc(drafts);
}

export function getAllPostMetas(): PostMeta[] {
  return getAllPosts().map(stripContent);
}

export function getPublishedPostMetas(): PostMeta[] {
  return getAllPostMetas();
}

export function getDraftPostMetas(): PostMeta[] {
  return getAllDrafts().map(stripContent);
}

export function getPostBySlug(slug: string): Post | undefined {
  const filenames = getMdxFilenames(JOURNAL_DIRECTORY);
  const filename = filenames.find((f) => f.replace(/\.mdx$/, "") === slug);
  if (!filename) return undefined;
  return parseFile(JOURNAL_DIRECTORY, filename, false);
}

export function getDraftBySlug(slug: string): Post | undefined {
  const filenames = getMdxFilenames(DRAFTS_DIRECTORY);
  const filename = filenames.find((f) => f.replace(/\.mdx$/, "") === slug);
  if (!filename) return undefined;
  return parseFile(DRAFTS_DIRECTORY, filename, true);
}

export function getEntryBySlug(slug: string): Entry | undefined {
  const draft = getDraftBySlug(slug);
  if (draft) {
    return { ...draft, location: "drafts" };
  }

  const published = getPostBySlug(slug);
  if (published) {
    return { ...published, location: "journal" };
  }

  return undefined;
}

export function slugExists(slug: string): boolean {
  const inJournal = getMdxFilenames(JOURNAL_DIRECTORY).some(
    (f) => f.replace(/\.mdx$/, "") === slug
  );
  const inDrafts = getMdxFilenames(DRAFTS_DIRECTORY).some(
    (f) => f.replace(/\.mdx$/, "") === slug
  );
  return inJournal || inDrafts;
}

export interface AdjacentPosts {
  previous: PostMeta | null;
  next: PostMeta | null;
}

export function getAdjacentPosts(slug: string): AdjacentPosts {
  const posts = getAllPosts();
  const index = posts.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return { previous: null, next: null };
  }

  const newerPost = index > 0 ? posts[index - 1] : null;
  const olderPost = index < posts.length - 1 ? posts[index + 1] : null;

  return {
    previous: olderPost ? stripContent(olderPost) : null,
    next: newerPost ? stripContent(newerPost) : null,
  };
}

export interface DashboardStats {
  totalPosts: number;
  totalDrafts: number;
  totalTags: number;
  totalReadingTime: number;
}

export function getDashboardStats(): DashboardStats {
  const published = getAllPostMetas();
  const drafts = getDraftPostMetas();
  const combined = [...published, ...drafts];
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

export function getJournalDirectory(): string {
  return JOURNAL_DIRECTORY;
}

export function getDraftsDirectory(): string {
  return ensureDirectory(DRAFTS_DIRECTORY);
}