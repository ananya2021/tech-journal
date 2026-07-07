import { FileText, FilePenLine, Tags, Clock } from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import type { DashboardStats } from "@/lib/posts";

export function StatsGrid({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total Posts"
        value={String(stats.totalPosts)}
        icon={FileText}
        accent="bg-accent-lavender/35"
      />
      <StatCard
        label="Drafts"
        value={String(stats.totalDrafts)}
        icon={FilePenLine}
        accent="bg-accent-peach/35"
      />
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