import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import "katex/dist/katex.min.css";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ResearchStatusBadge } from "@/components/research/research-status-badge";
import { Tag } from "@/components/journal/tag";
import { mdxComponents } from "@/components/mdx/mdx-components";
import { getOwnerSession } from "@/lib/auth/session";
import { compileMdx } from "@/lib/mdx";
import { getResearchNoteBySlug } from "@/lib/research";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

interface ResearchNotePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ResearchNotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const isOwner = Boolean(await getOwnerSession());
  const note = await getResearchNoteBySlug(slug, { includeDrafts: isOwner });

  if (!note) {
    return { title: "Research Note Not Found" };
  }

  return {
    title: note.title,
    description: note.description,
  };
}

export default async function ResearchNotePage({ params }: ResearchNotePageProps) {
  const { slug } = await params;
  const isOwner = Boolean(await getOwnerSession());
  const note = await getResearchNoteBySlug(slug, { includeDrafts: isOwner });

  if (!note) {
    notFound();
  }

  const MDXContent = note.content.trim() ? await compileMdx(note.content) : null;

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-2xl">
            <div className="mb-10 flex items-center justify-between">
              <Link
                href="/research"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                Back to Research
              </Link>
              {isOwner && (
                <Link
                  href={`/research/${slug}/edit`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors duration-300 hover:text-accent-lavender"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Edit
                </Link>
              )}
            </div>

            <header className="mb-12 flex flex-col items-center text-center">
              <div className="mb-5 flex flex-wrap justify-center gap-2">
                <ResearchStatusBadge status={note.status} />
                {note.draft && (
                  <span className="inline-flex items-center rounded-full bg-accent-peach/45 px-3 py-1 text-xs font-medium text-foreground/80">
                    Draft
                  </span>
                )}
                {note.tags.map((tag) => (
                  <Tag key={tag} label={tag} />
                ))}
              </div>

              <h1 className="text-balance font-serif text-4xl leading-tight text-foreground sm:text-5xl">
                {note.title}
              </h1>

              {note.description && (
                <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
                  {note.description}
                </p>
              )}

              <p className="mt-6 text-sm text-muted-foreground">
                Updated {formatDate(note.updatedAt)}
              </p>
            </header>

            <article>
              {MDXContent ? (
                <MDXContent components={mdxComponents} />
              ) : (
                <p className="text-center text-sm italic text-muted-foreground">
                  No notes written yet.
                </p>
              )}
            </article>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
