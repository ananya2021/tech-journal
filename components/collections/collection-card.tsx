"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Clock, History } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { CollectionMeta } from "@/types/collection";

export function CollectionCard({
  collection,
  index = 0,
}: {
  collection: CollectionMeta;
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
      <Link href={`/collections/${collection.slug}`} className="block h-full">
        <Card className="flex h-full flex-col justify-between">
          <CardHeader>
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent-dusty-blue/35 text-lg">
              {collection.icon ? (
                <span aria-hidden="true">{collection.icon}</span>
              ) : (
                <BookOpen className="h-5 w-5 text-foreground" strokeWidth={1.75} />
              )}
            </span>
            <CardTitle className="leading-snug">{collection.name}</CardTitle>
            <CardDescription className="leading-relaxed">
              {collection.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-0">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {collection.journalCount}{" "}
                {collection.journalCount === 1 ? "journal" : "journals"}
              </span>
              <span className="text-border">•</span>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                {collection.estimatedReadingTime} min
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <History className="h-3.5 w-3.5" strokeWidth={1.75} />
              {collection.lastUpdated
                ? `Updated ${formatDate(collection.lastUpdated)}`
                : "No journals yet"}
            </span>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
