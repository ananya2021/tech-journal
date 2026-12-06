import type { NavItem, SocialLink } from "@/types";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).toString().replace(/\/+$/, "");
  } catch {
    return "http://localhost:3000";
  }
}

export const SITE_CONFIG = {
  name: "Tech Journal",
  tagline: "Build. Learn. Document. Repeat.",
  description:
    "A personal learning operating system for documenting AI, programming, research, and technology.",
  url: resolveSiteUrl(),
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Collections", href: "/collections" },
  { label: "Research", href: "/research" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "About", href: "/about" },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { label: "GitHub", href: "https://github.com" },
  { label: "Twitter", href: "https://twitter.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
];