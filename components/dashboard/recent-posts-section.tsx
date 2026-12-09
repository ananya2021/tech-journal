import { ManageablePostGrid } from "@/components/dashboard/manageable-post-grid";
import type { PostMeta } from "@/types/post";

export function RecentPostsSection({
  posts,
  isOwner = false,
}: {
  posts: PostMeta[];
  isOwner?: boolean;
}) {
  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="font-serif text-2xl text-foreground">All Entries</h2>
        <span className="text-sm text-muted-foreground">
          {posts.length} {posts.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      <ManageablePostGrid posts={posts} isOwner={isOwner} />
    </section>
  );
}
