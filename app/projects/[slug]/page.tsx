import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ProjectHeader } from "@/components/projects/project-header";
import { RelatedContentSection } from "@/components/projects/related-content-section";
import { mdxComponents } from "@/components/mdx/mdx-components";
import { compileMdx } from "@/lib/mdx";
import { getAllProjectMetas, getProjectBySlug } from "@/lib/projects";
import { getAllPostMetas } from "@/lib/posts";
import { getRelatedByTags, readMdxTagIndex, RESEARCH_DIRECTORY } from "@/lib/content";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllProjectMetas().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const MDXContent = await compileMdx(project.content);

  const relatedJournalEntries = getRelatedByTags(
    getAllPostMetas(),
    project.tags
  );
  const relatedResearchNotes = getRelatedByTags(
    readMdxTagIndex(RESEARCH_DIRECTORY),
    project.tags
  );

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-2xl">
            <Link
              href="/projects"
              className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Projects
            </Link>

            <ProjectHeader project={project} />

            <article>
              <MDXContent components={mdxComponents} />
            </article>

            <div className="mt-20 flex flex-col gap-14 border-t border-border pt-14">
              <RelatedContentSection
                title="Related Journal Entries"
                items={relatedJournalEntries}
                hrefPrefix="/journal"
                emptyTitle="No related entries yet"
                emptyDescription="No journal entries share tags with this project yet."
              />
              <RelatedContentSection
                title="Related Research Notes"
                items={relatedResearchNotes}
                hrefPrefix="/research"
                emptyTitle="No related research yet"
                emptyDescription="The Research section hasn't been written yet — related notes will appear here once it exists."
              />
            </div>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}