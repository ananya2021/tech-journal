import {
  getAdjacentPosts as dbGetAdjacentPosts,
  getDashboardStats as dbGetDashboardStats,
  getPostBySlug as dbGetPostBySlug,
  getPublishedPostMetas as dbGetPublishedPostMetas,
  getPublishedPosts as dbGetPublishedPosts,
  listDraftPostMetas as dbListDraftPostMetas,
  listDraftPosts as dbListDraftPosts,
  slugExists as dbSlugExists,
  type DashboardStats,
} from "@/lib/db/posts";
import type { Entry, Post, PostMeta } from "@/types/post";

export type { DashboardStats };

export interface AdjacentPosts {
  previous: PostMeta | null;
  next: PostMeta | null;
}

export async function getAllPosts(): Promise<Post[]> {
  return dbGetPublishedPosts();
}

export async function getAllDrafts(): Promise<Post[]> {
  return dbListDraftPosts();
}

export async function getAllPostMetas(): Promise<PostMeta[]> {
  return dbGetPublishedPostMetas();
}

export async function getPublishedPostMetas(): Promise<PostMeta[]> {
  return dbGetPublishedPostMetas();
}

export async function getDraftPostMetas(): Promise<PostMeta[]> {
  return dbListDraftPostMetas();
}

export async function getPostBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<Post | undefined> {
  return dbGetPostBySlug(slug, options);
}

export async function getEntryBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<Entry | undefined> {
  return dbGetPostBySlug(slug, options);
}

export async function slugExists(slug: string): Promise<boolean> {
  return dbSlugExists(slug);
}

export async function getAdjacentPosts(slug: string): Promise<AdjacentPosts> {
  return dbGetAdjacentPosts(slug);
}

export async function getDashboardStats(
  options: { includeDrafts?: boolean } = {}
): Promise<DashboardStats> {
  return dbGetDashboardStats(options);
}
