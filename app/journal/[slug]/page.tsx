import type { Metadata } from "next";
import type { ComponentProps } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { PostHeader } from "@/components/journal/post-header";
import { Breadcrumbs } from "@/components/journal/breadcrumbs";
import { RelatedJournals } from "@/components/journal/related-journals";
import { isExternalHref, safeHref } from "@/lib/safe-href";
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

const mdxComponents = {
  h1: (props: ComponentProps<"h1">) => (
    <h1 className="mb-5 mt-0 font-serif text-4xl text-foreground" {...props} />
  ),
  h2: (props: ComponentProps<"h2">) => (
    <h2 className="mb-4 mt-12 font-serif text-3xl text-foreground" {...props} />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3 className="mb-3 mt-10 font-serif text-2xl text-foreground" {...props} />
  ),
  h4: (props: ComponentProps<"h4">) => (
    <h4 className="mb-3 mt-8 font-serif text-xl text-foreground" {...props} />
  ),
  p: (props: ComponentProps<"p">) => (
    <p className="mb-6 text-lg leading-relaxed text-foreground/90" {...props} />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul
      className="mb-6 ml-6 list-disc space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol
      className="mb-6 ml-6 list-decimal space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  li: (props: ComponentProps<"li">) => <li className="pl-1" {...props} />,
  strong: (props: ComponentProps<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  em: (props: ComponentProps<"em">) => (
    <em className="italic text-foreground/90" {...props} />
  ),
  del: (props: ComponentProps<"del">) => (
    <del className="text-muted-foreground line-through" {...props} />
  ),
  a: ({ href, children, ...props }: ComponentProps<"a">) => {
    const cleanHref = safeHref(href);
    if (!cleanHref) {
      return <span className="text-foreground/80">{children}</span>;
    }
    const external = isExternalHref(cleanHref);
    return (
      <a
        {...props}
        href={cleanHref}
        className="font-medium text-foreground underline decoration-accent-lavender decoration-2 underline-offset-4 transition-colors duration-300 hover:text-accent-lavender"
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  },
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="my-8 border-l-2 border-accent-lavender/60 pl-6 font-serif text-xl italic text-foreground/80"
      {...props}
    />
  ),
  code: (props: ComponentProps<"code">) => (
    <code
      className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
      {...props}
    />
  ),
  pre: (props: ComponentProps<"pre">) => (
    <pre
      className="mb-6 overflow-x-auto rounded-xl border border-border bg-[#1E1E1E] p-5 font-mono text-sm leading-relaxed text-[#F5F0EB]"
      {...props}
    />
  ),
  img: (props: ComponentProps<"img">) => (
    <span className="my-8 block overflow-hidden rounded-2xl border border-border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="w-full" alt={props.alt ?? ""} {...props} />
    </span>
  ),
  hr: () => <hr className="my-12 border-border" />,
  table: (props: ComponentProps<"table">) => (
    <div className="my-8 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: ComponentProps<"thead">) => (
    <thead className="bg-muted" {...props} />
  ),
  th: (props: ComponentProps<"th">) => (
    <th
      className="border-b border-border px-4 py-3 font-medium text-foreground"
      {...props}
    />
  ),
  td: (props: ComponentProps<"td">) => (
    <td className="border-b border-border px-4 py-3 text-foreground/90" {...props} />
  ),
  input: (props: ComponentProps<"input">) => (
    <input className="mr-2 h-3.5 w-3.5 accent-foreground" disabled {...props} />
  ),
};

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