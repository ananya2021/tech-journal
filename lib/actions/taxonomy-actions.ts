"use server";

import { revalidatePath } from "next/cache";

import { ownerAction, type ActionResult } from "@/lib/auth/owner-action";
import { addCollectionDefinition } from "@/lib/collections-store";
import { addProjectDefinition } from "@/lib/projects-store";
import {
  CollectionInputSchema,
  getFirstZodError,
  ProjectInputSchema,
} from "@/lib/validation";

export interface CreateCollectionInput {
  name: string;
  description: string;
  icon?: string;
}

export interface CreateProjectInput {
  title: string;
  description: string;
  status: "completed" | "ongoing";
  techStack: string[];
}

export const createCollectionAction = ownerAction(
  async function createCollectionAction(
    input: CreateCollectionInput
  ): Promise<ActionResult<{ slug: string }>> {
    const parsed = CollectionInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: getFirstZodError(parsed.error) };
    }

    try {
      const collection = await addCollectionDefinition(parsed.data);
      revalidatePath("/", "layout");
      return { ok: true, data: { slug: collection.slug } };
    } catch (error) {
      console.error("createCollectionAction failed:", error);
      return { ok: false, error: "Failed to create collection." };
    }
  }
);

export const createProjectAction = ownerAction(
  async function createProjectAction(
    input: CreateProjectInput
  ): Promise<ActionResult<{ slug: string }>> {
    const parsed = ProjectInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: getFirstZodError(parsed.error) };
    }

    try {
      const project = await addProjectDefinition(parsed.data);
      revalidatePath("/", "layout");
      return { ok: true, data: { slug: project.slug } };
    } catch (error) {
      console.error("createProjectAction failed:", error);
      return { ok: false, error: "Failed to create project." };
    }
  }
);
