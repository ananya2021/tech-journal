import { BookOpen, Clock, Layers, History } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { CollectionMeta } from "@/types/collection";

export function CollectionHeader({ collection }: { collection: CollectionMeta }) {
  return (
    <header className="mb-14 flex flex-col items-center text-center">
      <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-accent-dusty-blue/35">
        <BookOpen className="h-5 w-5 text-foreground" strokeWidth={1.75} />
      </span>

      <h1 className="text-balance font-serif text-4xl leading-tight text-foreground sm:text-5xl">
        {collection.name}
      </h1>

      <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
        {collection.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
          {collection.journalCount}{" "}
          {collection.journalCount === 1 ? "journal" : "journals"}
        </span>
        <span className="text-border">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
          {collection.estimatedReadingTime} min read
        </span>
        <span className="text-border">•</span>
        <span className="inline-flex items-center gap-1.5">
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          Updated {formatDate(collection.lastUpdated)}
        </span>
      </div>

      <div className="mt-6 flex w-full max-w-xs items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent-sage"
            style={{ width: `${collection.progress}%` }}
          />
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {collection.progress}%
        </span>
      </div>
    </header>
  );
}