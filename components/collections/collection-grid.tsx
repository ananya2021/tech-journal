import { CollectionCard } from "@/components/collections/collection-card";
import { EmptyState } from "@/components/journal/empty-state";
import type { CollectionMeta } from "@/types/collection";

export function CollectionGrid({
  collections,
}: {
  collections: CollectionMeta[];
}) {
  if (collections.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection, index) => (
        <CollectionCard
          key={collection.slug}
          collection={collection}
          index={index}
        />
      ))}
    </div>
  );
}