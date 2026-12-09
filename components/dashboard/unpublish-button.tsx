"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive } from "lucide-react";

import { unpublishAction } from "@/lib/actions/post-actions";

export function UnpublishButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function handleUnpublish() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await unpublishAction(slug);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.refresh();
      } catch {
        setError("Failed to unpublish.");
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
      {error && (
        <span role="alert" className="text-xs text-foreground">
          {error}
        </span>
      )}
    </div>
  );
}
