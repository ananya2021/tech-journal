"use server";

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { slugify } from "@/lib/slug";
import { getResearchDirectory, researchSlugExists } from "@/lib/research";
import { ownerAction } from "@/lib/auth/owner-action";
import type { ResearchFormInput } from "@/types/research";

function generateUniqueSlug(title: string): string {
  const base = slugify(title) || "untitled-idea";
  let candidate = base;
  let suffix = 2;

  while (researchSlugExists(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

function buildFileContents(
  input: ResearchFormInput,
  draft: boolean,
  updatedAt: string
): string {
  const frontmatter = {
    title: input.title.trim(),
    description: input.description.trim(),
    status: input.status,
    tags: input.tags,
    completed: input.completed,
    draft,
    updatedAt,
  };

  return matter.stringify(`${input.content.trim()}\n`, frontmatter);
}

function writeNoteFile(slug: string, fileContents: string): void {
  const directory = getResearchDirectory();
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${slug}.mdx`), fileContents, "utf-8");
}

function removeNoteFile(slug: string): void {
  const filePath = path.join(getResearchDirectory(), `${slug}.mdx`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function revalidateEverywhere(slug: string): void {
  revalidatePath("/research");
  revalidatePath(`/research/${slug}`);
}

export const saveResearchAction = ownerAction(async function saveResearchAction(
  input: ResearchFormInput,
  originalSlug?: string
): Promise<void> {
  const slug = originalSlug ?? generateUniqueSlug(input.title);
  const now = new Date().toISOString();
  const fileContents = buildFileContents(input, true, now);

  writeNoteFile(slug, fileContents);
  revalidateEverywhere(slug);
  redirect("/research");
});

export const publishResearchAction = ownerAction(async function publishResearchAction(
  input: ResearchFormInput,
  originalSlug?: string
): Promise<void> {
  const slug = originalSlug ?? generateUniqueSlug(input.title);
  const now = new Date().toISOString();
  const fileContents = buildFileContents(input, false, now);

  writeNoteFile(slug, fileContents);
  revalidateEverywhere(slug);
  redirect("/research");
});

export const toggleResearchCompletionAction = ownerAction(
  async function toggleResearchCompletionAction(
    slug: string,
    completed: boolean
  ): Promise<void> {
    const filePath = path.join(getResearchDirectory(), `${slug}.mdx`);
    if (!fs.existsSync(filePath)) return;

    const rawContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(rawContent);

    const updatedFrontmatter = {
      ...data,
      completed,
      status: completed ? "completed" : data.status ?? "idea",
      updatedAt: new Date().toISOString(),
    };

    const fileContents = matter.stringify(content, updatedFrontmatter);
    fs.writeFileSync(filePath, fileContents, "utf-8");
    revalidateEverywhere(slug);
  }
);

export const deleteResearchAction = ownerAction(async function deleteResearchAction(
  slug: string
): Promise<void> {
  removeNoteFile(slug);
  revalidateEverywhere(slug);
  redirect("/research");
});