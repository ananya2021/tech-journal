import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ResearchEditorShell } from "@/components/research/research-editor-shell";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireOwner } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Research Note",
  robots: { index: false, follow: false },
};

export default async function NewResearchPage() {
  await requireOwner("/research/new");

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto mb-6 flex max-w-6xl justify-end">
            <LogoutButton />
          </div>
          <ResearchEditorShell />
        </Container>
      </Section>
    </PageWrapper>
  );
}
