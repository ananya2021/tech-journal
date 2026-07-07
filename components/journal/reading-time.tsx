import { Clock } from "lucide-react";

export function ReadingTime({ minutes }: { minutes: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
      {minutes} min read
    </span>
  );
}