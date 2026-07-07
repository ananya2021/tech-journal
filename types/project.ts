export type ProjectStatus = "in-progress" | "completed" | "archived";

export interface ProjectMeta {
  slug: string;
  title: string;
  description: string;
  status: ProjectStatus;
  started: string;
  updated: string;
  tags: string[];
  featured: boolean;
  readingTime: number;
}

export interface Project extends ProjectMeta {
  content: string;
}