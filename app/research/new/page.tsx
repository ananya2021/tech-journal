import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ResearchEditorShell } from "@/components/research/research-editor-shell";

export const metadata: Metadata = {
  title: "New Research Note",
};

export default function NewResearchPage() {
  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <ResearchEditorShell />
        </Container>
      </Section>
    </PageWrapper>
  );
}