import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EditorShell } from "@/components/editor/editor-shell";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireOwner } from "@/lib/auth/session";
import { getAllCollectionDefinitions } from "@/lib/collections";
import { getAllProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Entry",
  robots: { index: false, follow: false },
};

export default async function NewEntryPage() {
  await requireOwner("/dashboard/new");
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
          <EditorShell collections={collections} projects={projects} />
        </Container>
      </Section>
    </PageWrapper>
  );
}
