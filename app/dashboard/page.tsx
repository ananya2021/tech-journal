import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentPostsSection } from "@/components/dashboard/recent-posts-section";
import { DraftsSection } from "@/components/dashboard/drafts-section";
import { getOwnerSession } from "@/lib/auth/session";
import {
  getPublishedPostMetas,
  getDraftPostMetas,
  getDashboardStats,
} from "@/lib/posts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your personal writing dashboard for Tech Journal.",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const isOwner = Boolean(await getOwnerSession());

  const [publishedPosts, draftPosts, stats] = await Promise.all([
    getPublishedPostMetas(),
    isOwner ? getDraftPostMetas() : Promise.resolve([]),
    getDashboardStats({ includeDrafts: isOwner }),
  ]);

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container className="flex flex-col gap-16">
          <DashboardHeader isOwner={isOwner} />
          <StatsGrid stats={stats} isOwner={isOwner} />
          <RecentPostsSection posts={publishedPosts} isOwner={isOwner} />
          {isOwner && <DraftsSection drafts={draftPosts} />}
        </Container>
      </Section>
    </PageWrapper>
  );
}
