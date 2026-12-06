import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import type { ProjectStatus } from "@/types/project";
import type { ResearchStatus } from "@/types/research";

export const collections = pgTable("collections", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const projects = pgTable(
  "projects",
  {
    slug: text("slug").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    status: text("status").$type<ProjectStatus>().notNull().default("ongoing"),
    techStack: text("tech_stack")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    timeline: text("timeline").notNull().default("2026 — Present"),
    overview: text("overview").notNull().default(""),
    progress: integer("progress").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check(
      "projects_status_check",
      sql`${table.status} in ('ongoing', 'completed')`
    ),
    check(
      "projects_progress_check",
      sql`${table.progress} >= 0 and ${table.progress} <= 100`
    ),
  ]
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull(),
    date: text("date").notNull(),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    collectionSlug: text("collection_slug").references(() => collections.slug, {
      onDelete: "set null",
      onUpdate: "cascade",
    }),
    projectSlug: text("project_slug").references(() => projects.slug, {
      onDelete: "set null",
      onUpdate: "cascade",
    }),
    orderIndex: integer("order_index"),
    status: text("status")
      .$type<"draft" | "published">()
      .notNull()
      .default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    check(
      "posts_status_check",
      sql`${table.status} in ('draft', 'published')`
    ),
    check(
      "posts_published_collection_check",
      sql`${table.status} = 'draft' or ${table.collectionSlug} is not null`
    ),
    check(
      "posts_date_format_check",
      sql`${table.date} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'`
    ),
    index("posts_status_date_idx").on(table.status, table.date),
    index("posts_collection_slug_idx").on(table.collectionSlug),
    index("posts_project_slug_idx").on(table.projectSlug),
  ]
);

export const researchNotes = pgTable(
  "research_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    status: text("status").$type<ResearchStatus>().notNull().default("idea"),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    completed: boolean("completed").notNull().default(false),
    draft: boolean("draft").notNull().default(false),
    content: text("content").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check(
      "research_notes_status_check",
      sql`${table.status} in ('idea', 'researching', 'building', 'completed', 'archived')`
    ),
    index("research_notes_draft_updated_idx").on(table.draft, table.updatedAt),
  ]
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("sessions_expires_at_idx").on(table.expiresAt)]
);

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ipHash: text("ip_hash").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("login_attempts_ip_attempted_idx").on(table.ipHash, table.attemptedAt),
    index("login_attempts_attempted_at_idx").on(table.attemptedAt),
  ]
);
