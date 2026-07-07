import type { LucideIcon } from "lucide-react";
import { NotebookPen } from "lucide-react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  className?: string;
}

/**
 * Generic empty-state used by the Journal grid and reused by Projects and
 * related-content sections. Props are optional with defaults matching the
 * original Journal copy exactly, so existing call sites (e.g. PostGrid's
 * <EmptyState />) render identically to before this was made reusable.
 */
export function EmptyState({
  icon: Icon = NotebookPen,
  title = "No entries yet",
  description = "This notebook is empty. New journal entries will appear here as they are written.",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center",
        className
      )}
    >
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-lavender/30">
        <Icon className="h-5 w-5 text-foreground" strokeWidth={1.75} />
      </span>
      <h3 className="font-serif text-2xl text-foreground">{title}</h3>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}