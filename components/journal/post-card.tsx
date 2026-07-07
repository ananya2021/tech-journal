"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Tag } from "@/components/journal/tag";
import { ReadingTime } from "@/components/journal/reading-time";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/types/post";

export function PostCard({
  post,
  index = 0,
}: {
  post: PostMeta;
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
      <Link href={`/journal/${post.slug}`} className="block h-full">
        <Card className="flex h-full flex-col justify-between">
          <CardHeader>
            <div className="mb-3 flex flex-wrap gap-2">
              {post.tags.slice(0, 3).map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
            </div>
            <CardTitle className="leading-snug">{post.title}</CardTitle>
            <CardDescription className="leading-relaxed">
              {post.excerpt}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4 pt-0">
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
              {formatDate(post.date)}
            </span>
            <span className="text-border">•</span>
            <ReadingTime minutes={post.readingTime} />
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}