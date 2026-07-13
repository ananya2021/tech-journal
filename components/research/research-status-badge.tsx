import { cn } from "@/lib/utils";
import { RESEARCH_STATUS_LABELS } from "@/types/research";
import type { ResearchStatus } from "@/types/research";

const STATUS_STYLES: Record<ResearchStatus, string> = {
  idea: "bg-accent-lavender/35",
  researching: "bg-accent-dusty-blue/35",
  building: "bg-accent-peach/35",
  completed: "bg-accent-sage/35",
  archived: "bg-muted",
};

export function ResearchStatusBadge({ status }: { status: ResearchStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium text-foreground/80",
        STATUS_STYLES[status]
      )}
    >
      {RESEARCH_STATUS_LABELS[status]}
    </span>
  );
}