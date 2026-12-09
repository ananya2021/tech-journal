"use server";

import { revalidatePath } from "next/cache";

import { ownerAction, type ActionResult } from "@/lib/auth/owner-action";
import {
  createResearchNote,
  deleteResearchNote,
  toggleResearchCompletion,
  updateResearchNote,
} from "@/lib/db/research";
import {
  getFirstZodError,
  ResearchInputSchema,
  SlugSchema,
} from "@/lib/validation";
import type { ResearchFormInput } from "@/types/research";

export const saveResearchAction = ownerAction(async function saveResearchAction(
  input: ResearchFormInput,
  originalSlug?: string
): Promise<ActionResult> {
  const parsed = ResearchInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getFirstZodError(parsed.error) };
  }

  let validOriginalSlug: string | undefined;
  if (originalSlug !== undefined) {
    const slugResult = SlugSchema.safeParse(originalSlug);
    if (!slugResult.success) {
      return { ok: false, error: getFirstZodError(slugResult.error) };
    }
    validOriginalSlug = slugResult.data;
  }

  try {
    if (validOriginalSlug) {
      const updated = await updateResearchNote(validOriginalSlug, {
        ...parsed.data,
        draft: true,
      });
      if (!updated) {
        return { ok: false, error: "Research note not found." };
      }
    } else {
      await createResearchNote({ ...parsed.data, draft: true });
    }

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/research" };
  } catch (error) {
    console.error("saveResearchAction failed:", error);
    return { ok: false, error: "Failed to save research draft." };
  }
});

export const publishResearchAction = ownerAction(
  async function publishResearchAction(
    input: ResearchFormInput,
    originalSlug?: string
  ): Promise<ActionResult> {
    const parsed = ResearchInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: getFirstZodError(parsed.error) };
    }

    let validOriginalSlug: string | undefined;
    if (originalSlug !== undefined) {
      const slugResult = SlugSchema.safeParse(originalSlug);
      if (!slugResult.success) {
        return { ok: false, error: getFirstZodError(slugResult.error) };
      }
      validOriginalSlug = slugResult.data;
    }

    try {
      if (validOriginalSlug) {
        const updated = await updateResearchNote(validOriginalSlug, {
          ...parsed.data,
          draft: false,
        });
        if (!updated) {
          return { ok: false, error: "Research note not found." };
        }
      } else {
        await createResearchNote({ ...parsed.data, draft: false });
      }

      revalidatePath("/", "layout");
      return { ok: true, redirectTo: "/research" };
    } catch (error) {
      console.error("publishResearchAction failed:", error);
      return { ok: false, error: "Failed to publish research note." };
    }
  }
);

export const toggleResearchCompletionAction = ownerAction(
  async function toggleResearchCompletionAction(
    slug: string,
    completed: boolean
  ): Promise<ActionResult> {
    const slugResult = SlugSchema.safeParse(slug);
    if (!slugResult.success) {
      return { ok: false, error: getFirstZodError(slugResult.error) };
    }
    if (typeof completed !== "boolean") {
      return { ok: false, error: "Invalid completion state." };
    }

    try {
      const updated = await toggleResearchCompletion(slugResult.data, completed);
      if (!updated) {
        return { ok: false, error: "Research note not found." };
      }

      revalidatePath("/", "layout");
      return { ok: true };
    } catch (error) {
      console.error("toggleResearchCompletionAction failed:", error);
      return { ok: false, error: "Failed to update completion status." };
    }
  }
);

export const deleteResearchAction = ownerAction(
  async function deleteResearchAction(slug: string): Promise<ActionResult> {
    const slugResult = SlugSchema.safeParse(slug);
    if (!slugResult.success) {
      return { ok: false, error: getFirstZodError(slugResult.error) };
    }

    try {
      const deleted = await deleteResearchNote(slugResult.data);
      if (!deleted) {
        return { ok: false, error: "Research note not found." };
      }

      revalidatePath("/", "layout");
      return { ok: true, redirectTo: "/research" };
    } catch (error) {
      console.error("deleteResearchAction failed:", error);
      return { ok: false, error: "Failed to delete research note." };
    }
  }
);
