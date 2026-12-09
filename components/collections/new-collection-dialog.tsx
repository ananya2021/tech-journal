"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createCollectionAction } from "@/lib/actions/taxonomy-actions";

export function NewCollectionDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [icon, setIcon] = React.useState("");
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function resetForm() {
    setName("");
    setDescription("");
    setIcon("");
    setError(null);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Collection name is required.");
      return;
    }
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        const result = await createCollectionAction({
          name: name.trim(),
          description: description.trim(),
          icon: icon.trim() || undefined,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        resetForm();
        setOpen(false);
        router.refresh();
      } catch {
        setError("Failed to create collection. Please try again.");
      }
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button size="lg">
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          New Collection
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-foreground/20 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-lifted">
          <div className="mb-5 flex items-center justify-between">
            <Dialog.Title className="font-serif text-2xl text-foreground">
              New Collection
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
              <label className="text-sm font-medium text-muted-foreground" htmlFor="collection-name">
                Collection Name
              </label>
              <input
                id="collection-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Transformer Architecture"
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="collection-description">
                Description
              </label>
              <textarea
                id="collection-description"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What this collection is about..."
                className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="collection-icon">
                Icon / Emoji <span className="text-muted-foreground/60">(optional)</span>
              </label>
              <input
                id="collection-icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="🧠"
                maxLength={4}
                className="w-24 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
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
                Create Collection
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}