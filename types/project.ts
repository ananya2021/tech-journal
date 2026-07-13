export type ProjectStatus = "completed" | "ongoing";

export interface ProjectDefinition {
  slug: string;
  title: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  timeline: string;
  overview: string;
  progress: number;
}