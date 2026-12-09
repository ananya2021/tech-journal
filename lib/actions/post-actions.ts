"use server";

import { revalidatePath } from "next/cache";

import { ownerAction, type ActionResult } from "@/lib/auth/owner-action";
import {
  createPost,
  deletePost,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/lib/db/posts";
import {
  getFirstZodError,
  PostInputSchema,
  PublishPostInputSchema,
  SlugSchema,
} from "@/lib/validation";
import type { PostFormInput } from "@/types/editor";
import type { EntryLocation } from "@/types/post";

export const saveDraftAction = ownerAction(async function saveDraftAction(
  input: PostFormInput,
  originalSlug?: string
): Promise<ActionResult> {
  const parsed = PostInputSchema.safeParse(input);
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
      const updated = await updatePost(validOriginalSlug, {
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        date: parsed.data.date,
        tags: parsed.data.tags,
        content: parsed.data.content,
        collectionSlug: parsed.data.collection || null,
        projectSlug: parsed.data.project,
        status: "draft",
      });
      if (!updated) {
        return { ok: false, error: "Draft entry not found." };
      }
    } else {
      await createPost({
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        date: parsed.data.date,
        tags: parsed.data.tags,
        content: parsed.data.content,
        collectionSlug: parsed.data.collection || null,
        projectSlug: parsed.data.project,
        status: "draft",
      });
    }

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/dashboard" };
  } catch (error) {
    console.error("saveDraftAction failed:", error);
    return { ok: false, error: "Failed to save draft. Please try again." };
  }
});

export const publishAction = ownerAction(async function publishAction(
  input: PostFormInput,
  originalSlug?: string,
  originalLocation?: EntryLocation
): Promise<ActionResult> {
  void originalLocation;
  const parsed = PublishPostInputSchema.safeParse(input);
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
      const updated = await publishPost(validOriginalSlug, {
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        date: parsed.data.date,
        tags: parsed.data.tags,
        content: parsed.data.content,
        collectionSlug: parsed.data.collection,
        projectSlug: parsed.data.project,
        status: "published",
      });
      if (!updated) {
        return { ok: false, error: "Entry not found." };
      }
    } else {
      await createPost({
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        date: parsed.data.date,
        tags: parsed.data.tags,
        content: parsed.data.content,
        collectionSlug: parsed.data.collection,
        projectSlug: parsed.data.project,
        status: "published",
      });
    }

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/dashboard" };
  } catch (error) {
    console.error("publishAction failed:", error);
    return {
      ok: false,
      error: "Failed to publish journal entry. Please try again.",
    };
  }
});

export const updatePublishedAction = ownerAction(
  async function updatePublishedAction(
    input: PostFormInput,
    originalSlug: string
  ): Promise<ActionResult> {
    const parsed = PublishPostInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: getFirstZodError(parsed.error) };
    }

    const slugResult = SlugSchema.safeParse(originalSlug);
    if (!slugResult.success) {
      return { ok: false, error: getFirstZodError(slugResult.error) };
    }

    try {
      const updated = await updatePost(slugResult.data, {
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        date: parsed.data.date,
        tags: parsed.data.tags,
        content: parsed.data.content,
        collectionSlug: parsed.data.collection,
        projectSlug: parsed.data.project,
        status: "published",
      });
      if (!updated) {
        return { ok: false, error: "Entry not found." };
      }

      revalidatePath("/", "layout");
      return { ok: true, redirectTo: "/dashboard" };
    } catch (error) {
      console.error("updatePublishedAction failed:", error);
      return {
        ok: false,
        error: "Failed to update journal entry. Please try again.",
      };
    }
  }
);

export const unpublishAction = ownerAction(async function unpublishAction(
  slug: string
): Promise<ActionResult> {
  const slugResult = SlugSchema.safeParse(slug);
  if (!slugResult.success) {
    return { ok: false, error: getFirstZodError(slugResult.error) };
  }

  try {
    const updated = await unpublishPost(slugResult.data);
    if (!updated) {
      return { ok: false, error: "Entry not found." };
    }

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/dashboard" };
  } catch (error) {
    console.error("unpublishAction failed:", error);
    return {
      ok: false,
      error: "Failed to unpublish entry. Please try again.",
    };
  }
});

export const deleteEntryAction = ownerAction(async function deleteEntryAction(
  slug: string,
  location: EntryLocation
): Promise<ActionResult> {
  void location;
  const slugResult = SlugSchema.safeParse(slug);
  if (!slugResult.success) {
    return { ok: false, error: getFirstZodError(slugResult.error) };
  }

  try {
    const deleted = await deletePost(slugResult.data);
    if (!deleted) {
      return { ok: false, error: "Entry not found." };
    }

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/dashboard" };
  } catch (error) {
    console.error("deleteEntryAction failed:", error);
    return { ok: false, error: "Failed to delete entry. Please try again." };
  }
});
