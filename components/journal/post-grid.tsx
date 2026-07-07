import { PostCard } from "@/components/journal/post-card";
import { EmptyState } from "@/components/journal/empty-state";
import type { PostMeta } from "@/types/post";

export function PostGrid({ posts }: { posts: PostMeta[] }) {
  if (posts.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, index) => (
        <PostCard key={post.slug} post={post} index={index} />
      ))}
    </div>
  );
}