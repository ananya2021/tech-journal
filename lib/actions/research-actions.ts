"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ownerAction } from "@/lib/auth/owner-action";
import {
  createResearchNote,
  deleteResearchNote,
  toggleResearchCompletion,
  updateResearchNote,
} from "@/lib/db/research";
import type { ResearchFormInput } from "@/types/research";

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertValidSlug(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed || trimmed.length > 120 || !SAFE_SLUG_RE.test(trimmed)) {
    throw new Error("Invalid research note slug.");
  }
  return trimmed;
}

export const saveResearchAction = ownerAction(async function saveResearchAction(
  input: ResearchFormInput,
  originalSlug?: string
): Promise<void> {
  if (originalSlug) {
    const slug = assertValidSlug(originalSlug);
    await updateResearchNote(slug, { ...input, draft: true });
  } else {
    await createResearchNote({ ...input, draft: true });
  }

  revalidatePath("/", "layout");
  redirect("/research");
});

export const publishResearchAction = ownerAction(
  async function publishResearchAction(
    input: ResearchFormInput,
    originalSlug?: string
  ): Promise<void> {
    if (originalSlug) {
      const slug = assertValidSlug(originalSlug);
      await updateResearchNote(slug, { ...input, draft: false });
    } else {
      await createResearchNote({ ...input, draft: false });
    }

    revalidatePath("/", "layout");
    redirect("/research");
  }
);

export const toggleResearchCompletionAction = ownerAction(
  async function toggleResearchCompletionAction(
    slug: string,
    completed: boolean
  ): Promise<void> {
    const safeSlug = assertValidSlug(slug);
    await toggleResearchCompletion(safeSlug, completed);
    revalidatePath("/", "layout");
  }
);

export const deleteResearchAction = ownerAction(
  async function deleteResearchAction(slug: string): Promise<void> {
    const safeSlug = assertValidSlug(slug);
    await deleteResearchNote(safeSlug);
    revalidatePath("/", "layout");
    redirect("/research");
  }
);
