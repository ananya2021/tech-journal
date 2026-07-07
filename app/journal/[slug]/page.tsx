import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { PostHeader } from "@/components/journal/post-header";
import { mdxComponents } from "@/components/mdx/mdx-components";
import { compileMdx } from "@/lib/mdx";
import {
  getAllPostMetas,
  getPostBySlug,
  getAdjacentPosts,
} from "@/lib/posts";

interface JournalPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPostMetas().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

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
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const { previous, next } = getAdjacentPosts(slug);
  const MDXContent = await compileMdx(post.content);

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-2xl">
            <Link
              href="/dashboard"
              className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Journal
            </Link>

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
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}