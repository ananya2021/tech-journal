"use client";

import { SelectField } from "@/components/editor/select-field";
import type { CollectionDefinition } from "@/types/collection";
import type { ProjectDefinition } from "@/types/project";

export function PublishingSidebar({
  collection,
  onCollectionChange,
  project,
  onProjectChange,
  collections,
  projects,
  isPublished,
}: {
  collection: string;
  onCollectionChange: (value: string) => void;
  project: string;
  onProjectChange: (value: string) => void;
  collections: CollectionDefinition[];
  projects: ProjectDefinition[];
  isPublished: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6">
      <div>
        <p className="mb-1 font-serif text-lg text-foreground">Publishing</p>
        <p className="text-sm text-muted-foreground">
          Every published journal belongs to a Collection. A Project is
          optional.
        </p>
      </div>

      <SelectField
        id="collection"
        label="Collection"
        required
        value={collection}
        onChange={onCollectionChange}
        placeholder="Select a collection..."
        options={collections.map((c) => ({ value: c.slug, label: c.name }))}
      />

      <SelectField
        id="project"
        label="Project"
        value={project}
        onChange={onProjectChange}
        options={[
          { value: "", label: "None" },
          ...projects.map((p) => ({ value: p.slug, label: p.title })),
        ]}
      />

      <div className="flex flex-col gap-2 border-t border-border pt-5">
        <span className="text-sm font-medium text-muted-foreground">
          Status
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isPublished ? "bg-accent-sage" : "bg-accent-peach"
            }`}
          />
          <span className="text-sm text-foreground">
            {isPublished ? "Published" : "Draft"}
          </span>
        </div>
      </div>
    </div>
  );
}