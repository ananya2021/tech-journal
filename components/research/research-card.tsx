"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, History, FolderPlus, NotebookPen } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tag } from "@/components/journal/tag";
import { ResearchStatusBadge } from "@/components/research/research-status-badge";
import { CompletionCheckbox } from "@/components/research/completion-checkbox";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ResearchNoteMeta } from "@/types/research";

export function ResearchCard({
  note,
  index = 0,
  isOwner = false,
}: {
  note: ResearchNoteMeta;
  index?: number;
  isOwner?: boolean;
}) {
  const convertParams = new URLSearchParams({
    prefillTitle: note.title,
    prefillDescription: note.description,
    prefillTags: note.tags.join(","),
  }).toString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: Math.min(index * 0.08, 0.4),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card
        className={cn(
          "flex h-full flex-col justify-between",
          note.completed && "opacity-60"
        )}
      >
        <CardHeader>
          <div className="mb-3 flex items-start justify-between gap-3">
            <Link
              href={`/research/${note.slug}`}
              className="flex flex-wrap gap-2"
            >
              <ResearchStatusBadge status={note.status} />
              {note.draft && (
                <span className="inline-flex items-center rounded-full bg-accent-peach/45 px-3 py-1 text-xs font-medium text-foreground/80">
                  Draft
                </span>
              )}
              {note.tags.slice(0, 2).map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
            </Link>
            {isOwner ? (
              <CompletionCheckbox slug={note.slug} completed={note.completed} />
            ) : (
              note.completed && (
                <span
                  aria-label="Completed"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent-sage bg-accent-sage/60 text-foreground"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
              )
            )}
          </div>
          <Link href={`/research/${note.slug}`} className="block space-y-1.5">
            <CardTitle
              className={cn(
                "leading-snug",
                note.completed && "text-muted-foreground line-through"
              )}
            >
              {note.title}
            </CardTitle>
            <CardDescription className="leading-relaxed">
              {note.description}
            </CardDescription>
          </Link>
        </CardHeader>

        <CardContent className="pt-0">
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <History className="h-3.5 w-3.5" strokeWidth={1.75} />
            Updated {formatDate(note.updatedAt)}
          </span>
        </CardContent>

        {isOwner && (
          <CardFooter className="flex flex-wrap gap-4 pt-0">
            <Link
              href={`/dashboard/new?${convertParams}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
            >
              <NotebookPen className="h-3.5 w-3.5" strokeWidth={1.75} />
              Convert to Journal
            </Link>
            <Link
              href={`/projects?${convertParams}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
            >
              <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Convert to Project
            </Link>
          </CardFooter>
        )}
      </Card>
    </motion.div>
  );
}
