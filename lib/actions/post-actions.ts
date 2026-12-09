"use server";

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { slugify } from "@/lib/slug";
import { getJournalDirectory, getDraftsDirectory, slugExists } from "@/lib/posts";
import { ownerAction } from "@/lib/auth/owner-action";
import type { PostFormInput } from "@/types/editor";
import type { EntryLocation } from "@/types/post";

function generateUniqueSlug(title: string): string {
  const base = slugify(title) || "untitled-entry";
  let candidate = base;
  let suffix = 2;

  while (slugExists(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

function buildFileContents(
  input: PostFormInput,
  draft: boolean,
  updatedAt: string
): string {
  const frontmatter = {
    title: input.title.trim(),
    date: input.date,
    tags: input.tags,
    excerpt: input.excerpt.trim(),
    draft,
    status: draft ? "draft" : "published",
    collection: input.collection,
    project: input.project ?? null,
    updatedAt,
  };

  return matter.stringify(`${input.content.trim()}\n`, frontmatter);
}

function writeEntryFile(directory: string, slug: string, fileContents: string): void {
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${slug}.mdx`), fileContents, "utf-8");
}

function removeEntryFile(directory: string, slug: string): void {
  const filePath = path.join(directory, `${slug}.mdx`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function revalidateEverywhere(slug: string): void {
  revalidatePath("/dashboard");
  revalidatePath("/journal");
  revalidatePath(`/journal/${slug}`);
  revalidatePath("/collections");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/projects");
  revalidatePath("/projects/[slug]", "page");
}

export const saveDraftAction = ownerAction(async function saveDraftAction(
  input: PostFormInput,
  originalSlug?: string
): Promise<void> {
  const slug = originalSlug ?? generateUniqueSlug(input.title);
  const now = new Date().toISOString();
  const fileContents = buildFileContents(input, true, now);

  writeEntryFile(getDraftsDirectory(), slug, fileContents);
  revalidateEverywhere(slug);
  redirect("/dashboard");
});

export const publishAction = ownerAction(async function publishAction(
  input: PostFormInput,
  originalSlug?: string,
  originalLocation?: EntryLocation
): Promise<void> {
  if (!input.collection) {
    throw new Error("A Collection is required to publish.");
  }

  const slug = originalSlug ?? generateUniqueSlug(input.title);
  const now = new Date().toISOString();
  const fileContents = buildFileContents(input, false, now);

  writeEntryFile(getJournalDirectory(), slug, fileContents);

  if (originalLocation === "drafts" && originalSlug) {
    removeEntryFile(getDraftsDirectory(), originalSlug);
  }

  revalidateEverywhere(slug);
  redirect("/dashboard");
});

export const updatePublishedAction = ownerAction(async function updatePublishedAction(
  input: PostFormInput,
  originalSlug: string
): Promise<void> {
  if (!input.collection) {
    throw new Error("A Collection is required to publish.");
  }

  const now = new Date().toISOString();
  const fileContents = buildFileContents(input, false, now);

  writeEntryFile(getJournalDirectory(), originalSlug, fileContents);
  revalidateEverywhere(originalSlug);
  redirect("/dashboard");
});

export const deleteEntryAction = ownerAction(async function deleteEntryAction(
  slug: string,
  location: EntryLocation
): Promise<void> {
  const directory =
    location === "journal" ? getJournalDirectory() : getDraftsDirectory();

  removeEntryFile(directory, slug);
  revalidateEverywhere(slug);
  redirect("/dashboard");
});