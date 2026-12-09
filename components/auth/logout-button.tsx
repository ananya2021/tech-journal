"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/actions/auth-actions";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function handleLogout() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await logoutAction();
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo ?? "/login");
        router.refresh();
      } catch {
        setError("Failed to sign out.");
      }
    });
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={handleLogout}
        className="text-muted-foreground hover:text-foreground"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.75} />
        {isPending ? "Signing out..." : "Sign out"}
      </Button>
      {error && (
        <span role="alert" className="text-xs text-foreground">
          {error}
        </span>
      )}
    </div>
  );
}
