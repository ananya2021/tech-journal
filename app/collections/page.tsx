import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CollectionGrid } from "@/components/collections/collection-grid";
import { NewCollectionDialog } from "@/components/collections/new-collection-dialog";
import { getOwnerSession } from "@/lib/auth/session";
import { getAllCollectionMetas } from "@/lib/collections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Structured collections of everything I'm learning.",
};

export default async function CollectionsPage() {
  const [collections, session] = await Promise.all([
    getAllCollectionMetas(),
    getOwnerSession(),
  ]);
  const isOwner = Boolean(session);

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container>
          <div className="mb-14 flex flex-col items-center gap-6 text-center">
            <div className="max-w-xl">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Collections
              </p>
              <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
                Things I&apos;m learning
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Structured, book-like paths through topics I&apos;m studying —
                read in order, one journal at a time.
              </p>
            </div>
            {isOwner && <NewCollectionDialog />}
          </div>

          <CollectionGrid collections={collections} />
        </Container>
      </Section>
    </PageWrapper>
  );
}
