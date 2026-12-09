import {
  createProject,
  getAllProjects,
} from "@/lib/db/projects";
import type { ProjectDefinition } from "@/types/project";

export async function readProjectDefinitions(): Promise<ProjectDefinition[]> {
  return getAllProjects();
}

export async function addProjectDefinition(input: {
  title: string;
  description: string;
  status: "completed" | "ongoing";
  techStack: string[];
}): Promise<ProjectDefinition> {
  return createProject({
    title: input.title,
    description: input.description,
    status: input.status,
    techStack: input.techStack,
  });
}
