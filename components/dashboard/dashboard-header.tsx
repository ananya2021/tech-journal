import Link from "next/link";
import { PenSquare } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/auth/logout-button";

export function DashboardHeader({ isOwner = false }: { isOwner?: boolean }) {
  return (
    <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
      <div>
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Dashboard
        </p>
        <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
          {isOwner ? "Welcome back" : "Published Archive"}
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          {isOwner
            ? "A quiet place to see what you've written and what's still waiting to be finished."
            : "A quiet place to browse all published journal entries and reading stats."}
        </p>
      </div>

      {isOwner && (
        <div className="flex items-center gap-3">
          <LogoutButton />
          <Button size="lg" asChild>
            <Link href="/dashboard/new">
              <PenSquare className="h-4 w-4" strokeWidth={1.75} />
              New Entry
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
