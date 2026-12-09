"use client";

import * as React from "react";
import { Archive } from "lucide-react";

import { unpublishAction } from "@/lib/actions/post-actions";

export function UnpublishButton({ slug }: { slug: string }) {
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function handleUnpublish() {
    setError(null);
    startTransition(async () => {
      const result = await unpublishAction(slug);
      if (result && !result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleUnpublish}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground disabled:opacity-50"
      >
        <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
        {isPending ? "Unpublishing..." : "Unpublish"}
      </button>
      {error && <span className="text-xs text-foreground">{error}</span>}
    </div>
  );
}
