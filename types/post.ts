export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readingTime: number;
  draft: boolean;
  updatedAt: string;
}

export interface Post extends PostMeta {
  content: string;
}

export type EntryLocation = "journal" | "drafts";

export interface Entry extends Post {
  location: EntryLocation;
}