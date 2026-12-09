import {
  createCollection,
  getAllCollectionDefinitions as dbGetAllCollectionDefinitions,
  getAllCollectionMetas as dbGetAllCollectionMetas,
  getCollectionAdjacency as dbGetCollectionAdjacency,
  getCollectionDefinition as dbGetCollectionDefinition,
  getCollectionJournals as dbGetCollectionJournals,
  getCollectionMeta as dbGetCollectionMeta,
  type DbCollectionDefinition,
} from "@/lib/db/collections";
import type { CollectionDefinition, CollectionMeta } from "@/types/collection";
import type { PostMeta } from "@/types/post";

export async function getAllCollectionDefinitions(): Promise<
  DbCollectionDefinition[]
> {
  return dbGetAllCollectionDefinitions();
}

export async function getCollectionDefinition(
  slug: string
): Promise<DbCollectionDefinition | undefined> {
  return dbGetCollectionDefinition(slug);
}

export async function getAllCollectionMetas(): Promise<CollectionMeta[]> {
  return dbGetAllCollectionMetas();
}

export async function getCollectionMeta(
  slug: string
): Promise<CollectionMeta | undefined> {
  return dbGetCollectionMeta(slug);
}

export async function getCollectionJournals(slug: string): Promise<PostMeta[]> {
  return dbGetCollectionJournals(slug);
}

export async function getCollectionForPost(
  collectionSlug: string | null
): Promise<CollectionDefinition | undefined> {
  if (!collectionSlug) return undefined;
  return dbGetCollectionDefinition(collectionSlug);
}

export interface CollectionAdjacent {
  previousInCollection: PostMeta | null;
  nextInCollection: PostMeta | null;
  moreFromCollection: PostMeta[];
}

export async function getCollectionAdjacency(
  collectionSlug: string | null,
  currentSlug: string
): Promise<CollectionAdjacent> {
  return dbGetCollectionAdjacency(collectionSlug, currentSlug);
}

export { createCollection };
