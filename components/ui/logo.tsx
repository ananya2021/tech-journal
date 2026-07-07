import Link from "next/link";
import { NotebookPen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 transition-opacity duration-300 hover:opacity-80",
        className
      )}
      aria-label="Tech Journal home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-lavender/40">
        <NotebookPen className="h-4 w-4 text-foreground" strokeWidth={1.75} />
      </span>
      <span className="font-serif text-xl tracking-tight text-foreground">
        Tech Journal
      </span>
    </Link>
  );
}