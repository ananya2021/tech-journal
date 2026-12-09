"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/editor/tag-input";
import { EditorTabs } from "@/components/editor/editor-tabs";
import { MarkdownToolbar } from "@/components/editor/markdown-toolbar";
import { MarkdownPreview } from "@/components/editor/markdown-preview";
import { SelectField } from "@/components/editor/select-field";
import { DeleteEntryDialog } from "@/components/editor/delete-entry-dialog";
import { slugify } from "@/lib/slug";
import {
  saveResearchAction,
  publishResearchAction,
  deleteResearchAction,
} from "@/lib/actions/research-actions";
import { RESEARCH_STATUSES, RESEARCH_STATUS_LABELS } from "@/types/research";
import type { ResearchFormInput, ResearchNote, ResearchStatus } from "@/types/research";

export function ResearchEditorShell({ note }: { note?: ResearchNote }) {
  const router = useRouter();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = React.useState(note?.title ?? "");
  const [description, setDescription] = React.useState(note?.description ?? "");
  const [status, setStatus] = React.useState<ResearchStatus>(note?.status ?? "idea");
  const [tags, setTags] = React.useState<string[]>(note?.tags ?? []);
  const [completed, setCompleted] = React.useState(note?.completed ?? false);
  const [content, setContent] = React.useState(note?.content ?? "");
  const [tab, setTab] = React.useState<"write" | "preview">("write");
  const [isPending, startTransition] = React.useTransition();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const slugPreview = slugify(title) || "untitled-idea";
  const isEditing = Boolean(note);

  function buildInput(): ResearchFormInput | null {
    if (!title.trim()) {
      setError("Title is required.");
      return null;
    }
    setError(null);
    return {
      title: title.trim(),
      description: description.trim(),
      status,
      tags,
      completed,
      content,
    };
  }

  function handleSaveDraft() {
    const input = buildInput();
    if (!input) return;
    startTransition(async () => {
      try {
        const result = await saveResearchAction(input, note?.slug);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/research");
        router.refresh();
      } catch {
        setError("Failed to save draft due to a network or server error.");
      }
    });
  }

  function handlePublish() {
    const input = buildInput();
    if (!input) return;
    startTransition(async () => {
      try {
        const result = await publishResearchAction(input, note?.slug);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/research");
        router.refresh();
      } catch {
        setError("Failed to publish research note due to a network or server error.");
      }
    });
  }

  function handleDelete() {
    if (!note) return;
    startTransition(async () => {
      try {
        const result = await deleteResearchAction(note.slug);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/research");
        router.refresh();
      } catch {
        setError("Failed to delete research note due to a network or server error.");
      }
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 lg:flex-row lg:items-start lg:gap-8">
      <div className="flex w-full max-w-3xl flex-col gap-10">
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="research-title">
            Title
          </label>
          <input
            id="research-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Idea title"
            className="w-full border-none bg-transparent font-serif text-4xl text-foreground placeholder:text-muted-foreground/50 focus:outline-none sm:text-5xl"
          />
          <p className="font-mono text-xs text-muted-foreground">
            /research/{slugPreview}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="research-description">
            Short Description
          </label>
          <textarea
            id="research-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="A one-line summary of this idea..."
            className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="research-tags"
            className="text-sm font-medium text-muted-foreground"
          >
            Tags
          </label>
          <TagInput id="research-tags" tags={tags} onChange={setTags} />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <EditorTabs value={tab} onChange={setTab} />
            {tab === "write" ? (
              <label
                htmlFor="research-notes"
                className="text-sm font-medium text-muted-foreground"
              >
                Notes
              </label>
            ) : (
              <span className="text-sm font-medium text-muted-foreground">Notes</span>
            )}
          </div>

          {tab === "write" ? (
            <div className="flex flex-col gap-2">
              <MarkdownToolbar textareaRef={textareaRef} value={content} onChange={setContent} />
              <textarea
                id="research-notes"
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Jot down the idea, observation, or question..."
                className="min-h-[400px] w-full resize-none rounded-2xl border border-border bg-surface px-6 py-6 font-mono text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ) : (
            <div className="min-h-[400px] rounded-2xl border border-border bg-surface px-6 py-6 sm:px-10">
              <MarkdownPreview content={content} />
            </div>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-accent-rose/25 px-4 py-3 text-sm text-foreground">
            {error}
          </p>
        )}

        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div>
            {isEditing && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeleteOpen(true)}
                disabled={isPending}
                className="text-muted-foreground hover:text-foreground"
              >
                Delete Idea
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={handleSaveDraft} disabled={isPending}>
              Save Draft
            </Button>
            <Button type="button" onClick={handlePublish} disabled={isPending}>
              Publish
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6">
          <div>
            <p className="mb-1 font-serif text-lg text-foreground">Idea Details</p>
            <p className="text-sm text-muted-foreground">
              Research notes are standalone — they don&apos;t belong to a
              Collection or Project.
            </p>
          </div>

          <SelectField
            id="status"
            label="Status"
            required
            value={status}
            onChange={(value) => setStatus(value as ResearchStatus)}
            options={RESEARCH_STATUSES.map((s) => ({
              value: s,
              label: RESEARCH_STATUS_LABELS[s],
            }))}
          />

          <label className="inline-flex cursor-pointer items-center gap-2 border-t border-border pt-5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              className="h-4 w-4 accent-foreground"
            />
            Mark as completed
          </label>
        </div>
      </div>

      {note && (
        <DeleteEntryDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          onConfirm={handleDelete}
          title={note.title}
        />
      )}
    </div>
  );
}