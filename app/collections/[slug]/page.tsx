import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/journal/breadcrumbs";
import { CollectionHeader } from "@/components/collections/collection-header";
import { PostGrid } from "@/components/journal/post-grid";
import {
  getAllCollectionMetas,
  getCollectionMeta,
  getCollectionJournals,
} from "@/lib/collections";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCollectionMetas().map((collection) => ({
    slug: collection.slug,
  }));
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionMeta(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: collection.name,
    description: collection.description,
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = getCollectionMeta(slug);

  if (!collection) {
    notFound();
  }

  const journals = getCollectionJournals(slug);

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-4xl">
            <Breadcrumbs
              items={[
                { label: "Collections", href: "/collections" },
                { label: collection.name },
              ]}
            />

            <CollectionHeader collection={collection} />

            <PostGrid posts={journals} />
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}