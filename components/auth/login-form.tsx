"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { loginAction } from "@/lib/actions/auth-actions";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!password) {
      setError("Password is required.");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        const result = await loginAction({ password, next: nextPath });
        if (!result.ok) {
          setError(result.error);
          setPassword("");
          return;
        }
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("Unable to sign in right now. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label
          className="text-sm font-medium text-muted-foreground"
          htmlFor="owner-password"
        >
          Owner Password
        </label>
        <input
          id="owner-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter owner password"
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-accent-rose/25 px-4 py-2.5 text-sm text-foreground"
        >
          {error}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
