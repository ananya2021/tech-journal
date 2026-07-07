import type { LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon?: LucideIcon;
}

export interface SocialLink {
  label: string;
  href: string;
  icon?: LucideIcon;
}

export type ThemeMode = "light" | "dark" | "system";

export interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}