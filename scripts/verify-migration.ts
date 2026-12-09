import { createHash } from "node:crypto";
import fs from "node:fs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "@/lib/db/schema";
import {
  collections,
  posts,
  projects,
  researchNotes,
} from "@/lib/db/schema";
import { readSourceContent } from "./lib/source-content";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const source = readSourceContent();
  const db = drizzle(neon(databaseUrl), { schema });

  const [dbCollections, dbProjects, dbPosts, dbResearch] = await Promise.all([
    db.select().from(collections),
    db.select().from(projects),
    db.select().from(posts),
    db.select().from(researchNotes),
  ]);

  let failures = 0;
  function check(label: string, ok: boolean, detail?: string): void {
    if (ok) {
      console.log(`PASS: ${label}`);
    } else {
      failures += 1;
      console.error(`FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
    }
  }

  // 1. Row counts match source file counts
  check(
    "Row counts match source per table",
    dbCollections.length === source.collections.length &&
      dbProjects.length === source.projects.length &&
      dbPosts.length === source.posts.length &&
      dbResearch.length === source.researchNotes.length,
    `DB=(${dbCollections.length},${dbProjects.length},${dbPosts.length},${dbResearch.length}) vs Source=(${source.collections.length},${source.projects.length},${source.posts.length},${source.researchNotes.length})`
  );

  // 2. Every slug present exactly once, no duplicates
  const colMap = new Map(dbCollections.map((c) => [c.slug, c]));
  const projMap = new Map(dbProjects.map((p) => [p.slug, p]));
  const postMap = new Map(dbPosts.map((p) => [p.slug, p]));
  const researchMap = new Map(dbResearch.map((r) => [r.slug, r]));

  check(
    "Every slug present once with no duplicates",
    colMap.size === source.collections.length &&
      projMap.size === source.projects.length &&
      postMap.size === source.posts.length &&
      researchMap.size === source.researchNotes.length &&
      source.collections.every((c) => colMap.has(c.slug)) &&
      source.projects.every((p) => projMap.has(p.slug)) &&
      source.posts.every((p) => postMap.has(p.slug)) &&
      source.researchNotes.every((r) => researchMap.has(r.slug))
  );

  // 3. SHA-256 of each stored body equals source body
  const postHashMismatches = source.posts.filter((p) => {
    const row = postMap.get(p.slug);
    return !row || sha256(row.content) !== sha256(p.content);
  });
  const researchHashMismatches = source.researchNotes.filter((r) => {
    const row = researchMap.get(r.slug);
    return !row || sha256(row.content) !== sha256(r.content);
  });
  check(
    "SHA-256 of all post and research bodies matches source",
    postHashMismatches.length === 0 && researchHashMismatches.length === 0,
    `mismatches posts=${postHashMismatches.map((p) => p.slug).join(",")} research=${researchHashMismatches.map((r) => r.slug).join(",")}`
  );

  // 4. Every post.collectionSlug and projectSlug resolves to a real row
  const brokenRefs = dbPosts.filter(
    (p) =>
      (p.collectionSlug !== null && !colMap.has(p.collectionSlug)) ||
      (p.projectSlug !== null && !projMap.has(p.projectSlug))
  );
  check(
    "Every post collection_slug and project_slug resolves to a real row",
    brokenRefs.length === 0,
    brokenRefs.map((p) => p.slug).join(",")
  );

  // 5. Metadata equality (dates, tags, orderIndex, status, completed, draft)
  const postMetaMismatches = source.posts.filter((p) => {
    const row = postMap.get(p.slug);
    if (!row) return true;
    return (
      row.title !== p.title ||
      row.excerpt !== p.excerpt ||
      row.date !== p.date ||
      !arraysEqual(row.tags, p.tags) ||
      row.collectionSlug !== p.collectionSlug ||
      row.projectSlug !== p.projectSlug ||
      row.orderIndex !== p.orderIndex ||
      row.status !== p.status
    );
  });
  const researchMetaMismatches = source.researchNotes.filter((r) => {
    const row = researchMap.get(r.slug);
    if (!row) return true;
    return (
      row.title !== r.title ||
      row.description !== r.description ||
      row.status !== r.status ||
      !arraysEqual(row.tags, r.tags) ||
      row.completed !== r.completed ||
      row.draft !== r.draft
    );
  });
  check(
    "All dates, tags, orderIndex, status, completed, and draft fields match source",
    postMetaMismatches.length === 0 && researchMetaMismatches.length === 0,
    `posts=${postMetaMismatches.map((p) => p.slug).join(",")} research=${researchMetaMismatches.map((r) => r.slug).join(",")}`
  );

  // 6. Set of public URLs implied by DB equals set implied by files
  const sourceUrls = new Set<string>([
    ...source.posts
      .filter((p) => p.status === "published")
      .map((p) => `/journal/${p.slug}`),
    ...source.collections.map((c) => `/collections/${c.slug}`),
    ...source.projects.map((p) => `/projects/${p.slug}`),
    ...source.researchNotes
      .filter((r) => !r.draft)
      .map((r) => `/research/${r.slug}`),
  ]);
  const dbUrls = new Set<string>([
    ...dbPosts
      .filter((p) => p.status === "published")
      .map((p) => `/journal/${p.slug}`),
    ...dbCollections.map((c) => `/collections/${c.slug}`),
    ...dbProjects.map((p) => `/projects/${p.slug}`),
    ...dbResearch
      .filter((r) => !r.draft)
      .map((r) => `/research/${r.slug}`),
  ]);
  check(
    `Public URL set matches (${dbUrls.size} URLs)`,
    setsEqual(sourceUrls, dbUrls)
  );

  if (failures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("verify-migration failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
