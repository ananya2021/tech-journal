import "server-only";

import { createHash } from "node:crypto";
import { and, count, eq, gte, lt } from "drizzle-orm";
import { headers } from "next/headers";

import { getDb } from "@/lib/db/client";
import { loginAttempts } from "@/lib/db/schema";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function getClientIpHash(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const firstIp = forwarded?.split(",")[0]?.trim();
  const fallbackIp = headerStore.get("x-real-ip")?.trim();
  const clientKey = firstIp || fallbackIp || "local-unknown";

  return createHash("sha256").update(clientKey, "utf8").digest("hex");
}

export async function isRateLimited(ipHash: string): Promise<boolean> {
  const db = getDb();
  const cutoff = new Date(Date.now() - WINDOW_MS);

  await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, cutoff));

  const [row] = await db
    .select({ total: count() })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.ipHash, ipHash),
        gte(loginAttempts.attemptedAt, cutoff)
      )
    );

  return Number(row?.total ?? 0) >= MAX_FAILED_ATTEMPTS;
}

export async function recordFailedAttempt(ipHash: string): Promise<void> {
  const db = getDb();
  await db.insert(loginAttempts).values({
    ipHash,
    attemptedAt: new Date(),
  });
}

export async function clearFailedAttempts(ipHash: string): Promise<void> {
  const db = getDb();
  await db.delete(loginAttempts).where(eq(loginAttempts.ipHash, ipHash));
}
