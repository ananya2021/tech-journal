import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentPostsSection } from "@/components/dashboard/recent-posts-section";
import { DraftsSection } from "@/components/dashboard/drafts-section";
import {
  getPublishedPostMetas,
  getDraftPostMetas,
  getDashboardStats,
} from "@/lib/posts";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your personal writing dashboard for Tech Journal.",
};

export default function DashboardPage() {
  const publishedPosts = getPublishedPostMetas();
  const draftPosts = getDraftPostMetas();
  const stats = getDashboardStats();

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container className="flex flex-col gap-16">
          <DashboardHeader />
          <StatsGrid stats={stats} />
          <RecentPostsSection posts={publishedPosts} />
          <DraftsSection drafts={draftPosts} />
        </Container>
      </Section>
    </PageWrapper>
  );
}