"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

import { toggleResearchCompletionAction } from "@/lib/actions/research-actions";
import { cn } from "@/lib/utils";

export function CompletionCheckbox({
  slug,
  completed,
}: {
  slug: string;
  completed: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [pendingValue, setPendingValue] = React.useState<boolean | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const displayedCompleted =
    isPending && pendingValue !== null ? pendingValue : completed;

  function handleToggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const next = !displayedCompleted;
    setError(null);
    setPendingValue(next);
    startTransition(async () => {
      try {
        const result = await toggleResearchCompletionAction(slug, next);
        if (!result.ok) {
          setPendingValue(null);
          setError(result.error);
          return;
        }
        router.refresh();
      } catch {
        setPendingValue(null);
        setError("Failed to update status.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        title={error ?? undefined}
        aria-label={displayedCompleted ? "Mark as not started" : "Mark as completed"}
        aria-pressed={displayedCompleted}
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-300",
          displayedCompleted
            ? "border-accent-sage bg-accent-sage/60 text-foreground"
            : "border-border bg-surface text-transparent hover:border-foreground/30"
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-foreground">
          {error}
        </span>
      )}
    </div>
  );
}
