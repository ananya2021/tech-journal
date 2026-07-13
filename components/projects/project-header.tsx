import { CalendarRange } from "lucide-react";

import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import type { ProjectDefinition } from "@/types/project";

export function ProjectHeader({ project }: { project: ProjectDefinition }) {
  return (
    <header className="mb-14 flex flex-col items-center text-center">
      <div className="mb-5">
        <ProjectStatusBadge status={project.status} />
      </div>

      <h1 className="text-balance font-serif text-4xl leading-tight text-foreground sm:text-5xl">
        {project.title}
      </h1>

      <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
        {project.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarRange className="h-3.5 w-3.5" strokeWidth={1.75} />
          {project.timeline}
        </span>
      </div>

      <div className="mt-6 flex w-full max-w-xs items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent-lavender"
            style={{ width: `${project.progress}%` }}
          />
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {project.progress}%
        </span>
      </div>
    </header>
  );
}