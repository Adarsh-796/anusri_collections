import { Suspense } from "react";

import { CatalogResultsSkeleton } from "@/components/skeleton/catalog-results-skeleton";
import { SareeFilters } from "@/features/products/components/saree-filters";
import * as CatalogResults from "@/features/products/components/catalog-results";
import { CatalogResultsErrorBoundary } from "@/features/products/components/catalog-results-error-boundary";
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
        <Suspense fallback={<CatalogResultsSkeleton collection={collection} />}>
          <CatalogResultsErrorBoundary collection={collection}>
            <CatalogResults.Root collection={collection}>
              <CatalogResults.Toolbar collection={collection} searchParams={searchParams} />
              <CatalogResults.Grid collection={collection} searchParams={searchParams} />
              <CatalogResults.Pagination collection={collection} searchParams={searchParams} />
            </CatalogResults.Root>
          </CatalogResultsErrorBoundary>
        </Suspense>
      </ProductCatalog.Content>
      <RelatedCollections current={collection} />
    </ProductCatalog.Root>
  );
}
