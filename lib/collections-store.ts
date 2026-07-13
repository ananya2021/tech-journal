import fs from "fs";
import path from "path";

import type { CollectionDefinition } from "@/types/collection";
import { COLLECTIONS as SEED_COLLECTIONS } from "@/lib/collections";
import { slugify } from "@/lib/slug";

const COLLECTIONS_FILE = path.join(
  process.cwd(),
  "content",
  "meta",
  "collections.json"
);

function ensureFile(): void {
  const dir = path.dirname(COLLECTIONS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(COLLECTIONS_FILE)) {
    fs.writeFileSync(
      COLLECTIONS_FILE,
      JSON.stringify(SEED_COLLECTIONS, null, 2),
      "utf-8"
    );
  }
}

export function readCollectionDefinitions(): CollectionDefinition[] {
  ensureFile();
  const raw = fs.readFileSync(COLLECTIONS_FILE, "utf-8");
  try {
    const parsed = JSON.parse(raw) as CollectionDefinition[];
    return Array.isArray(parsed) ? parsed : SEED_COLLECTIONS;
  } catch {
    return SEED_COLLECTIONS;
  }
}

export function writeCollectionDefinitions(
  collections: CollectionDefinition[]
): void {
  ensureFile();
  fs.writeFileSync(
    COLLECTIONS_FILE,
    JSON.stringify(collections, null, 2),
    "utf-8"
  );
}

export function addCollectionDefinition(input: {
  name: string;
  description: string;
  icon?: string;
}): CollectionDefinition {
  const collections = readCollectionDefinitions();
  const baseSlug = slugify(input.name) || "collection";
  let slug = baseSlug;
  let suffix = 2;
  while (collections.some((c) => c.slug === slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const newCollection: CollectionDefinition = {
    slug,
    name: input.name.trim(),
    description: input.description.trim(),
  };

  writeCollectionDefinitions([...collections, newCollection]);
  return newCollection;
}