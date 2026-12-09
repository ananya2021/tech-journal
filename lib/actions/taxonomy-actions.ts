"use server";

import { revalidatePath } from "next/cache";

import { ownerAction } from "@/lib/auth/owner-action";
import { addCollectionDefinition } from "@/lib/collections-store";
import { addProjectDefinition } from "@/lib/projects-store";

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
  ): Promise<{ slug: string }> {
    const collection = await addCollectionDefinition(input);
    revalidatePath("/", "layout");
    return { slug: collection.slug };
  }
);

export const createProjectAction = ownerAction(
  async function createProjectAction(
    input: CreateProjectInput
  ): Promise<{ slug: string }> {
    const project = await addProjectDefinition(input);
    revalidatePath("/", "layout");
    return { slug: project.slug };
  }
);
