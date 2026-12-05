import { CatalogResults } from "@/features/products/components/catalog-results";
import { RelatedCollections } from "@/features/products/components/discover-more-collections";
import * as ProductCatalog from "@/features/products/components/product-catalog";

export default function BeadsPage({ searchParams }: PageProps<"/beads">) {
  const collection = "beads";
  return (
    <ProductCatalog.Root>
      <ProductCatalog.Title>Customized Beads</ProductCatalog.Title>
      <ProductCatalog.Content>
        <div className="col-span-full min-w-0">
          <CatalogResults collection={collection} searchParams={searchParams} />
        </div>
      </ProductCatalog.Content>
      <RelatedCollections current={collection} />
    </ProductCatalog.Root>
  );
}
