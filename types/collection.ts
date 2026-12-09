export interface CollectionMeta {
  slug: string;
  name: string;
  description: string;
  icon: string | null;
  journalCount: number;
  estimatedReadingTime: number;
  lastUpdated: string | null;
}

export interface CollectionDefinition {
  slug: string;
  name: string;
  description: string;
  icon?: string | null;
}
