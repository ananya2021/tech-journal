import { PostGrid } from "@/components/journal/post-grid";
import type { PostMeta } from "@/types/post";

export function RelatedJournals({
  title,
  posts,
}: {
  title: string;
  posts: PostMeta[];
}) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-20 border-t border-border pt-14">
      <h2 className="mb-6 font-serif text-2xl text-foreground">{title}</h2>
      <PostGrid posts={posts} />
    </section>
  );
}