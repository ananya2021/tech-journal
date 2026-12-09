import {
  createCollection,
  getAllCollectionDefinitions,
  type DbCollectionDefinition,
} from "@/lib/db/collections";

export async function readCollectionDefinitions(): Promise<
  DbCollectionDefinition[]
> {
  return getAllCollectionDefinitions();
}

export async function addCollectionDefinition(input: {
  name: string;
  description: string;
  icon?: string;
}): Promise<DbCollectionDefinition> {
  return createCollection({
    name: input.name,
    description: input.description,
    icon: input.icon ?? null,
  });
}
