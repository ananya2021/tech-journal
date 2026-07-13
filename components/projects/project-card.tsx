"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, RefreshCw, ArrowRight } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/journal/tag";
import { ReadingTime } from "@/components/journal/reading-time";
import { StatusBadge } from "@/components/projects/status-badge";
import { formatDate } from "@/lib/format";
import type { ProjectDefinition } from "@/types/project";

export function ProjectCard({
  project,
  index = 0,
}: {
  project: ProjectDefinition;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: Math.min(index * 0.08, 0.4),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card className="flex h-full flex-col justify-between">
        <CardHeader>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
          </div>
          <CardTitle className="leading-snug">{project.title}</CardTitle>
          <CardDescription className="leading-relaxed">
            {project.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3 pt-0">
          <p className="text-sm text-muted-foreground">
    {project.timeline}
  </p>

  <div className="space-y-2">
    <div className="flex justify-between text-sm">
      <span>Progress</span>
      <span>{project.progress}%</span>
    </div>

    <div className="h-2 rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${project.progress}%` }}
      />
    </div>
  </div>
        </CardContent>

        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href={`/projects/${project.slug}`}>
              Continue Reading
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}