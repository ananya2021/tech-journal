import "server-only";

import { getOwnerSession } from "@/lib/auth/session";

export type ActionResult<T = undefined> = T extends undefined
  ? { ok: true; redirectTo?: string } | { ok: false; error: string }
  : { ok: true; data: T; redirectTo?: string } | { ok: false; error: string };

export function ownerAction<TArgs extends unknown[], TResult>(
  handler: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult | { ok: false; error: string }> {
  return async (...args: TArgs) => {
    const session = await getOwnerSession();
    if (!session) {
      return { ok: false, error: "Unauthorized" };
    }
    return handler(...args);
  };
}
