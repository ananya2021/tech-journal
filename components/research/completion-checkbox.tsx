"use client";

import * as React from "react";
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
  const [isPending, startTransition] = React.useTransition();
  const [optimisticCompleted, setOptimisticCompleted] = React.useState(completed);

  function handleToggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const prev = optimisticCompleted;
    const next = !prev;
    setOptimisticCompleted(next);
    startTransition(async () => {
      const result = await toggleResearchCompletionAction(slug, next);
      if (result && !result.ok) {
        setOptimisticCompleted(prev);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={optimisticCompleted ? "Mark as not started" : "Mark as completed"}
      aria-pressed={optimisticCompleted}
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-300",
        optimisticCompleted
          ? "border-accent-sage bg-accent-sage/60 text-foreground"
          : "border-border bg-surface text-transparent hover:border-foreground/30"
      )}
    >
      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
    </button>
  );
}