import { Tag } from "@/components/journal/tag";

export function TechStackList({ techStack }: { techStack: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {techStack.map((tech) => (
        <Tag key={tech} label={tech} />
      ))}
    </div>
  );
}