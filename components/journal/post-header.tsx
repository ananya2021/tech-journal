import { CalendarDays } from "lucide-react";

import { Tag } from "@/components/journal/tag";
import { ReadingTime } from "@/components/journal/reading-time";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/types/post";

export function PostHeader({ post }: { post: PostMeta }) {
  return (
    <header className="mb-12 flex flex-col items-center text-center">
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        {post.tags.map((tag) => (
          <Tag key={tag} label={tag} />
        ))}
      </div>

      <h1 className="text-balance font-serif text-4xl leading-tight text-foreground sm:text-5xl md:text-6xl">
        {post.title}
      </h1>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
          {formatDate(post.date)}
        </span>
        <span className="text-border">•</span>
        <ReadingTime minutes={post.readingTime} />
      </div>
    </header>
  );
}