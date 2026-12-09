import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EditorShell, type JournalPrefill } from "@/components/editor/editor-shell";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireOwner } from "@/lib/auth/session";
import { getAllCollectionDefinitions } from "@/lib/collections";
import { getAllProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Entry",
  robots: { index: false, follow: false },
};

interface NewEntryPageProps {
  searchParams: Promise<{
    prefillTitle?: string;
    prefillDescription?: string;
    prefillExcerpt?: string;
    prefillTags?: string;
  }>;
}

function buildPrefill(params: {
  prefillTitle?: string;
  prefillDescription?: string;
  prefillExcerpt?: string;
  prefillTags?: string;
}): JournalPrefill | undefined {
  const title = params.prefillTitle?.trim().slice(0, 200);
  const excerpt = (params.prefillExcerpt ?? params.prefillDescription)
    ?.trim()
    .slice(0, 500);
  const tags = params.prefillTags
    ?.split(",")
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);

  if (!title && !excerpt && (!tags || tags.length === 0)) {
    return undefined;
  }

  return {
    title: title || undefined,
    excerpt: excerpt || undefined,
    tags: tags && tags.length > 0 ? tags : undefined,
  };
}

export default async function NewEntryPage({ searchParams }: NewEntryPageProps) {
  await requireOwner("/dashboard/new");
  const [resolvedParams, collections, projects] = await Promise.all([
    searchParams,
    getAllCollectionDefinitions(),
    getAllProjects(),
  ]);
  const prefill = buildPrefill(resolvedParams);
  const defaultDate = new Date().toISOString().slice(0, 10);

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto mb-6 flex max-w-6xl justify-end">
            <LogoutButton />
          </div>
          <EditorShell
            collections={collections}
            projects={projects}
            prefill={prefill}
            defaultDate={defaultDate}
          />
        </Container>
      </Section>
    </PageWrapper>
  );
}
