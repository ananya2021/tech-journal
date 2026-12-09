import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ResearchEditorShell } from "@/components/research/research-editor-shell";
import { LogoutButton } from "@/components/auth/logout-button";
import { getOwnerSession, requireOwner } from "@/lib/auth/session";
import { getResearchNoteBySlug } from "@/lib/research";

export const dynamic = "force-dynamic";

interface EditResearchPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditResearchPageProps): Promise<Metadata> {
  const session = await getOwnerSession();
  if (!session) {
    return {
      title: "Edit Research Note",
      robots: { index: false, follow: false },
    };
  }

  const { slug } = await params;
  const note = await getResearchNoteBySlug(slug, { includeDrafts: true });

  return {
    title: note ? `Edit — ${note.title}` : "Edit Research Note",
    robots: { index: false, follow: false },
  };
}

export default async function EditResearchPage({ params }: EditResearchPageProps) {
  const { slug } = await params;
  await requireOwner(`/research/${slug}/edit`);
  const note = await getResearchNoteBySlug(slug, { includeDrafts: true });

  if (!note) {
    notFound();
  }

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto mb-6 flex max-w-6xl justify-end">
            <LogoutButton />
          </div>
          <ResearchEditorShell note={note} />
        </Container>
      </Section>
    </PageWrapper>
  );
}
