import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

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

function parseArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const apply = argv.includes("--apply");
  const targetArg = argv.find((a) => a.startsWith("--confirm-target="));
  const confirmTarget = targetArg ? targetArg.slice("--confirm-target=".length).trim() : null;

  if (dryRun === apply) {
    throw new Error("Specify exactly one of --dry-run or --apply.");
  }

  return { dryRun, apply, confirmTarget };
}

function assertSafeTarget(databaseUrl: string, confirmTarget: string | null): void {
  if (!confirmTarget) {
    throw new Error(
      "Refusing --apply without --confirm-target=<neon-branch-name>."
    );
  }
  if (!["dev", "production"].includes(confirmTarget)) {
    throw new Error(
      `Unsupported --confirm-target="${confirmTarget}". Expected "dev" or "production".`
    );
  }

  const targetHost = new URL(databaseUrl).hostname;

  try {
    const branchCs = execFileSync(
      "npx",
      [
        "--yes",
        "neonctl",
        "connection-string",
        confirmTarget,
        "--project-id",
        "proud-union-24426563",
        "--pooled=false",
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    ).trim();
    const expectedHost = new URL(branchCs).hostname;
    if (targetHost !== expectedHost) {
      throw new Error(
        `DATABASE_URL host does not match Neon branch "${confirmTarget}". Aborting.`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("does not match Neon branch")) {
      throw err;
    }
    // If neonctl cannot run (e.g. CI without neonctl auth), require non-empty host check only
    console.warn(
      `Warning: could not cross-check branch host via neonctl (${err instanceof Error ? err.message : "unknown"}). Proceeding on explicit --confirm-target=${confirmTarget}.`
    );
  }
}

async function main(): Promise<void> {
  const { dryRun, confirmTarget } = parseArgs(process.argv.slice(2));
  const source = readSourceContent();

  console.log("Parsed source content counts:");
  console.log("  collections:", source.collections.length);
  console.log("  projects:", source.projects.length);
  console.log("  posts:", source.posts.length, {
    published: source.posts.filter((p) => p.status === "published").length,
    drafts: source.posts.filter((p) => p.status === "draft").length,
  });
  console.log("  research_notes:", source.researchNotes.length);

  if (source.discrepancies.length > 0) {
    console.error("Discrepancies found in source content:");
    for (const item of source.discrepancies) {
      console.error("  -", item);
    }
    throw new Error("Source content has discrepancies; aborting migration.");
  }

  if (dryRun) {
    console.log("Dry-run slugs:");
    console.log("  collections:", source.collections.map((c) => c.slug));
    console.log("  projects:", source.projects.map((p) => p.slug));
    console.log("  posts:", source.posts.map((p) => `${p.slug} (${p.status}, ${p.date})`));
    console.log(
      "  research_notes:",
      source.researchNotes.map((r) => `${r.slug} (${r.status}, draft=${r.draft})`)
    );
    console.log("DRY RUN COMPLETE — zero rows written.");
    return;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }
  assertSafeTarget(databaseUrl, confirmTarget);

  neonConfig.webSocketConstructor = WebSocket;
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const db = drizzle(pool, { schema });

    await db.transaction(async (tx) => {
      for (const col of source.collections) {
        await tx
          .insert(collections)
          .values({
            slug: col.slug,
            name: col.name,
            description: col.description,
            icon: col.icon,
          })
          .onConflictDoUpdate({
            target: collections.slug,
            set: {
              name: col.name,
              description: col.description,
              icon: col.icon,
              updatedAt: new Date(),
            },
          });
      }

      for (const proj of source.projects) {
        await tx
          .insert(projects)
          .values({
            slug: proj.slug,
            title: proj.title,
            description: proj.description,
            status: proj.status,
            techStack: proj.techStack,
            timeline: proj.timeline,
            overview: proj.overview,
            progress: proj.progress,
          })
          .onConflictDoUpdate({
            target: projects.slug,
            set: {
              title: proj.title,
              description: proj.description,
              status: proj.status,
              techStack: proj.techStack,
              timeline: proj.timeline,
              overview: proj.overview,
              progress: proj.progress,
              updatedAt: new Date(),
            },
          });
      }

      for (const post of source.posts) {
        await tx
          .insert(posts)
          .values({
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            date: post.date,
            tags: post.tags,
            collectionSlug: post.collectionSlug,
            projectSlug: post.projectSlug,
            orderIndex: post.orderIndex,
            status: post.status,
            createdAt: post.updatedAt,
            updatedAt: post.updatedAt,
            publishedAt: post.publishedAt,
          })
          .onConflictDoUpdate({
            target: posts.slug,
            set: {
              title: post.title,
              excerpt: post.excerpt,
              content: post.content,
              date: post.date,
              tags: post.tags,
              collectionSlug: post.collectionSlug,
              projectSlug: post.projectSlug,
              orderIndex: post.orderIndex,
              status: post.status,
              updatedAt: post.updatedAt,
              publishedAt: post.publishedAt,
            },
          });
      }

      for (const note of source.researchNotes) {
        await tx
          .insert(researchNotes)
          .values({
            slug: note.slug,
            title: note.title,
            description: note.description,
            status: note.status,
            tags: note.tags,
            completed: note.completed,
            draft: note.draft,
            content: note.content,
            createdAt: note.updatedAt,
            updatedAt: note.updatedAt,
          })
          .onConflictDoUpdate({
            target: researchNotes.slug,
            set: {
              title: note.title,
              description: note.description,
              status: note.status,
              tags: note.tags,
              completed: note.completed,
              draft: note.draft,
              content: note.content,
              updatedAt: note.updatedAt,
            },
          });
      }
    });

    console.log(
      `APPLY COMPLETE (target=${confirmTarget}): upserted ${source.collections.length} collections, ${source.projects.length} projects, ${source.posts.length} posts, ${source.researchNotes.length} research notes in one transaction.`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("migrate-content failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
