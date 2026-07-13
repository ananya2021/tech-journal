import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ResearchEditorShell } from "@/components/research/research-editor-shell";
import { getResearchNoteBySlug } from "@/lib/research";

interface EditResearchPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditResearchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getResearchNoteBySlug(slug);

  return {
    title: note ? `Edit — ${note.title}` : "Edit Research Note",
  };
}

export default async function EditResearchPage({ params }: EditResearchPageProps) {
  const { slug } = await params;
  const note = getResearchNoteBySlug(slug);

  if (!note) {
    notFound();
  }

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <ResearchEditorShell note={note} />
        </Container>
      </Section>
    </PageWrapper>
  );
}