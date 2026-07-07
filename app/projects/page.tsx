import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ProjectGrid } from "@/components/projects/project-grid";
import { getProjectsGroupedByStatus } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "A collection of things I've built, broken, explored and learned from.",
};

export default function ProjectsPage() {
  const grouped = getProjectsGroupedByStatus();

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container className="flex flex-col gap-16">
          <div>
            <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Documentation
            </p>
            <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
              Projects
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-muted-foreground">
              A collection of things I&apos;ve built, broken, explored and
              learned from.
            </p>
          </div>

          <ProjectGrid grouped={grouped} />
        </Container>
      </Section>
    </PageWrapper>
  );
}