import { CalendarDays, RefreshCw } from "lucide-react";

import { Tag } from "@/components/journal/tag";
import { ReadingTime } from "@/components/journal/reading-time";
import { StatusBadge } from "@/components/projects/status-badge";
import { formatDate } from "@/lib/format";
import type { ProjectMeta } from "@/types/project";

export function ProjectHeader({ project }: { project: ProjectMeta }) {
  return (
    <header className="mb-12 flex flex-col items-center text-center">
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        <StatusBadge status={project.status} />
        {project.tags.map((tag) => (
          <Tag key={tag} label={tag} />
        ))}
      </div>

      <h1 className="text-balance font-serif text-4xl leading-tight text-foreground sm:text-5xl md:text-6xl">
        {project.title}
      </h1>

      <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
        {project.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
          Started {formatDate(project.started)}
        </span>
        <span className="text-border">•</span>
        <span className="inline-flex items-center gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Updated {formatDate(project.updated)}
        </span>
        <span className="text-border">•</span>
        <ReadingTime minutes={project.readingTime} />
      </div>
    </header>
  );
}