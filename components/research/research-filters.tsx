"use client";

import { cn } from "@/lib/utils";
import { RESEARCH_STATUS_LABELS } from "@/types/research";
import type { ResearchStatus } from "@/types/research";

export type ResearchStatusFilter = "all" | ResearchStatus;

const FILTER_OPTIONS: ResearchStatusFilter[] = [
  "all",
  "idea",
  "researching",
  "building",
  "completed",
  "archived",
];

export function ResearchFilters({
  statusFilter,
  onStatusFilterChange,
  showCompleted,
  onShowCompletedChange,
}: {
  statusFilter: ResearchStatusFilter;
  onStatusFilterChange: (value: ResearchStatusFilter) => void;
  showCompleted: boolean;
  onShowCompletedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onStatusFilterChange(option)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors duration-300",
              statusFilter === option
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {option === "all" ? "All" : RESEARCH_STATUS_LABELS[option]}
          </button>
        ))}
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={showCompleted}
          onChange={(e) => onShowCompletedChange(e.target.checked)}
          className="h-4 w-4 accent-foreground"
        />
        Show Completed
      </label>
    </div>
  );
}