"use client";

import * as React from "react";
import {
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Code,
  Link2,
} from "lucide-react";

interface ToolbarAction {
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  wrap?: [string, string];
  linePrefix?: string;
}

const ACTIONS: ToolbarAction[] = [
  { label: "Bold", icon: Bold, wrap: ["**", "**"] },
  { label: "Italic", icon: Italic, wrap: ["_", "_"] },
  { label: "Heading", icon: Heading2, linePrefix: "## " },
  { label: "Bulleted list", icon: List, linePrefix: "- " },
  { label: "Numbered list", icon: ListOrdered, linePrefix: "1. " },
  { label: "Task list", icon: ListChecks, linePrefix: "- [ ] " },
  { label: "Quote", icon: Quote, linePrefix: "> " },
  { label: "Inline code", icon: Code, wrap: ["`", "`"] },
  { label: "Link", icon: Link2, wrap: ["[", "](https://)"] },
];

export function MarkdownToolbar({
  textareaRef,
  value,
  onChange,
}: {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  value: string;
  onChange: (value: string) => void;
}) {
  function applyAction(action: ToolbarAction) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end);

    let nextValue: string;
    let nextCursor: number;

    if (action.wrap) {
      const [before, after] = action.wrap;
      nextValue = value.slice(0, start) + before + selected + after + value.slice(end);
      nextCursor = start + before.length + selected.length + after.length;
    } else if (action.linePrefix) {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      nextValue =
        value.slice(0, lineStart) + action.linePrefix + value.slice(lineStart);
      nextCursor = end + action.linePrefix.length;
    } else {
      return;
    }

    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(nextCursor, nextCursor);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface p-1.5">
      {ACTIONS.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => applyAction(action)}
          aria-label={action.label}
          title={action.label}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground"
        >
          <action.icon className="h-4 w-4" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}