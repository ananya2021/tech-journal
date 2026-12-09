import { z } from "zod";

import type { PostFormInput } from "@/types/editor";
import { RESEARCH_STATUSES, type ResearchFormInput } from "@/types/research";

const MAX_CONTENT_LENGTH = 500_000;

export const SlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .max(120, "Slug must be at most 120 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may contain only lowercase letters, numbers, and hyphens."
  );

const TagSchema = z
  .string()
  .trim()
  .min(1, "Tags cannot be empty.")
  .max(40, "Each tag must be at most 40 characters.");

export const PostInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(200, "Title must be at most 200 characters."),
  excerpt: z
    .string()
    .trim()
    .max(500, "Excerpt must be at most 500 characters."),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format."),
  tags: z
    .array(TagSchema)
    .min(1, "At least one tag is required.")
    .max(20, "You can add at most 20 tags."),
  content: z
    .string()
    .trim()
    .min(1, "Content is required.")
    .max(MAX_CONTENT_LENGTH, "Content exceeds maximum allowed length."),
  collection: z.string().trim(),
  project: z
    .string()
    .trim()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
}) satisfies z.ZodType<PostFormInput>;

export const PublishPostInputSchema = PostInputSchema.refine(
  (data) => data.collection.length > 0,
  {
    message: "A Collection is required to publish.",
    path: ["collection"],
  }
);

export const ResearchInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(200, "Title must be at most 200 characters."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters."),
  status: z.enum(RESEARCH_STATUSES as [typeof RESEARCH_STATUSES[number], ...typeof RESEARCH_STATUSES[number][]]),
  tags: z.array(TagSchema).max(20, "You can add at most 20 tags."),
  completed: z.boolean(),
  content: z
    .string()
    .max(MAX_CONTENT_LENGTH, "Content exceeds maximum allowed length."),
}) satisfies z.ZodType<ResearchFormInput>;

export const CollectionInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Collection name is required.")
    .max(100, "Collection name must be at most 100 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(500, "Description must be at most 500 characters."),
  icon: z
    .string()
    .trim()
    .max(16, "Icon must be at most 16 characters.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export const ProjectInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Project name is required.")
    .max(150, "Project name must be at most 150 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(500, "Description must be at most 500 characters."),
  status: z.enum(["completed", "ongoing"]),
  techStack: z.array(TagSchema).max(30, "Tech stack may have at most 30 items."),
});

export function getFirstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}
