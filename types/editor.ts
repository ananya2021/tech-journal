export interface PostFormInput {
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  content: string;
  collection: string;
  project: string | null;
}

export const TAG_SUGGESTIONS: string[] = [
  "AI",
  "LLMs",
  "TurboQuant",
  "Python",
  "Research",
  "React",
  "Prompt Engineering",
  "Machine Learning",
];