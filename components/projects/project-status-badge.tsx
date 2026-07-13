import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const isCompleted = status === "completed";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        isCompleted
          ? "bg-accent-sage/35 text-foreground/80"
          : "bg-accent-peach/35 text-foreground/80"
      )}
    >
      {isCompleted ? "Completed" : "Ongoing"}
    </span>
  );
}