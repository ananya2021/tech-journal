import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE_NAME, sanitizeNextPath } from "@/lib/auth/session-utils";

/**
 * Optimistic route gate for owner-only pages.
 * Note: This only checks whether the session cookie is present; the
 * authoritative DB session check is enforced by requireOwner() in every
 * owner page and ownerAction() in every Server Action.
 */
export function proxy(request: NextRequest) {
  // Let Server Action POST requests pass through to ownerAction() so
  // unauthorized RPC calls receive a structured { ok: false, error: "Unauthorized" } response.
  if (request.method === "POST" && request.headers.has("next-action")) {
    return NextResponse.next();
  }

  if (!request.cookies.has(SESSION_COOKIE_NAME)) {
    const loginUrl = new URL("/login", request.url);
    const nextPath = sanitizeNextPath(
      `${request.nextUrl.pathname}${request.nextUrl.search}`
    );
    loginUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/new",
    "/dashboard/edit/:path*",
    "/research/new",
    "/research/:slug/edit",
  ],
};
