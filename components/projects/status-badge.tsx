import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

const STATUS_CONFIG: Record<
  ProjectStatus,
  { 
    label: string;
     dot: string; 
     className: string 
  }
> = {
  "in-progress": {
    label: "In Progress",
    dot: "🟡",
    className: "bg-accent-peach/35",
  },
  completed: {
    label: "Completed",
    dot: "🟢",
    className: "bg-accent-sage/35",
  },
  archived: {
    label: "Archived",
    dot: "⚪",
    className: "bg-muted",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-foreground/80",
        config.className,
        className
      )}
    >
      <span aria-hidden="true">{config.dot}</span>
      {config.label}
    </span>
  );
}