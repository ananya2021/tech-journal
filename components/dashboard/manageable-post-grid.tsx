import { ManageablePostCard } from "@/components/dashboard/manageable-post-card";
import { EmptyState } from "@/components/journal/empty-state";
import type { PostMeta } from "@/types/post";

export function ManageablePostGrid({
  posts,
  isOwner = false,
}: {
  posts: PostMeta[];
  isOwner?: boolean;
}) {
  if (posts.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <ManageablePostCard key={post.slug} post={post} isOwner={isOwner} />
      ))}
    </div>
  );
}
