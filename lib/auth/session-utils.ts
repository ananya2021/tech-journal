export const SESSION_COOKIE_NAME = "tj_session";

export function sanitizeNextPath(raw?: string | null): string {
  if (!raw) return "/dashboard";
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /[\r\n\0]/.test(trimmed)
  ) {
    return "/dashboard";
  }
  return trimmed;
}
