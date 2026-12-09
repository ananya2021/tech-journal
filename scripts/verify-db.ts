import assert from "node:assert/strict";
import fs from "node:fs";
import { count } from "drizzle-orm";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

import { getDb } from "@/lib/db/client";
import {
  collections,
  loginAttempts,
  posts,
  projects,
  researchNotes,
  sessions,
} from "@/lib/db/schema";
import {
  createCollection,
  deleteCollection,
  getAllCollectionDefinitions,
  getCollectionDefinition,
} from "@/lib/db/collections";
import {
  createPost,
  deletePost,
  getPostBySlug,
  getPublishedPosts,
  listDraftPosts,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/lib/db/posts";
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectBySlug,
} from "@/lib/db/projects";
import {
  createResearchNote,
  deleteResearchNote,
  getAllResearchNotes,
  getResearchNoteBySlug,
  toggleResearchCompletion,
  updateResearchNote,
} from "@/lib/db/research";

type TableCounts = Record<string, number>;

async function getAllTableCounts(): Promise<TableCounts> {
  const db = getDb();
  const [cRows, pRows, postRows, rRows, sRows, lRows] = await Promise.all([
    db.select({ n: count() }).from(collections),
    db.select({ n: count() }).from(projects),
    db.select({ n: count() }).from(posts),
    db.select({ n: count() }).from(researchNotes),
    db.select({ n: count() }).from(sessions),
    db.select({ n: count() }).from(loginAttempts),
  ]);
  return {
    collections: Number(cRows[0]?.n ?? 0),
    projects: Number(pRows[0]?.n ?? 0),
    posts: Number(postRows[0]?.n ?? 0),
    research_notes: Number(rRows[0]?.n ?? 0),
    sessions: Number(sRows[0]?.n ?? 0),
    login_attempts: Number(lRows[0]?.n ?? 0),
  };
}

async function main(): Promise<void> {
  const prefix = `verify-db-${Date.now()}`;
  const createdPosts: string[] = [];
  const createdCollections: string[] = [];
  const createdProjects: string[] = [];
  const createdResearch: string[] = [];

  const beforeCounts = await getAllTableCounts();
  console.log("Row counts BEFORE:", JSON.stringify(beforeCounts));

  try {
    // 1. Collections: create, read, duplicate-slug retry
    const col1 = await createCollection({
      name: `${prefix} Collection`,
      description: "Temporary verification collection",
      icon: "🧪",
    });
    createdCollections.push(col1.slug);

    const col2 = await createCollection({
      name: `${prefix} Collection`,
      description: "Duplicate slug retry check",
    });
    createdCollections.push(col2.slug);
    assert.equal(col2.slug, `${col1.slug}-2`);

    const fetchedCol = await getCollectionDefinition(col1.slug);
    assert.equal(fetchedCol?.icon, "🧪");
    const allCols = await getAllCollectionDefinitions();
    assert.ok(allCols.some((c) => c.slug === col1.slug));
    console.log("PASS: collections create, read, duplicate-slug retry");

    // 2. Projects: create, read, duplicate-slug retry
    const proj1 = await createProject({
      title: `${prefix} Project`,
      description: "Temporary verification project",
      status: "ongoing",
      techStack: ["TypeScript", "Postgres"],
    });
    createdProjects.push(proj1.slug);

    const proj2 = await createProject({
      title: `${prefix} Project`,
      description: "Duplicate slug retry check",
      status: "completed",
      techStack: [],
    });
    createdProjects.push(proj2.slug);
    assert.equal(proj2.slug, `${proj1.slug}-2`);

    const fetchedProj = await getProjectBySlug(proj1.slug);
    assert.equal(fetchedProj?.title, `${prefix} Project`);
    const allProjects = await getAllProjects();
    assert.ok(allProjects.some((p) => p.slug === proj1.slug));
    console.log("PASS: projects create, read, duplicate-slug retry");

    // 3. Posts: draft filtering, duplicate-slug retry, collection check, publish,
    //    blocked collection delete, order preservation, unpublish
    const draftPost = await createPost({
      title: `${prefix} Entry`,
      excerpt: "Draft excerpt",
      date: "2026-12-06",
      tags: ["Test"],
      content: "Draft body",
      collectionSlug: col1.slug,
      projectSlug: proj1.slug,
      orderIndex: 42,
      status: "draft",
    });
    createdPosts.push(draftPost.slug);

    assert.equal(await getPostBySlug(draftPost.slug), undefined);
    assert.equal(
      (await getPostBySlug(draftPost.slug, { includeDrafts: true }))?.slug,
      draftPost.slug
    );
    assert.ok(!(await getPublishedPosts()).some((p) => p.slug === draftPost.slug));
    assert.ok((await listDraftPosts()).some((p) => p.slug === draftPost.slug));

    const dupPost = await createPost({
      title: `${prefix} Entry`,
      excerpt: "",
      date: "2026-12-06",
      tags: ["Test"],
      content: "Second body",
      collectionSlug: null,
      projectSlug: null,
      status: "draft",
    });
    createdPosts.push(dupPost.slug);
    assert.equal(dupPost.slug, `${draftPost.slug}-2`);

    await assert.rejects(
      () => publishPost(dupPost.slug),
      /Collection is required/
    );
    await assert.rejects(
      () =>
        createPost({
          title: `${prefix} Missing Collection`,
          excerpt: "",
          date: "2026-12-06",
          tags: ["Test"],
          content: "Body",
          collectionSlug: null,
          projectSlug: null,
          status: "published",
        }),
      /Collection is required/
    );

    const published = await publishPost(draftPost.slug);
    assert.equal(published?.draft, false);
    assert.equal((await getPostBySlug(draftPost.slug))?.slug, draftPost.slug);

    // Deleting a collection referenced by a published post must be blocked by CHECK constraint
    await assert.rejects(() => deleteCollection(col1.slug));
    assert.ok(await getCollectionDefinition(col1.slug));
    console.log("PASS: collection delete blocked while published posts reference it");

    await assert.rejects(
      () =>
        updatePost(draftPost.slug, {
          title: `${prefix} Entry`,
          excerpt: "Draft excerpt",
          date: "2026-12-06",
          tags: ["Test"],
          content: "Draft body",
          collectionSlug: null,
          projectSlug: proj1.slug,
        }),
      /Collection is required/
    );

    const updated = await updatePost(draftPost.slug, {
      title: `${prefix} Entry Updated`,
      excerpt: "Updated excerpt",
      date: "2026-12-06",
      tags: ["Test", "Updated"],
      content: "Updated body",
      collectionSlug: col1.slug,
      projectSlug: proj1.slug,
    });
    assert.equal(updated?.order, 42);

    const unpublished = await unpublishPost(draftPost.slug);
    assert.equal(unpublished?.draft, true);
    assert.equal(await getPostBySlug(draftPost.slug), undefined);
    console.log(
      "PASS: posts create, draft filtering, duplicate-slug retry, collection required check, publish, order preservation, unpublish"
    );

    // 4. Research notes: draft filtering, duplicate-slug retry, update, completion toggle
    const draftNote = await createResearchNote({
      title: `${prefix} Idea`,
      description: "Draft research idea",
      status: "idea",
      tags: ["Research"],
      completed: false,
      draft: true,
      content: "Notes",
    });
    createdResearch.push(draftNote.slug);

    assert.equal(await getResearchNoteBySlug(draftNote.slug), undefined);
    assert.equal(
      (await getResearchNoteBySlug(draftNote.slug, { includeDrafts: true }))
        ?.slug,
      draftNote.slug
    );
    assert.ok(
      !(await getAllResearchNotes()).some((n) => n.slug === draftNote.slug)
    );

    const dupNote = await createResearchNote({
      title: `${prefix} Idea`,
      description: "Duplicate check",
      status: "researching",
      tags: [],
      completed: false,
      draft: false,
      content: "Body",
    });
    createdResearch.push(dupNote.slug);
    assert.equal(dupNote.slug, `${draftNote.slug}-2`);

    const updatedNote = await updateResearchNote(draftNote.slug, {
      title: `${prefix} Idea`,
      description: "Published research idea",
      status: "researching",
      tags: ["Research"],
      completed: false,
      draft: false,
      content: "Updated notes",
    });
    assert.equal(updatedNote?.draft, false);

    const completedNote = await toggleResearchCompletion(draftNote.slug, true);
    assert.equal(completedNote?.completed, true);
    assert.equal(completedNote?.status, "completed");

    const uncompletedNote = await toggleResearchCompletion(draftNote.slug, false);
    assert.equal(uncompletedNote?.completed, false);
    assert.equal(uncompletedNote?.status, "researching");
    console.log(
      "PASS: research create, draft filtering, duplicate-slug retry, update, completion toggle"
    );
  } finally {
    for (const slug of createdPosts) {
      await deletePost(slug);
    }
    for (const slug of createdResearch) {
      await deleteResearchNote(slug);
    }
    for (const slug of createdCollections) {
      await deleteCollection(slug);
    }
    for (const slug of createdProjects) {
      await deleteProject(slug);
    }
    console.log("PASS: cleaned up all test rows");
  }

  const afterCounts = await getAllTableCounts();
  console.log("Row counts AFTER:", JSON.stringify(afterCounts));
  assert.deepEqual(afterCounts, beforeCounts);
  console.log("PASS: all table row counts identical before and after");
}

main().catch((err) => {
  console.error("verify-db failed:", err);
  process.exit(1);
});
