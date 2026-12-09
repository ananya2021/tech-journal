import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "katex/dist/katex.min.css";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { PostHeader } from "@/components/journal/post-header";
import { Breadcrumbs } from "@/components/journal/breadcrumbs";
import { RelatedJournals } from "@/components/journal/related-journals";
import { mdxComponents } from "@/components/mdx/mdx-components";
import { compileMdx } from "@/lib/mdx";
import {
  getPostBySlug,
  getAdjacentPosts,
} from "@/lib/posts";
import {
  getCollectionDefinition,
  getCollectionAdjacency,
} from "@/lib/collections";

export const dynamic = "force-dynamic";

interface JournalPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: "Entry Not Found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function JournalPostPage({
  params,
}: JournalPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [{ previous, next }, MDXContent, collectionDef, adjacency] =
    await Promise.all([
      getAdjacentPosts(slug),
      compileMdx(post.content),
      getCollectionDefinition(post.collection ?? ""),
      getCollectionAdjacency(post.collection, slug),
    ]);

  const { previousInCollection, nextInCollection, moreFromCollection } =
    adjacency;

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-2xl">
            {collectionDef ? (
              <Breadcrumbs
                items={[
                  { label: "Collections", href: "/collections" },
                  {
                    label: collectionDef.name,
                    href: `/collections/${collectionDef.slug}`,
                  },
                  { label: post.title },
                ]}
              />
            ) : (
              <Link
                href="/dashboard"
                className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                Back to Journal
              </Link>
            )}

            <PostHeader post={post} />

            <article>
              <MDXContent components={mdxComponents} />
            </article>

            {(previous || next) && (
              <nav className="mt-20 grid grid-cols-1 gap-4 border-t border-border pt-10 sm:grid-cols-2">
                {previous ? (
                  <Link
                    href={`/journal/${previous.slug}`}
                    className="flex flex-col gap-1.5 rounded-2xl border border-border p-5 transition-all duration-300 hover:border-foreground/20 hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Previous
                    </span>
                    <span className="font-serif text-lg text-foreground">
                      {previous.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {next ? (
                  <Link
                    href={`/journal/${next.slug}`}
                    className="flex flex-col items-end gap-1.5 rounded-2xl border border-border p-5 text-right transition-all duration-300 hover:border-foreground/20 hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      Next
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                    <span className="font-serif text-lg text-foreground">
                      {next.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
              </nav>
            )}

            {collectionDef && (previousInCollection || nextInCollection) && (
              <nav className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {previousInCollection ? (
                  <Link
                    href={`/journal/${previousInCollection.slug}`}
                    className="flex flex-col gap-1.5 rounded-2xl border border-border p-5 transition-all duration-300 hover:border-foreground/20 hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Previous in {collectionDef.name}
                    </span>
                    <span className="font-serif text-lg text-foreground">
                      {previousInCollection.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextInCollection ? (
                  <Link
                    href={`/journal/${nextInCollection.slug}`}
                    className="flex flex-col items-end gap-1.5 rounded-2xl border border-border p-5 text-right transition-all duration-300 hover:border-foreground/20 hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      Next in {collectionDef.name}
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                    <span className="font-serif text-lg text-foreground">
                      {nextInCollection.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
              </nav>
            )}

            {collectionDef && (
              <RelatedJournals
                title={`More from ${collectionDef.name}`}
                posts={moreFromCollection}
              />
            )}
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}