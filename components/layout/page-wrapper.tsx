import * as React from "react";
import { cn } from "@/lib/utils";

export function PageWrapper({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main className={cn("flex min-h-[calc(100dvh-5rem)] flex-col", className)}>
      {children}
    </main>
  );
}