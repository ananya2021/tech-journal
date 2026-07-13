export interface CollectionMeta {
  slug: string;
  name: string;
  description: string;
  journalCount: number;
  progress: number;
  estimatedReadingTime: number;
  lastUpdated: string;
}

export interface CollectionDefinition {
  slug: string;
  name: string;
  description: string;
}