import { DraftRow } from "@/components/dashboard/draft-row";
import { EmptyState } from "@/components/journal/empty-state";
import type { PostMeta } from "@/types/post";

export function DraftsSection({ drafts }: { drafts: PostMeta[] }) {
  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="font-serif text-2xl text-foreground">Drafts</h2>
        <span className="text-sm text-muted-foreground">
          {drafts.length} {drafts.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {drafts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-4">
          {drafts.map((post) => (
            <DraftRow key={post.slug} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}