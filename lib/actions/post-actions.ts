"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ownerAction } from "@/lib/auth/owner-action";
import {
  createPost,
  deletePost,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/lib/db/posts";
import type { PostFormInput } from "@/types/editor";
import type { EntryLocation } from "@/types/post";

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertValidSlug(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed || trimmed.length > 120 || !SAFE_SLUG_RE.test(trimmed)) {
    throw new Error("Invalid entry slug.");
  }
  return trimmed;
}

export const saveDraftAction = ownerAction(async function saveDraftAction(
  input: PostFormInput,
  originalSlug?: string
): Promise<void> {
  if (originalSlug) {
    const slug = assertValidSlug(originalSlug);
    await updatePost(slug, {
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      tags: input.tags,
      content: input.content,
      collectionSlug: input.collection || null,
      projectSlug: input.project ?? null,
      status: "draft",
    });
  } else {
    await createPost({
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      tags: input.tags,
      content: input.content,
      collectionSlug: input.collection || null,
      projectSlug: input.project ?? null,
      status: "draft",
    });
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
});

export const publishAction = ownerAction(async function publishAction(
  input: PostFormInput,
  originalSlug?: string,
  originalLocation?: EntryLocation
): Promise<void> {
  void originalLocation;
  if (!input.collection) {
    throw new Error("A Collection is required to publish.");
  }

  if (originalSlug) {
    const slug = assertValidSlug(originalSlug);
    const updated = await publishPost(slug, {
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      tags: input.tags,
      content: input.content,
      collectionSlug: input.collection,
      projectSlug: input.project ?? null,
      status: "published",
    });
    if (!updated) {
      throw new Error("Entry not found.");
    }
  } else {
    await createPost({
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      tags: input.tags,
      content: input.content,
      collectionSlug: input.collection,
      projectSlug: input.project ?? null,
      status: "published",
    });
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
});

export const updatePublishedAction = ownerAction(
  async function updatePublishedAction(
    input: PostFormInput,
    originalSlug: string
  ): Promise<void> {
    if (!input.collection) {
      throw new Error("A Collection is required to publish.");
    }

    const slug = assertValidSlug(originalSlug);
    const updated = await updatePost(slug, {
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      tags: input.tags,
      content: input.content,
      collectionSlug: input.collection,
      projectSlug: input.project ?? null,
      status: "published",
    });
    if (!updated) {
      throw new Error("Entry not found.");
    }

    revalidatePath("/", "layout");
    redirect("/dashboard");
  }
);

export const unpublishAction = ownerAction(async function unpublishAction(
  slug: string
): Promise<void> {
  const safeSlug = assertValidSlug(slug);
  const updated = await unpublishPost(safeSlug);
  if (!updated) {
    throw new Error("Entry not found.");
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
});

export const deleteEntryAction = ownerAction(async function deleteEntryAction(
  slug: string,
  location: EntryLocation
): Promise<void> {
  void location;
  const safeSlug = assertValidSlug(slug);
  await deletePost(safeSlug);

  revalidatePath("/", "layout");
  redirect("/dashboard");
});
