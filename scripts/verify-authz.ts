import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { eq, like } from "drizzle-orm";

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

interface ManifestAction {
  id: string;
  filename: string;
  exportedName: string;
  routePath: string;
}

function loadActionManifest(): Map<string, ManifestAction> {
  const manifestRaw = fs.readFileSync(
    ".next/server/server-reference-manifest.js",
    "utf8"
  );
  const literal = manifestRaw
    .replace(/^self\.__RSC_SERVER_MANIFEST=/, "")
    .replace(/;?\s*$/, "");
  const manifest = JSON.parse(JSON.parse(literal)) as {
    node: Record<
      string,
      {
        exportedName: string;
        filename: string;
        workers: Record<string, unknown>;
      }
    >;
  };

  const map = new Map<string, ManifestAction>();
  for (const [id, entry] of Object.entries(manifest.node)) {
    const workerKeys = Object.keys(entry.workers);
    const preferred =
      workerKeys.find((k) => k === "app/dashboard/new/page") ??
      workerKeys.find((k) => k === "app/research/new/page") ??
      workerKeys[0] ??
      "app/page";

    let routePath = `/${preferred.replace(/^app\/?/, "").replace(/\/?page$/, "")}`;
    if (routePath === "/") routePath = "/";
    routePath = routePath
      .replace("[slug]", "welcome")
      .replace(/\/+$/, "") || "/";

    map.set(`${entry.filename}::${entry.exportedName}`, {
      id,
      filename: entry.filename,
      exportedName: entry.exportedName,
      routePath,
    });
  }
  return map;
}

async function waitForServer(baseUrl: string): Promise<void> {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(baseUrl);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Timed out waiting for local production server");
}

async function callServerAction(
  baseUrl: string,
  action: ManifestAction,
  args: unknown[],
  options: { cookie?: string; ip?: string } = {}
): Promise<{ status: number; text: string; headers: Headers }> {
  const headers: Record<string, string> = {
    Accept: "text/x-component",
    "Content-Type": "application/json",
    "Next-Action": action.id,
  };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.ip) headers["x-forwarded-for"] = options.ip;

  const res = await fetch(`${baseUrl}${action.routePath}`, {
    method: "POST",
    headers,
    body: JSON.stringify(args),
    redirect: "manual",
  });
  const text = await res.text();
  return { status: res.status, text, headers: res.headers };
}

function makeEphemeralPasswordHash(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024,
  });
  return `scrypt:16384:8:1:${salt.toString("base64url")}:${derived.toString("base64url")}`;
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("DATABASE_URL is required");
  if (new URL(databaseUrl).hostname.includes("-pooler")) {
    throw new Error("Expected direct dev DATABASE_URL");
  }

  const testPassword = `pw-${randomBytes(16).toString("hex")}`;
  const testHash = makeEphemeralPasswordHash(testPassword);
  const actions = loadActionManifest();
  const port = 3199;
  const baseUrl = `http://localhost:${port}`;

  const prefix = `authz-test-${Date.now()}`;
  const blockedIp = `198.51.100.${Math.floor(Math.random() * 200) + 10}`;
  const loginIp = `203.0.113.${Math.floor(Math.random() * 200) + 10}`;
  const ipHashesToClean = [
    createHash("sha256").update(blockedIp, "utf8").digest("hex"),
    createHash("sha256").update(loginIp, "utf8").digest("hex"),
  ];

  let server: ChildProcess | null = null;
  let sessionToken: string | null = null;

  try {
    server = spawn("npx", ["next", "start", "-p", String(port)], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        OWNER_PASSWORD_HASH: testHash,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    await waitForServer(baseUrl);
    console.log("Started local production server at", baseUrl);

    const getAction = (file: string, name: string): ManifestAction => {
      const a = actions.get(`${file}::${name}`);
      if (!a) throw new Error(`Action not found in manifest: ${file}::${name}`);
      return a;
    };

    const mutatingCalls: Array<{
      label: string;
      action: ManifestAction;
      args: unknown[];
    }> = [
      {
        label: "saveDraftAction",
        action: getAction("lib/actions/post-actions.ts", "saveDraftAction"),
        args: [
          {
            title: `${prefix} Unauth Draft`,
            excerpt: "",
            date: "2026-12-09",
            tags: ["Test"],
            content: "Body",
            collection: "ai-engineering",
            project: null,
          },
        ],
      },
      {
        label: "publishAction",
        action: getAction("lib/actions/post-actions.ts", "publishAction"),
        args: [
          {
            title: `${prefix} Unauth Post`,
            excerpt: "",
            date: "2026-12-09",
            tags: ["Test"],
            content: "Body",
            collection: "ai-engineering",
            project: null,
          },
        ],
      },
      {
        label: "updatePublishedAction",
        action: getAction("lib/actions/post-actions.ts", "updatePublishedAction"),
        args: [
          {
            title: "Should Not Update",
            excerpt: "",
            date: "2026-12-09",
            tags: ["Test"],
            content: "Hacked",
            collection: "ai-engineering",
            project: null,
          },
          "welcome",
        ],
      },
      {
        label: "unpublishAction",
        action: getAction("lib/actions/post-actions.ts", "unpublishAction"),
        args: ["welcome"],
      },
      {
        label: "deleteEntryAction",
        action: getAction("lib/actions/post-actions.ts", "deleteEntryAction"),
        args: ["welcome", "journal"],
      },
      {
        label: "saveResearchAction",
        action: getAction("lib/actions/research-actions.ts", "saveResearchAction"),
        args: [
          {
            title: `${prefix} Unauth Research`,
            description: "Desc",
            status: "idea",
            tags: [],
            completed: false,
            content: "Body",
          },
        ],
      },
      {
        label: "publishResearchAction",
        action: getAction("lib/actions/research-actions.ts", "publishResearchAction"),
        args: [
          {
            title: `${prefix} Unauth Research`,
            description: "Desc",
            status: "idea",
            tags: [],
            completed: false,
            content: "Body",
          },
        ],
      },
      {
        label: "toggleResearchCompletionAction",
        action: getAction(
          "lib/actions/research-actions.ts",
          "toggleResearchCompletionAction"
        ),
        args: ["a-night-food-delivery-app", true],
      },
      {
        label: "deleteResearchAction",
        action: getAction("lib/actions/research-actions.ts", "deleteResearchAction"),
        args: ["a-night-food-delivery-app"],
      },
      {
        label: "createCollectionAction",
        action: getAction("lib/actions/taxonomy-actions.ts", "createCollectionAction"),
        args: [{ name: `${prefix} Col`, description: "Desc" }],
      },
      {
        label: "createProjectAction",
        action: getAction("lib/actions/taxonomy-actions.ts", "createProjectAction"),
        args: [
          {
            title: `${prefix} Proj`,
            description: "Desc",
            status: "ongoing",
            techStack: [],
          },
        ],
      },
    ];

    // TEST 1: All 11 mutating Server Actions reject unauthenticated requests
    for (const item of mutatingCalls) {
      const res = await callServerAction(baseUrl, item.action, item.args);
      assert.ok(
        res.text.includes('"ok":false') && res.text.includes("Unauthorized"),
        `Expected Unauthorized for ${item.label}, got status=${res.status} body=${res.text}`
      );
    }
    console.log("PASS Test 1: All 11 mutating Server Actions reject unauthenticated POSTs");

    // TEST 2: Wrong password generic error + 5-attempt lockout + hashed IP check
    const loginAct = getAction("lib/actions/auth-actions.ts", "loginAction");
    for (let i = 1; i <= 5; i++) {
      const failRes = await callServerAction(
        baseUrl,
        loginAct,
        [{ password: "wrong-password", next: "/dashboard" }],
        { ip: blockedIp }
      );
      assert.ok(
        failRes.text.includes("Invalid credentials"),
        `Attempt ${i} should return Invalid credentials, got: ${failRes.text}`
      );
    }
    const lockedRes = await callServerAction(
      baseUrl,
      loginAct,
      [{ password: testPassword, next: "/dashboard" }],
      { ip: blockedIp }
    );
    assert.ok(
      lockedRes.text.includes("Too many failed attempts"),
      `6th attempt should be rate-limited even with valid password, got: ${lockedRes.text}`
    );

    const db = getDb();
    const attemptRows = await db
      .select()
      .from(loginAttempts)
      .where(eq(loginAttempts.ipHash, ipHashesToClean[0]!));
    assert.equal(attemptRows.length, 5);
    assert.ok(attemptRows.every((r) => r.ipHash !== blockedIp && /^[0-9a-f]{64}$/.test(r.ipHash)));
    console.log("PASS Test 2: Generic login error, 5-attempt rate limit lockout, hashed IP only");

    // TEST 3: Correct password sets HttpOnly, SameSite=Lax, Secure cookie
    const okLogin = await callServerAction(
      baseUrl,
      loginAct,
      [{ password: testPassword, next: "/dashboard/new" }],
      { ip: loginIp }
    );
    const setCookies = okLogin.headers.getSetCookie();
    const sessionCookieHeader = setCookies.find((c) => c.startsWith("tj_session="));
    assert.ok(sessionCookieHeader, "Expected tj_session Set-Cookie header");
    assert.ok(/httponly/i.test(sessionCookieHeader), "Expected HttpOnly flag");
    assert.ok(/samesite=lax/i.test(sessionCookieHeader), "Expected SameSite=Lax flag");
    assert.ok(/secure/i.test(sessionCookieHeader), "Expected Secure flag in production");

    sessionToken = sessionCookieHeader.split(";")[0]!;
    console.log("PASS Test 3: Login sets tj_session cookie with HttpOnly, SameSite=Lax, Secure");

    // TEST 4: With valid cookie, each action works (authenticated)
    const authCookie = sessionToken;
    const postDraft = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "saveDraftAction"),
      [
        {
          title: `${prefix} Entry`,
          excerpt: "Auth test",
          date: "2026-12-09",
          tags: ["Test"],
          content: "Draft body",
          collection: "ai-engineering",
          project: null,
        },
      ],
      { cookie: authCookie }
    );
    assert.ok(!postDraft.text.includes("Unauthorized"));

    const draftSlug = `${prefix}-entry`;
    const draftPageAnon = await fetch(`${baseUrl}/journal/${draftSlug}`);
    assert.equal(
      draftPageAnon.status,
      404,
      `Expected HTTP 404 for anonymous draft GET, got ${draftPageAnon.status}`
    );
    const anonDashBefore = await (await fetch(`${baseUrl}/dashboard`)).text();
    assert.equal(
      anonDashBefore.includes(`${prefix} Entry`),
      false,
      "Anonymous /dashboard must not expose draft title"
    );

    const postPublish = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "publishAction"),
      [
        {
          title: `${prefix} Entry`,
          excerpt: "Auth test",
          date: "2026-12-09",
          tags: ["Test"],
          content: "Published body",
          collection: "ai-engineering",
          project: null,
        },
        draftSlug,
        "drafts",
      ],
      { cookie: authCookie }
    );
    assert.ok(!postPublish.text.includes("Unauthorized"));

    const pubPageAnon = await fetch(`${baseUrl}/journal/${draftSlug}`);
    assert.equal(
      pubPageAnon.status,
      200,
      `Expected HTTP 200 after publish without redeploy, got ${pubPageAnon.status}`
    );

    const postUpdate = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "updatePublishedAction"),
      [
        {
          title: `${prefix} Entry Updated`,
          excerpt: "Auth test updated",
          date: "2026-12-09",
          tags: ["Test"],
          content: "Updated body",
          collection: "ai-engineering",
          project: null,
        },
        draftSlug,
      ],
      { cookie: authCookie }
    );
    assert.ok(!postUpdate.text.includes("Unauthorized"));
    const updatedSlugRes = await fetch(`${baseUrl}/journal/${draftSlug}`);
    assert.equal(
      updatedSlugRes.status,
      200,
      "Original URL slug must remain valid after title edit"
    );

    const postUnpublish = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "unpublishAction"),
      [draftSlug],
      { cookie: authCookie }
    );
    assert.ok(!postUnpublish.text.includes("Unauthorized"));
    const unpubPageAnon = await fetch(`${baseUrl}/journal/${draftSlug}`);
    assert.equal(
      unpubPageAnon.status,
      404,
      `Expected HTTP 404 immediately after unpublish, got ${unpubPageAnon.status}`
    );

    const postDelete = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "deleteEntryAction"),
      [draftSlug, "drafts"],
      { cookie: authCookie }
    );
    assert.ok(!postDelete.text.includes("Unauthorized"));

    const resDraft = await callServerAction(
      baseUrl,
      getAction("lib/actions/research-actions.ts", "saveResearchAction"),
      [
        {
          title: `${prefix} Idea`,
          description: "Desc",
          status: "idea",
          tags: ["Test"],
          completed: false,
          content: "Notes",
        },
      ],
      { cookie: authCookie }
    );
    assert.ok(!resDraft.text.includes("Unauthorized"));

    const resSlug = `${prefix}-idea`;
    const draftResearchAnon = await fetch(`${baseUrl}/research/${resSlug}`);
    assert.equal(
      draftResearchAnon.status,
      404,
      `Expected HTTP 404 for draft research note, got ${draftResearchAnon.status}`
    );
    const anonResearchList = await (await fetch(`${baseUrl}/research`)).text();
    assert.equal(
      anonResearchList.includes(`${prefix} Idea`),
      false,
      "Anonymous /research must not list draft notes"
    );

    const resPub = await callServerAction(
      baseUrl,
      getAction("lib/actions/research-actions.ts", "publishResearchAction"),
      [
        {
          title: `${prefix} Idea`,
          description: "Desc",
          status: "researching",
          tags: ["Test"],
          completed: false,
          content: "Published notes",
        },
        resSlug,
      ],
      { cookie: authCookie }
    );
    assert.ok(!resPub.text.includes("Unauthorized"));

    const resToggle = await callServerAction(
      baseUrl,
      getAction(
        "lib/actions/research-actions.ts",
        "toggleResearchCompletionAction"
      ),
      [resSlug, true],
      { cookie: authCookie }
    );
    assert.ok(!resToggle.text.includes("Unauthorized"));

    const resDel = await callServerAction(
      baseUrl,
      getAction("lib/actions/research-actions.ts", "deleteResearchAction"),
      [resSlug],
      { cookie: authCookie }
    );
    assert.ok(!resDel.text.includes("Unauthorized"));

    const colRes = await callServerAction(
      baseUrl,
      getAction("lib/actions/taxonomy-actions.ts", "createCollectionAction"),
      [{ name: `${prefix} Col`, description: "Temp col" }],
      { cookie: authCookie }
    );
    assert.ok(!colRes.text.includes("Unauthorized") && colRes.text.includes(prefix));

    const projRes = await callServerAction(
      baseUrl,
      getAction("lib/actions/taxonomy-actions.ts", "createProjectAction"),
      [
        {
          title: `${prefix} Proj`,
          description: "Temp proj",
          status: "ongoing",
          techStack: ["TS"],
        },
      ],
      { cookie: authCookie }
    );
    assert.ok(!projRes.text.includes("Unauthorized") && projRes.text.includes(prefix));

    // Concurrent same-title publishes should generate unique slugs via 23505 retry
    const raceTitle = `${prefix} Race`;
    const [race1, race2] = await Promise.all([
      callServerAction(
        baseUrl,
        getAction("lib/actions/post-actions.ts", "publishAction"),
        [
          {
            title: raceTitle,
            excerpt: "Race 1",
            date: "2026-12-09",
            tags: ["Test"],
            content: "Race body 1",
            collection: "ai-engineering",
            project: null,
          },
        ],
        { cookie: authCookie }
      ),
      callServerAction(
        baseUrl,
        getAction("lib/actions/post-actions.ts", "publishAction"),
        [
          {
            title: raceTitle,
            excerpt: "Race 2",
            date: "2026-12-09",
            tags: ["Test"],
            content: "Race body 2",
            collection: "ai-engineering",
            project: null,
          },
        ],
        { cookie: authCookie }
      ),
    ]);
    assert.ok(race1.text.includes('"ok":true') && race2.text.includes('"ok":true'));
    const raceRows = await db
      .select({ slug: posts.slug })
      .from(posts)
      .where(like(posts.slug, `${prefix}-race%`));
    assert.equal(raceRows.length, 2, "Expected 2 distinct posts from concurrent publish");

    // Verify invalid slugs are rejected even for authenticated owner
    for (const badSlug of ["../x", "a/b", "a".repeat(150)]) {
      const badDel = await callServerAction(
        baseUrl,
        getAction("lib/actions/post-actions.ts", "deleteEntryAction"),
        [badSlug, "journal"],
        { cookie: authCookie }
      );
      assert.ok(
        badDel.text.includes('"ok":false'),
        `Expected bad slug "${badSlug.slice(0, 20)}" to be rejected, got: ${badDel.text}`
      );
    }
    console.log(
      "PASS Test 4: All 11 mutating actions, draft privacy, unpublish 404, concurrent slug collision, & invalid slug checks"
    );

    // TEST 5: Logout deletes DB session row and invalidates old cookie replay
    const rawToken = sessionToken.replace(/^tj_session=/, "");
    const tokenHash = createHash("sha256").update(rawToken, "utf8").digest("hex");
    const [beforeLogout] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.tokenHash, tokenHash));
    assert.ok(beforeLogout, "Session row should exist before logout");

    const logoutAct = getAction("lib/actions/auth-actions.ts", "logoutAction");
    const logoutRes = await callServerAction(baseUrl, logoutAct, [], {
      cookie: authCookie,
    });
    const logoutCookies = logoutRes.headers.getSetCookie();
    assert.ok(
      logoutCookies.some((c) => c.startsWith("tj_session=;") || /max-age=0/i.test(c)),
      "Logout should expire tj_session cookie"
    );

    const [afterLogout] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.tokenHash, tokenHash));
    assert.equal(afterLogout, undefined, "Session row must be deleted after logout");

    const replayRes = await callServerAction(
      baseUrl,
      getAction("lib/actions/post-actions.ts", "saveDraftAction"),
      [
        {
          title: `${prefix} Replay`,
          excerpt: "",
          date: "2026-12-09",
          tags: ["Test"],
          content: "Body",
          collection: "ai-engineering",
          project: null,
        },
      ],
      { cookie: authCookie }
    );
    assert.ok(
      replayRes.text.includes('"ok":false') && replayRes.text.includes("Unauthorized"),
      `Replaying logged-out cookie must fail with Unauthorized, got: ${replayRes.text}`
    );
    console.log("PASS Test 5: Logout removes session row and invalidates replayed cookie");

    // TEST 6: Anonymous GET of owner routes redirects to /login
    const ownerRoutes = [
      "/dashboard/new",
      "/dashboard/edit/welcome",
      "/research/new",
      "/research/a-night-food-delivery-app/edit",
    ];
    for (const route of ownerRoutes) {
      const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      assert.ok(
        res.status === 307 || res.status === 308,
        `Expected 307/308 redirect on GET ${route}, got ${res.status}`
      );
      const location = res.headers.get("location") ?? "";
      assert.ok(
        location.includes("/login"),
        `Expected redirect to /login on GET ${route}, got ${location}`
      );
    }
    console.log("PASS Test 6: Anonymous GET of all 4 owner routes redirects to /login");

    // TEST 7: HTTP 404 on unknown slugs + no secrets in client JS bundle
    for (const missingRoute of [
      "/journal/nonexistent-slug-check",
      "/collections/nonexistent-slug-check",
      "/projects/nonexistent-slug-check",
      "/research/nonexistent-slug-check",
    ]) {
      const missingRes = await fetch(`${baseUrl}${missingRoute}`);
      assert.equal(
        missingRes.status,
        404,
        `Expected HTTP 404 on ${missingRoute}, got ${missingRes.status}`
      );
    }
    const staticDir = path.join(process.cwd(), ".next/static");
    const stack = [staticDir];
    const forbiddenTerms = ["OWNER_PASSWORD_HASH", "DATABASE_URL", testPassword];
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (entry.name.endsWith(".js")) {
          const code = fs.readFileSync(full, "utf8");
          for (const term of forbiddenTerms) {
            assert.equal(
              code.includes(term),
              false,
              `Secret term ${term} leaked into client bundle ${full}`
            );
          }
        }
      }
    }
    console.log("PASS Test 7: Real HTTP 404 on unknown slugs & zero secrets in .next/static");
  } finally {
    if (server) {
      server.kill("SIGTERM");
    }
    // Clean up any DB rows created during tests
    const db = getDb();
    for (const ipHash of ipHashesToClean) {
      await db.delete(loginAttempts).where(eq(loginAttempts.ipHash, ipHash));
    }
    if (sessionToken) {
      const rawToken = sessionToken.replace(/^tj_session=/, "");
      const tokenHash = createHash("sha256").update(rawToken, "utf8").digest("hex");
      await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    }
    await db.delete(posts).where(like(posts.slug, `${prefix}%`));
    await db.delete(researchNotes).where(like(researchNotes.slug, `${prefix}%`));
    await db.delete(collections).where(like(collections.slug, `${prefix}%`));
    await db.delete(projects).where(like(projects.slug, `${prefix}%`));
    console.log("PASS: cleaned up authz test state");
  }
}

main().catch((err) => {
  console.error("verify-authz failed:", err);
  process.exit(1);
});
