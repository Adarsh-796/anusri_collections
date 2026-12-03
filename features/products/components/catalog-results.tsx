import { cache, type ReactNode } from "react";
import { redirect } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { getSarees } from "@/lib/get-sarees";
import { WordPressHttpError } from "@/lib/fetch-wordpress-json";
import { wordpressProductPageSize } from "@/lib/get-wordpress-product-page";
import { getCatalogPage, loadCatalogQuery } from "../catalog-query";
import { productsByCollection, type ProductCollection } from "../products";
import { toSareeProduct } from "../saree-product";
import { BoutiqueProductCard } from "./boutique-product-card";
import { PaginationControls, ToolbarControls } from "./catalog-browser";

interface ResultsProps {
  collection: ProductCollection;
  searchParams: Promise<SearchParams>;
}

const readCatalogPage = cache(
  async (
    collection: ProductCollection,
    searchParams: Promise<SearchParams>,
  ) => {
    const params = await loadCatalogQuery(searchParams);
    if (collection === "sarees") {
      const result = await getSarees(params.page).catch((error: unknown) => {
        if (params.page > 1 && error instanceof WordPressHttpError && error.code === "rest_post_invalid_page_number") {
          return null;
        }
        throw error;
      });
      if (!result || (params.page > 1 && result.totalPages < params.page)) {
        const query = new URLSearchParams();
        for (const [name, value] of Object.entries(await searchParams)) {
          if (name === "page" || value === undefined) continue;
          for (const item of Array.isArray(value) ? value : [value]) query.append(name, item);
        }
        redirect(query.size ? `/sarees?${query}` : "/sarees");
      }
      return { ...result, pageSize: wordpressProductPageSize, products: result.products.map(toSareeProduct) };
    }
    return getCatalogPage(productsByCollection[collection], params);
  },
);

function Root({
  children,
  collection,
}: Pick<ResultsProps, "collection"> & { children: ReactNode }) {
  return (
    <section
      aria-label={`${collection} results`}
      className="@container/results min-w-0 scroll-mt-24"
    >
      <h2 className="sr-only">Products</h2>
      {children}
    </section>
  );
}

async function Toolbar({ collection, searchParams }: ResultsProps) {
  const { total, products, page, pageSize } = await readCatalogPage(collection, searchParams);
  const offset = (page - 1) * pageSize;
  return <ToolbarControls title={collection} total={total} first={offset + 1} last={offset + products.length} sortable={collection !== "sarees"} />;
}

async function Grid({ collection, searchParams }: ResultsProps) {
  const { products } = await readCatalogPage(collection, searchParams);
  if (!products.length) return null;

  return (
    <ul className="grid grid-cols-1 items-stretch gap-3 @xs/results:grid-cols-1 @md/results:grid-cols-2 @2xl/results:grid-cols-3 @4xl/results:grid-cols-4 sm:gap-4">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <BoutiqueProductCard
            product={product}
            variant={collection === "fabrics" ? "fabric" : "standard"}
            prefetch={false}
          />
        </li>
      ))}
    </ul>
  );
}

async function Pagination({ collection, searchParams }: ResultsProps) {
  const { totalPages, page } = await readCatalogPage(collection, searchParams);
  return <PaginationControls pageCount={totalPages} page={page} />;
}

export { Root, Toolbar, Grid, Pagination };
