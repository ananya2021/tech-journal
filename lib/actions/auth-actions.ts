"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

export async function loginAction(
  input: LoginInput
): Promise<{ ok: false; error: string } | void> {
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
  redirect(sanitizeNextPath(input?.next));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/login");
}
