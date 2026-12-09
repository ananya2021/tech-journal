import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { ResearchGrid } from "@/components/research/research-grid";
import { getOwnerSession } from "@/lib/auth/session";
import { getAllResearchNoteMetas } from "@/lib/research";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Research",
  description:
    "A place to collect unfinished ideas, interesting observations and future experiments.",
};

export default async function ResearchPage() {
  const isOwner = Boolean(await getOwnerSession());
  const notes = await getAllResearchNoteMetas({ includeDrafts: isOwner });

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container>
          <div className="mb-14 flex flex-col items-center gap-6 text-center">
            <div className="max-w-xl">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Research
              </p>
              <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
                Research
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                A place to collect unfinished ideas, interesting observations
                and future experiments.
              </p>
            </div>
            {isOwner && (
              <Button size="lg" asChild>
                <Link href="/research/new">
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  New Research Note
                </Link>
              </Button>
            )}
          </div>

          <ResearchGrid notes={notes} isOwner={isOwner} />
        </Container>
      </Section>
    </PageWrapper>
  );
}
