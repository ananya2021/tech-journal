import { FileText, FilePenLine, Tags, Clock } from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import type { DashboardStats } from "@/lib/posts";
import { cn } from "@/lib/utils";

export function StatsGrid({
  stats,
  isOwner = false,
}: {
  stats: DashboardStats;
  isOwner?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2",
        isOwner ? "lg:grid-cols-4" : "lg:grid-cols-3"
      )}
    >
      <StatCard
        label="Total Posts"
        value={String(stats.totalPosts)}
        icon={FileText}
        accent="bg-accent-lavender/35"
      />
      {isOwner && (
        <StatCard
          label="Drafts"
          value={String(stats.totalDrafts)}
          icon={FilePenLine}
          accent="bg-accent-peach/35"
        />
      )}
      <StatCard
        label="Total Tags"
        value={String(stats.totalTags)}
        icon={Tags}
        accent="bg-accent-sage/35"
      />
      <StatCard
        label="Total Reading Time"
        value={`${stats.totalReadingTime} min`}
        icon={Clock}
        accent="bg-accent-dusty-blue/35"
      />
    </div>
  );
}
