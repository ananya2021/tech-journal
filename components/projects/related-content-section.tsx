import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Tag } from "@/components/journal/tag";
import { EmptyState } from "@/components/journal/empty-state";
import type { RelatedContentMeta } from "@/lib/content";

export function RelatedContentSection({
  title,
  items,
  hrefPrefix,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  items: RelatedContentMeta[];
  hrefPrefix: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <h3 className="font-serif text-2xl text-foreground">{title}</h3>

      {items.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          className="py-14"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`${hrefPrefix}/${item.slug}`}
              className="block"
            >
              <Card className="flex h-full flex-col gap-2 p-5">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 2).map((tag) => (
                    <Tag key={tag} label={tag} />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 font-serif text-lg text-foreground">
                  {item.title}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}