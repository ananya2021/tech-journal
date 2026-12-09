"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/auth/owner-action";
import { verifyPassword } from "@/lib/auth/password";
import {
  clearFailedAttempts,
  getClientIpHash,
  isRateLimited,
  recordFailedAttempt,
} from "@/lib/auth/rate-limit";
import {
  createSession,
  destroySession,
  sanitizeNextPath,
  setSessionCookie,
} from "@/lib/auth/session";

export interface LoginInput {
  password: string;
  next?: string | null;
}

export async function loginAction(input: LoginInput): Promise<ActionResult> {
  try {
    const ipHash = await getClientIpHash();

    if (await isRateLimited(ipHash)) {
      return {
        ok: false,
        error: "Too many failed attempts. Please try again later.",
      };
    }

    const storedHash = process.env.OWNER_PASSWORD_HASH;
    const password = typeof input?.password === "string" ? input.password : "";

    if (!verifyPassword(password, storedHash)) {
      await recordFailedAttempt(ipHash);
      return { ok: false, error: "Invalid credentials" };
    }

    await clearFailedAttempts(ipHash);
    const token = await createSession();
    await setSessionCookie(token);

    revalidatePath("/", "layout");
    return { ok: true, redirectTo: sanitizeNextPath(input?.next) };
  } catch (error) {
    console.error("loginAction failed:", error);
    return { ok: false, error: "Unable to sign in right now. Please try again." };
  }
}

export async function logoutAction(): Promise<ActionResult> {
  try {
    await destroySession();
    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/login" };
  } catch (error) {
    console.error("logoutAction failed:", error);
    return { ok: false, error: "Failed to sign out cleanly. Please try again." };
  }
}
