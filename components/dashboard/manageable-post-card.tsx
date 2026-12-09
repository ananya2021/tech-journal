import Link from "next/link";
import { CalendarDays, History, Pencil } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tag } from "@/components/journal/tag";
import { UnpublishButton } from "@/components/dashboard/unpublish-button";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/types/post";

export function ManageablePostCard({
  post,
  isOwner = false,
}: {
  post: PostMeta;
  isOwner?: boolean;
}) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <Link href={`/journal/${post.slug}`} className="block">
        <CardHeader>
          <div className="mb-3 flex flex-wrap gap-2">
            {post.tags.slice(0, 3).map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </div>
          <CardTitle className="leading-snug">{post.title}</CardTitle>
          <CardDescription className="leading-relaxed">
            {post.excerpt}
          </CardDescription>
        </CardHeader>
      </Link>

      <CardContent className="flex flex-wrap items-center gap-4 pt-0">
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
          {formatDate(post.date)}
        </span>
        <span className="text-border">•</span>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          Edited {formatDate(post.updatedAt)}
        </span>
      </CardContent>

      {isOwner && (
        <CardFooter className="flex items-center justify-between pt-0">
          <Link
            href={`/dashboard/edit/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors duration-300 hover:text-accent-lavender"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            Edit
          </Link>
          <UnpublishButton slug={post.slug} />
        </CardFooter>
      )}
    </Card>
  );
}
