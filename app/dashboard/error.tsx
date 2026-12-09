"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageWrapper } from "@/components/layout/page-wrapper";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard route error:", error);
  }, [error]);

  return (
    <PageWrapper className="items-center justify-center">
      <Container className="flex flex-col items-center py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Dashboard Error
        </p>
        <h1 className="mt-3 text-balance font-serif text-4xl text-foreground sm:text-5xl">
          Could not load the writing studio.
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          A temporary error prevented this dashboard view from loading. Try again or return to the dashboard.
        </p>
        <div className="mt-8 flex items-center gap-3">
          <Button type="button" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </Container>
    </PageWrapper>
  );
}
