import { Suspense } from "react";

import { FabricFilters } from "@/features/products/components/fabric-filters";
import { CatalogResults } from "@/features/products/components/catalog-results";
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
        <CatalogResults collection={collection} searchParams={searchParams} />
      </ProductCatalog.Content>
      <RelatedCollections current={collection} />
    </ProductCatalog.Root>
  );
}
