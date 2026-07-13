import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EditorShell } from "@/components/editor/editor-shell";
import { getEntryBySlug } from "@/lib/posts";
import { getAllCollectionDefinitions } from "@/lib/collections";
import { getAllProjects } from "@/lib/projects";

interface EditEntryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditEntryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);

  return {
    title: entry ? `Edit — ${entry.title}` : "Edit Entry",
  };
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  const collections = getAllCollectionDefinitions();
  const projects = getAllProjects();

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <EditorShell entry={entry} collections={collections} projects={projects} />
        </Container>
      </Section>
    </PageWrapper>
  );
}