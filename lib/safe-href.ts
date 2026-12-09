const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

export function safeHref(href?: string | null): string | null {
  if (!href || typeof href !== "string") {
    return null;
  }

  // Reject control characters (prevents obfuscated schemes like java\nscript:)
  if (/[\u0000-\u001f\u007f]/.test(href)) {
    return null;
  }

  const trimmed = href.trim();
  if (!trimmed) {
    return null;
  }

  // Reject protocol-relative URLs and backslash paths
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}
