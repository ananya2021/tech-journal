import Link from "next/link";
import { PenSquare } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  return (
    <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
      <div>
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Dashboard
        </p>
        <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
          Welcome back
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          A quiet place to see what you&apos;ve written and what&apos;s still
          waiting to be finished.
        </p>
      </div>

      <Button size="lg" asChild>
        <Link href="/dashboard/new">
          <PenSquare className="h-4 w-4" strokeWidth={1.75} />
          New Entry
        </Link>
      </Button>
    </div>
  );
}