import fs from "fs";
import path from "path";
import matter from "gray-matter";

const WORDS_PER_MINUTE = 200;

/**
 * Generic filesystem-backed content helpers shared by every content type
 * (Journal, Projects, and eventually Research). Extracted from lib/posts.ts
 * so new content sections don't redefine the same directory-reading,
 * reading-time, and sorting logic — see PROJECT.md rule: "avoid duplicate
 * utilities."
 */

export function ensureDirectory(directory: string): string {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
  return directory;
}

export function getMdxFilenames(directory: string): string[] {
  if (!fs.existsSync(directory)) {
    return [];
  }
  return fs.readdirSync(directory).filter((file) => file.endsWith(".mdx"));
}

export function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function sortByDateDesc<T>(
  items: T[],
  getDate: (item: T) => string
): T[] {
  return [...items].sort(
    (a, b) => new Date(getDate(b)).getTime() - new Date(getDate(a)).getTime()
  );
}

export interface RelatedContentMeta {
  slug: string;
  title: string;
  tags: string[];
}

/**
 * Reads just the frontmatter (slug, title, tags) of every .mdx file in a
 * content directory. This powers "related content" lookups across content
 * types without requiring that type's full read layer to exist yet — most
 * notably Research, which doesn't have its own lib/research.ts or app route
 * yet (see PROJECT.md Section 10/11: not to be built speculatively). If the
 * directory doesn't exist, this returns an empty array so callers can render
 * a clean empty state instead of an error.
 */
export function readMdxTagIndex(directory: string): RelatedContentMeta[] {
  return getMdxFilenames(directory).map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(directory, filename), "utf-8");
    const { data } = matter(raw);
    return {
      slug,
      title: (data.title as string) ?? "Untitled",
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    };
  });
}

export function getRelatedByTags<T extends { slug: string; tags: string[] }>(
  items: T[],
  tags: string[],
  excludeSlug?: string,
  limit = 3
): T[] {
  if (tags.length === 0) return [];
  return items
    .filter(
      (item) =>
        item.slug !== excludeSlug &&
        item.tags.some((tag) => tags.includes(tag))
    )
    .slice(0, limit);
}

/**
 * Content directory for the future Research section. Research itself is not
 * implemented (no lib/research.ts, no app/research route) — this constant
 * exists solely so readMdxTagIndex() can resolve related research notes once
 * that content directory exists, and resolve to an empty array until then.
 */
export const RESEARCH_DIRECTORY = path.join(
  process.cwd(),
  "content",
  "research"
);