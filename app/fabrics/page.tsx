import { Suspense } from "react";

import { CatalogResultsSkeleton } from "@/components/skeleton/catalog-results-skeleton";
import { FabricFilters } from "@/features/products/components/fabric-filters";
import * as CatalogResults from "@/features/products/components/catalog-results";
import { CatalogResultsErrorBoundary } from "@/features/products/components/catalog-results-error-boundary";
import { RelatedCollections } from "@/features/products/components/discover-more-collections";
import * as ProductCatalog from "@/features/products/components/product-catalog";

export default function FabricsPage({ searchParams }: PageProps<"/fabrics">) {
  const collection = "fabrics";

  return (
    <ProductCatalog.Root>
      <ProductCatalog.Title>Fabrics</ProductCatalog.Title>
      <ProductCatalog.Content>
        <Suspense fallback={<p role="status" className="p-3 text-sm">Loading filters…</p>}>
          <FabricFilters />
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
