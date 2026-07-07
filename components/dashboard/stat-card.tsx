import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  accent: string;
}) {
  return (
    <Card className="flex items-center gap-4 p-6">
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
          accent
        )}
      >
        <Icon className="h-5 w-5 text-foreground" strokeWidth={1.75} />
      </span>
      <div className="flex flex-col">
        <span className="font-serif text-3xl leading-none text-foreground">
          {value}
        </span>
        <span className="mt-1 text-sm text-muted-foreground">{label}</span>
      </div>
    </Card>
  );
}