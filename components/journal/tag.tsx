import { cn } from "@/lib/utils";

const TAG_COLORS = [
  "bg-accent-lavender/35",
  "bg-accent-sage/35",
  "bg-accent-dusty-blue/35",
  "bg-accent-peach/35",
  "bg-accent-rose/35",
  "bg-accent-beige/35",
];

function hashTag(tag: string): number {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function Tag({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const color = TAG_COLORS[hashTag(label) % TAG_COLORS.length];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium text-foreground/80",
        color,
        className
      )}
    >
      {label}
    </span>
  );
}