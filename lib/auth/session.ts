import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getDb } from "@/lib/db/client";
import { sessions } from "@/lib/db/schema";
import { SESSION_COOKIE_NAME, sanitizeNextPath } from "@/lib/auth/session-utils";

export { SESSION_COOKIE_NAME, sanitizeNextPath };
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export interface OwnerSession {
  id: string;
  expiresAt: Date;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export async function createSession(): Promise<string> {
  const db = getDb();
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.insert(sessions).values({
    tokenHash,
    expiresAt,
    createdAt: now,
  });

  return token;
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getOwnerSession(): Promise<OwnerSession | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const db = getDb();
    const tokenHash = hashToken(rawToken);
    const [row] = await db
      .select({
        id: sessions.id,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .where(
        and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date()))
      )
      .limit(1);

    return row ?? null;
  } catch {
    return null;
  }
}

export async function requireOwner(currentPath?: string): Promise<OwnerSession> {
  const session = await getOwnerSession();
  if (!session) {
    const safeNext = currentPath ? sanitizeNextPath(currentPath) : null;
    redirect(
      safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login"
    );
  }
  return session;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const db = getDb();
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(rawToken)));
  }

  await clearSessionCookie();
}
