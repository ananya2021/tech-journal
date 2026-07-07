"use client";

import { cn } from "@/lib/utils";

export function EditorTabs({
  value,
  onChange,
}: {
  value: "write" | "preview";
  onChange: (value: "write" | "preview") => void;
}) {
  return (
    <div className="inline-flex w-fit items-center gap-1 rounded-full border border-border bg-surface p-1">
      {(["write", "preview"] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors duration-300",
            value === tab
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}