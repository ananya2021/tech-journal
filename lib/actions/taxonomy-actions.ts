"use server";

import { revalidatePath } from "next/cache";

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

export async function createCollectionAction(
  input: CreateCollectionInput
): Promise<{ slug: string }> {
  const collection = addCollectionDefinition(input);
  revalidatePath("/collections");
  revalidatePath("/dashboard/new");
  revalidatePath("/dashboard/edit", "layout");
  return { slug: collection.slug };
}

export async function createProjectAction(
  input: CreateProjectInput
): Promise<{ slug: string }> {
  const project = addProjectDefinition(input);
  revalidatePath("/projects");
  revalidatePath("/dashboard/new");
  revalidatePath("/dashboard/edit", "layout");
  return { slug: project.slug };
}