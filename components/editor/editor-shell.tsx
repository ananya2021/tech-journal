"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/editor/tag-input";
import { EditorTabs } from "@/components/editor/editor-tabs";
import { MarkdownToolbar } from "@/components/editor/markdown-toolbar";
import { MarkdownPreview } from "@/components/editor/markdown-preview";
import { PublishingSidebar } from "@/components/editor/publishing-sidebar";
import { DeleteEntryDialog } from "@/components/editor/delete-entry-dialog";
import { slugify } from "@/lib/slug";
import {
  saveDraftAction,
  publishAction,
  updatePublishedAction,
  unpublishAction,
  deleteEntryAction,
} from "@/lib/actions/post-actions";
import type { PostFormInput } from "@/types/editor";
import type { Entry } from "@/types/post";
import type { CollectionDefinition } from "@/types/collection";
import type { ProjectDefinition } from "@/types/project";

export interface JournalPrefill {
  title?: string;
  excerpt?: string;
  tags?: string[];
}

export function EditorShell({
  entry,
  collections,
  projects,
  prefill,
  defaultDate = "",
}: {
  entry?: Entry;
  collections: CollectionDefinition[];
  projects: ProjectDefinition[];
  prefill?: JournalPrefill;
  defaultDate?: string;
}) {
  const router = useRouter();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = React.useState(entry?.title ?? prefill?.title ?? "");
  const [excerpt, setExcerpt] = React.useState(
    entry?.excerpt ?? prefill?.excerpt ?? ""
  );
  const [date, setDate] = React.useState(entry?.date ?? defaultDate);
  const [tags, setTags] = React.useState<string[]>(
    entry?.tags ?? prefill?.tags ?? []
  );
  const [content, setContent] = React.useState(entry?.content ?? "");
  const [collection, setCollection] = React.useState(entry?.collection ?? "");
  const [project, setProject] = React.useState(entry?.project ?? "");
  const [tab, setTab] = React.useState<"write" | "preview">("write");
  const [isPending, startTransition] = React.useTransition();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const slugPreview = entry
    ? entry.slug
    : slugify(title) || "untitled-entry";
  const isEditingPublished = entry?.location === "journal";
  const isEditingDraft = entry?.location === "drafts";

  function buildInput(requireCollection: boolean): PostFormInput | null {
    if (!title.trim()) {
      setError("Title is required.");
      return null;
    }
    if (!date) {
      setError("Date is required.");
      return null;
    }
    if (tags.length === 0) {
      setError("At least one tag is required.");
      return null;
    }
    if (!content.trim()) {
      setError("Content is required.");
      return null;
    }
    if (requireCollection && !collection) {
      setError("Please select a Collection.");
      return null;
    }
    setError(null);
    return {
      title: title.trim(),
      excerpt,
      date,
      tags,
      content,
      collection,
      project: project || null,
    };
  }

  function handleSaveDraft() {
    const input = buildInput(false);
    if (!input) return;

    startTransition(async () => {
      try {
        const result = await saveDraftAction(
          input,
          isEditingDraft ? entry!.slug : undefined
        );
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("A network or server error occurred while saving your draft. Your text is preserved.");
      }
    });
  }

  function handlePrimaryAction() {
    const input = buildInput(true);
    if (!input) return;

    startTransition(async () => {
      try {
        const result =
          isEditingPublished && entry
            ? await updatePublishedAction(input, entry.slug)
            : await publishAction(input, entry?.slug, entry?.location);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("A network or server error occurred while publishing. Your text is preserved.");
      }
    });
  }

  function handleDelete() {
    if (!entry) return;
    startTransition(async () => {
      try {
        const result = await deleteEntryAction(entry.slug, entry.location);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("Failed to delete entry due to a network or server error.");
      }
    });
  }

  function handleUnpublish() {
    if (!entry) return;
    startTransition(async () => {
      try {
        const result = await unpublishAction(entry.slug);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("Failed to unpublish entry due to a network or server error.");
      }
    });
  }

  const publishDisabled = isPending || !collection;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 lg:flex-row lg:items-start lg:gap-8">
      <div className="flex w-full max-w-3xl flex-col gap-10">
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title"
            className="w-full border-none bg-transparent font-serif text-4xl text-foreground placeholder:text-muted-foreground/50 focus:outline-none sm:text-5xl"
          />
          <p className="font-mono text-xs text-muted-foreground">
            /journal/{slugPreview}{" "}
            <span className="font-sans text-muted-foreground/75">
              {entry
                ? "(fixed URL slug — does not change on title edit)"
                : "(will be generated from title on first save)"}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="date">
              Date
            </label>
            <input
              id="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="tags">
              Tags
            </label>
            <TagInput id="tags" tags={tags} onChange={setTags} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="excerpt">
            Excerpt <span className="text-muted-foreground/60">(optional)</span>
          </label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            placeholder="A short summary shown on the journal grid..."
            className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <EditorTabs value={tab} onChange={setTab} />
            {tab === "write" ? (
              <label
                htmlFor="content"
                className="text-sm font-medium text-muted-foreground"
              >
                Content
              </label>
            ) : (
              <span className="text-sm font-medium text-muted-foreground">
                Content
              </span>
            )}
          </div>

          {tab === "write" ? (
            <div className="flex flex-col gap-2">
              <MarkdownToolbar
                textareaRef={textareaRef}
                value={content}
                onChange={setContent}
              />
              <textarea
                id="content"
                ref={textareaRef}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing in Markdown..."
                className="min-h-[480px] w-full resize-none rounded-2xl border border-border bg-surface px-6 py-6 font-mono text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ) : (
            <div className="min-h-[480px] rounded-2xl border border-border bg-surface px-6 py-6 sm:px-10">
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
            {isEditingPublished ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeleteOpen(true)}
                disabled={isPending}
                className="text-muted-foreground hover:text-foreground"
              >
                Delete Entry
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                disabled={isPending}
              >
                Save Draft
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isEditingPublished && (
              <Button
                type="button"
                variant="outline"
                onClick={handleUnpublish}
                disabled={isPending}
              >
                Unpublish
              </Button>
            )}
            {isEditingDraft && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeleteOpen(true)}
                disabled={isPending}
                className="text-muted-foreground hover:text-foreground"
              >
                Delete Draft
              </Button>
            )}
            <Button
              type="button"
              onClick={handlePrimaryAction}
              disabled={publishDisabled}
              title={!collection ? "Please select a Collection." : undefined}
            >
              {isEditingPublished ? "Save Changes" : "Publish"}
            </Button>
          </div>
        </div>

        {!collection && (
          <p className="-mt-6 text-xs text-muted-foreground">
            Please select a Collection.
          </p>
        )}
      </div>

      <div className="w-full lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
        <PublishingSidebar
          collection={collection}
          onCollectionChange={setCollection}
          project={project}
          onProjectChange={setProject}
          collections={collections}
          projects={projects}
          isPublished={isEditingPublished}
        />
      </div>

      {entry && (
        <DeleteEntryDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          onConfirm={handleDelete}
          title={entry.title}
        />
      )}
    </div>
  );
}