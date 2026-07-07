import { NotebookPen } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-lavender/30">
        <NotebookPen className="h-5 w-5 text-foreground" strokeWidth={1.75} />
      </span>
      <h3 className="font-serif text-2xl text-foreground">No entries yet</h3>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        This notebook is empty. New journal entries will appear here as they
        are written.
      </p>
    </div>
  );
}