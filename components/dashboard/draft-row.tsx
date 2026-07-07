import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Tag } from "@/components/journal/tag";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/types/post";

export function DraftRow({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/dashboard/edit/${post.slug}`}
      className="flex flex-col gap-3 rounded-2xl border border-border p-5 transition-all duration-300 hover:border-foreground/20 hover:bg-muted sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-2">
        <span className="font-serif text-lg text-foreground">
          {post.title}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {post.tags.map((tag) => (
            <Tag key={tag} label={tag} />
          ))}
          <span className="text-xs text-muted-foreground">
            Last updated {formatDate(post.updatedAt)}
          </span>
        </div>
      </div>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-muted-foreground"
        strokeWidth={1.75}
      />
    </Link>
  );
}