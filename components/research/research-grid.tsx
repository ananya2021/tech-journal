"use client";

import * as React from "react";

import { ResearchCard } from "@/components/research/research-card";
import { ResearchFilters } from "@/components/research/research-filters";
import type { ResearchStatusFilter } from "@/components/research/research-filters";
import { EmptyState } from "@/components/journal/empty-state";
import type { ResearchNoteMeta } from "@/types/research";

export function ResearchGrid({
  notes,
  isOwner = false,
}: {
  notes: ResearchNoteMeta[];
  isOwner?: boolean;
}) {
  const [statusFilter, setStatusFilter] = React.useState<ResearchStatusFilter>("all");
  const [showCompleted, setShowCompleted] = React.useState(true);

  const filtered = notes.filter((note) => {
    if (statusFilter !== "all" && note.status !== statusFilter) return false;
    if (!showCompleted && note.completed) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return (
    <div className="flex flex-col gap-8">
      <ResearchFilters
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        showCompleted={showCompleted}
        onShowCompletedChange={setShowCompleted}
      />

      {sorted.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((note, index) => (
            <ResearchCard
              key={note.slug}
              note={note}
              index={index}
              isOwner={isOwner}
            />
          ))}
        </div>
      )}
    </div>
  );
}
