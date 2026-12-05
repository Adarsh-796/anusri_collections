import { Suspense } from "react";

import { SareeFilters } from "@/features/products/components/saree-filters";
import { CatalogResults } from "@/features/products/components/catalog-results";
import { RelatedCollections } from "@/features/products/components/discover-more-collections";
import * as ProductCatalog from "@/features/products/components/product-catalog";

export default function SareesPage({ searchParams }: PageProps<"/sarees">) {
  const collection = "sarees";

  return (
    <ProductCatalog.Root>
      <ProductCatalog.Title>Sarees</ProductCatalog.Title>
      <ProductCatalog.Content>
        <Suspense fallback={<p role="status" className="p-3 text-sm">Loading filters…</p>}>
          <SareeFilters />
        </Suspense>
        <CatalogResults collection={collection} searchParams={searchParams} />
      </ProductCatalog.Content>
      <RelatedCollections current={collection} />
    </ProductCatalog.Root>
  );
}
