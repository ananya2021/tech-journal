import type { CollectionDefinition, CollectionMeta } from "@/types/collection";
import type { PostMeta } from "@/types/post";
import { getAllPostMetas } from "@/lib/posts";
import { readCollectionDefinitions } from "@/lib/collections-store";

export const COLLECTIONS: CollectionDefinition[] = [
  {
    slug: "transformer-architecture",
    name: "Transformer Architecture",
    description:
      "A deep dive into attention mechanisms, positional encoding, and the building blocks behind modern transformer models.",
  },
  {
    slug: "how-large-language-models-work",
    name: "How Large Language Models Work",
    description:
      "Notes on tokenization, pretraining, fine-tuning, and the systems that turn text into intelligence.",
  },
  {
    slug: "ai-engineering",
    name: "AI Engineering",
    description:
      "Practical patterns for building, evaluating, and shipping real systems on top of AI models.",
  },
  {
    slug: "graph-databases",
    name: "Graph Databases",
    description:
      "Exploring graph data models, query languages, and when a graph beats a relational schema.",
  },
  {
    slug: "running-local-llms",
    name: "Running Local LLMs",
    description:
      "Hardware, quantization, and tooling notes for running language models entirely on local machines.",
  },
  {
    slug: "turboquant-research",
    name: "TurboQuant Research",
    description:
      "Ongoing notes on fast approximate nearest neighbor search and vector retrieval systems.",
  },
  {
    slug: "model-evaluation",
    name: "Model Evaluation",
    description:
      "Benchmarks, evaluation harnesses, and thinking through what it actually means for a model to be 'good.'",
  },
];

function getJournalsForCollection(collectionSlug: string): PostMeta[] {
  const all = getAllPostMetas();
  return all
    .filter((post) => post.collection === collectionSlug)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getAllCollectionDefinitions(): CollectionDefinition[] {
  return readCollectionDefinitions();
}

export function getCollectionDefinition(
  slug: string
): CollectionDefinition | undefined {
  return readCollectionDefinitions().find((collection) => collection.slug === slug);
}

export function getAllCollectionMetas(): CollectionMeta[] {
  return readCollectionDefinitions().map((collection) => {
    const journals = getJournalsForCollection(collection.slug);
    const estimatedReadingTime = journals.reduce(
      (sum, post) => sum + post.readingTime,
      0
    );
    const lastUpdated =
      journals.length > 0
        ? journals.reduce((latest, post) =>
            new Date(post.updatedAt).getTime() >
            new Date(latest.updatedAt).getTime()
              ? post
              : latest
          ).updatedAt
        : new Date().toISOString();

    return {
      slug: collection.slug,
      name: collection.name,
      description: collection.description,
      journalCount: journals.length,
      progress: journals.length > 0 ? 100 : 0,
      estimatedReadingTime,
      lastUpdated,
    };
  });
}

export function getCollectionMeta(slug: string): CollectionMeta | undefined {
  return getAllCollectionMetas().find((collection) => collection.slug === slug);
}

export function getCollectionJournals(slug: string): PostMeta[] {
  return getJournalsForCollection(slug);
}

export function getCollectionForPost(
  collectionSlug: string | null
): CollectionDefinition | undefined {
  if (!collectionSlug) return undefined;
  return getCollectionDefinition(collectionSlug);
}

export interface CollectionAdjacent {
  previousInCollection: PostMeta | null;
  nextInCollection: PostMeta | null;
  moreFromCollection: PostMeta[];
}

export function getCollectionAdjacency(
  collectionSlug: string | null,
  currentSlug: string
): CollectionAdjacent {
  if (!collectionSlug) {
    return {
      previousInCollection: null,
      nextInCollection: null,
      moreFromCollection: [],
    };
  }

  const journals = getJournalsForCollection(collectionSlug);
  const index = journals.findIndex((post) => post.slug === currentSlug);

  if (index === -1) {
    return {
      previousInCollection: null,
      nextInCollection: null,
      moreFromCollection: journals,
    };
  }

  return {
    previousInCollection: index > 0 ? journals[index - 1]! : null,
    nextInCollection:
      index < journals.length - 1 ? journals[index + 1]! : null,
    moreFromCollection: journals.filter((post) => post.slug !== currentSlug),
  };
}