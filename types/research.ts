export type ResearchStatus =
  | "idea"
  | "researching"
  | "building"
  | "completed"
  | "archived";

export interface ResearchNoteMeta {
  slug: string;
  title: string;
  description: string;
  status: ResearchStatus;
  tags: string[];
  completed: boolean;
  updatedAt: string;
  draft: boolean;
}

export interface ResearchNote extends ResearchNoteMeta {
  content: string;
}

export interface ResearchFormInput {
  title: string;
  description: string;
  status: ResearchStatus;
  tags: string[];
  completed: boolean;
  content: string;
}

export const RESEARCH_STATUSES: ResearchStatus[] = [
  "idea",
  "researching",
  "building",
  "completed",
  "archived",
];

export const RESEARCH_STATUS_LABELS: Record<ResearchStatus, string> = {
  idea: "Idea",
  researching: "Researching",
  building: "Building",
  completed: "Completed",
  archived: "Archived",
};