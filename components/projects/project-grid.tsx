import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/journal/empty-state";
import type { ProjectDefinition, ProjectStatus } from "@/types/project";
import type { ProjectsByStatus } from "@/lib/projects";

const GROUP_ORDER: ProjectStatus[] = ["ongoing", "completed"];

const GROUP_LABELS: Record<ProjectStatus, string> = {
  "ongoing": "Ongoing",
  "completed": "Completed",
};

export function ProjectGrid({ grouped }: { grouped: ProjectsByStatus }) {
  const hasAny = GROUP_ORDER.some((key) => grouped[key].length > 0);

  if (!hasAny) {
    return (
      <EmptyState
        title="No projects yet"
        description="Nothing has been documented here yet. Built things will appear as they're written up."
      />
    );
  }

  return (
    <div className="flex flex-col gap-16">
      {GROUP_ORDER.map((key) => {
        const projects: ProjectDefinition[] = grouped[key];
        if (projects.length === 0) return null;

        return (
          <div key={key} className="flex flex-col gap-6">
            <h2 className="font-serif text-2xl text-foreground">
              {GROUP_LABELS[key]}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <ProjectCard key={project.slug} project={project} index={index} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}