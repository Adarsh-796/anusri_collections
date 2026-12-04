import { Suspense } from "react";
import { CatalogResultsSkeleton } from "@/components/skeleton/catalog-results-skeleton";
import * as CatalogResults from "@/features/products/components/catalog-results";
import { CatalogResultsErrorBoundary } from "@/features/products/components/catalog-results-error-boundary";
import { RelatedCollections } from "@/features/products/components/discover-more-collections";
import * as ProductCatalog from "@/features/products/components/product-catalog";

export default function BeadsPage({ searchParams }: PageProps<"/beads">) {
  const collection = "beads";
  return (
    <ProductCatalog.Root>
      <ProductCatalog.Title>Customized Beads</ProductCatalog.Title>
      <ProductCatalog.Content>
        <div className="col-span-full min-w-0">
          <Suspense fallback={<CatalogResultsSkeleton collection={collection} />}>
            <CatalogResultsErrorBoundary collection={collection}>
              <CatalogResults.Root collection={collection}>
                <CatalogResults.Toolbar collection={collection} searchParams={searchParams} />
                <CatalogResults.Grid collection={collection} searchParams={searchParams} />
                <CatalogResults.Pagination collection={collection} searchParams={searchParams} />
              </CatalogResults.Root>
            </CatalogResultsErrorBoundary>
          </Suspense>
        </div>
      </ProductCatalog.Content>
      <RelatedCollections current={collection} />
    </ProductCatalog.Root>
  );
}
