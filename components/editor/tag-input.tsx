"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Tag } from "@/components/journal/tag";
import { TAG_SUGGESTIONS } from "@/types/editor";
import { cn } from "@/lib/utils";

export function TagInput({
  id,
  tags,
  onChange,
}: {
  id?: string;
  tags: string[];
  onChange: (tags: string[]) => void;
}) {
  const [inputValue, setInputValue] = React.useState("");

  function addTag(rawTag: string) {
    const trimmed = rawTag.trim();
    if (!trimmed) return;
    if (tags.some((tag) => tag.toLowerCase() === trimmed.toLowerCase())) {
      setInputValue("");
      return;
    }
    onChange([...tags, trimmed]);
    setInputValue("");
  }

  function removeTag(tagToRemove: string) {
    onChange(tags.filter((tag) => tag !== tagToRemove));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(inputValue);
    } else if (
      event.key === "Backspace" &&
      inputValue === "" &&
      tags.length > 0
    ) {
      removeTag(tags[tags.length - 1]!);
    }
  }

  const availableSuggestions = TAG_SUGGESTIONS.filter(
    (suggestion) =>
      !tags.some((tag) => tag.toLowerCase() === suggestion.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 focus-within:ring-2 focus-within:ring-ring"
        )}
      >
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5">
            <Tag label={tag} />
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-3 w-3" strokeWidth={2} />
            </button>
          </span>
        ))}
        <input
          id={id}
          aria-label={id ? undefined : "Tags"}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            tags.length === 0 ? "Add a tag and press Enter..." : "Add another..."
          }
          className="min-w-[140px] flex-1 border-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
        />
      </div>

      {availableSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {availableSuggestions.slice(0, 6).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors duration-300 hover:border-foreground/20 hover:text-foreground"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}