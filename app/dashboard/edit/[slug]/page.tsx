import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EditorShell } from "@/components/editor/editor-shell";
import { LogoutButton } from "@/components/auth/logout-button";
import { getOwnerSession, requireOwner } from "@/lib/auth/session";
import { getEntryBySlug } from "@/lib/posts";
import { getAllCollectionDefinitions } from "@/lib/collections";
import { getAllProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

interface EditEntryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditEntryPageProps): Promise<Metadata> {
  const session = await getOwnerSession();
  if (!session) {
    return {
      title: "Edit Entry",
      robots: { index: false, follow: false },
    };
  }

  const { slug } = await params;
  const entry = await getEntryBySlug(slug, { includeDrafts: true });

  return {
    title: entry ? `Edit — ${entry.title}` : "Edit Entry",
    robots: { index: false, follow: false },
  };
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
  const { slug } = await params;
  await requireOwner(`/dashboard/edit/${slug}`);
  const entry = await getEntryBySlug(slug, { includeDrafts: true });

  if (!entry) {
    notFound();
  }

  const [collections, projects] = await Promise.all([
    getAllCollectionDefinitions(),
    getAllProjects(),
  ]);

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto mb-6 flex max-w-6xl justify-end">
            <LogoutButton />
          </div>
          <EditorShell entry={entry} collections={collections} projects={projects} />
        </Container>
      </Section>
    </PageWrapper>
  );
}
