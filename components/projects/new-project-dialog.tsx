"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createProjectAction } from "@/lib/actions/taxonomy-actions";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

export interface ProjectPrefill {
  title?: string;
  description?: string;
  techStack?: string;
}

export function NewProjectDialog({ prefill }: { prefill?: ProjectPrefill }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(Boolean(prefill?.title || prefill?.description));
  const [title, setTitle] = React.useState(prefill?.title ?? "");
  const [description, setDescription] = React.useState(prefill?.description ?? "");
  const [status, setStatus] = React.useState<ProjectStatus>("ongoing");
  const [techStackInput, setTechStackInput] = React.useState(prefill?.techStack ?? "");
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function resetForm() {
    setTitle("");
    setDescription("");
    setStatus("ongoing");
    setTechStackInput("");
    setError(null);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Project name is required.");
      return;
    }
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setError(null);

    const techStack = techStackInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    startTransition(async () => {
      try {
        const result = await createProjectAction({
          title: title.trim(),
          description: description.trim(),
          status,
          techStack,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        resetForm();
        setOpen(false);
        router.refresh();
      } catch {
        setError("Failed to create project. Please try again.");
      }
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button size="lg">
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          New Project
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-foreground/20 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-lifted">
          <div className="mb-5 flex items-center justify-between">
            <Dialog.Title className="font-serif text-2xl text-foreground">
              New Project
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="project-name">
                Project Name
              </label>
              <input
                id="project-name"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="TurboQuant"
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="project-description">
                Description
              </label>
              <textarea
                id="project-description"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What this project is about..."
                className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-muted-foreground">Status</span>
              <div className="flex gap-2">
                {(["ongoing", "completed"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatus(option)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors duration-300",
                      status === option
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="project-tech-stack">
                Tech Stack <span className="text-muted-foreground/60">(comma separated)</span>
              </label>
              <input
                id="project-tech-stack"
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
                placeholder="Next.js, TypeScript, Tailwind CSS"
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-accent-rose/25 px-4 py-2.5 text-sm text-foreground">
                {error}
              </p>
            )}

            <div className="mt-1 flex justify-end gap-3">
              <Dialog.Close asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={isPending}>
                Create Project
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}