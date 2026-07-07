import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EditorShell } from "@/components/editor/editor-shell";

export const metadata: Metadata = {
  title: "New Entry",
};

export default function NewEntryPage() {
  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <EditorShell />
        </Container>
      </Section>
    </PageWrapper>
  );
}