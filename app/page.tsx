import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Hero } from "@/components/home/hero";
import { Pillars } from "@/components/home/pillars";
import { Cta } from "@/components/home/cta";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  return (
    <PageWrapper>
      <Hero />
      <Pillars />
      <Cta />
    </PageWrapper>
  );
}