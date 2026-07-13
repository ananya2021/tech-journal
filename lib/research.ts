import fs from "fs";
import path from "path";
import matter from "gray-matter";

import type { ResearchNote, ResearchNoteMeta, ResearchStatus } from "@/types/research";

const RESEARCH_DIRECTORY = path.join(process.cwd(), "content", "research");

function ensureDirectory(): string {
  if (!fs.existsSync(RESEARCH_DIRECTORY)) {
    fs.mkdirSync(RESEARCH_DIRECTORY, { recursive: true });
  }
  return RESEARCH_DIRECTORY;
}

function getMdxFilenames(): string[] {
  if (!fs.existsSync(RESEARCH_DIRECTORY)) {
    return [];
  }
  return fs.readdirSync(RESEARCH_DIRECTORY).filter((file) => file.endsWith(".mdx"));
}

function parseFile(filename: string): ResearchNote {
  const slug = filename.replace(/\.mdx$/, "");
  const fullPath = path.join(RESEARCH_DIRECTORY, filename);
  const rawContent = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(rawContent);

  return {
    slug,
    title: (data.title as string) ?? "Untitled Idea",
    description: (data.description as string) ?? "",
    status: (data.status as ResearchStatus) ?? "idea",
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    completed: Boolean(data.completed),
    updatedAt: (data.updatedAt as string) ?? new Date().toISOString(),
    draft: Boolean(data.draft),
    content,
  };
}

function stripContent(note: ResearchNote): ResearchNoteMeta {
  const { content, ...meta } = note;
  return meta;
}

function sortByUpdatedDesc<T extends { updatedAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getAllResearchNotes(): ResearchNote[] {
  const filenames = getMdxFilenames();
  const notes = filenames.map(parseFile);
  return sortByUpdatedDesc(notes);
}

export function getAllResearchNoteMetas(): ResearchNoteMeta[] {
  return getAllResearchNotes().map(stripContent);
}

export function getResearchNoteBySlug(slug: string): ResearchNote | undefined {
  const filenames = getMdxFilenames();
  const filename = filenames.find((f) => f.replace(/\.mdx$/, "") === slug);
  if (!filename) return undefined;
  return parseFile(filename);
}

export function researchSlugExists(slug: string): boolean {
  return getMdxFilenames().some((f) => f.replace(/\.mdx$/, "") === slug);
}

export function getResearchDirectory(): string {
  return ensureDirectory();
}