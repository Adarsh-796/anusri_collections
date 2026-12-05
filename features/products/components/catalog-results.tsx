import { cache, Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { getSarees } from "@/features/sarees/get-sarees";
import getColors from "@/features/sarees/get-colors";
import { getFabrics } from "@/features/fabrics/get-fabrics";
import { getDresses } from "@/features/dresses/get-dresses";
import { getBeads } from "@/features/beads/get-beads";
import { wordpressProductPageSize } from "@/lib/get-wordpress-product-page";
import { loadCatalogQuery } from "../catalog-query";
import type { ProductCollection } from "../products";
import { toBoutiqueProduct } from "../wordpress-product";
import { BoutiqueProductCard } from "./boutique-product-card";
import { CatalogResultsSkeleton } from "@/components/skeleton/catalog-results-skeleton";
import { CatalogResultsErrorBoundary } from "./catalog-results-error-boundary";
import { PaginationControls, ToolbarControls } from "./catalog-browser";

interface ResultsProps {
  collection: ProductCollection;
  searchParams: Promise<SearchParams>;
}

export function CatalogResults(props: ResultsProps) {
  return (
    <Suspense fallback={<CatalogResultsSkeleton collection={props.collection} />}>
      <CatalogResultsErrorBoundary collection={props.collection}>
        <Root collection={props.collection}>
          <Toolbar {...props} />
          <Grid {...props} />
          <Pagination {...props} />
        </Root>
      </CatalogResultsErrorBoundary>
    </Suspense>
  );
}

function toQueryString(params: SearchParams) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) query.append(name, item);
  }
  return query;
}

async function redirectLegacyFabricColors(filters: string[], searchParams: Promise<SearchParams>) {
  const isLegacyColor = (filter: string) => filter.startsWith("color:") && !/^color:\d+$/.test(filter);
  if (!filters.some(isLegacyColor)) return;

  const colors = await getColors();
  if (!colors.success) throw new Error("Couldn't resolve saved fabric colors.");
  const ids = new Map(colors.result.map(({ name, id }) => [name.toLowerCase(), id]));
  const canonical = new Set<string>();
  for (const filter of filters) {
    if (isLegacyColor(filter)) {
      const id = ids.get(filter.slice("color:".length).toLowerCase());
      if (id !== undefined) canonical.add(`color:${id}`);
    } else {
      canonical.add(filter);
    }
  }
  const query = toQueryString(await searchParams);
  query.delete("filter");
  for (const filter of canonical) query.append("filter", filter);
  redirect(query.size ? `/fabrics?${query}` : "/fabrics");
}

const readCatalogPage = cache(
  async (
    collection: ProductCollection,
    searchParams: Promise<SearchParams>,
  ) => {
    const params = await loadCatalogQuery(searchParams);
    if (collection === "fabrics") await redirectLegacyFabricColors(params.filter, searchParams);
    const fetchPage = { sarees: getSarees, dresses: getDresses, fabrics: getFabrics, beads: getBeads }[collection];
    const result = await fetchPage(params.page, params.sort, params.filter);
    if (!result.success && !result.invalidPage) throw result.error;
    if (!result.success || (params.page > 1 && result.totalPages < params.page)) {
      const query = toQueryString(await searchParams);
      query.delete("page");
      redirect(query.size ? `/${collection}?${query}` : `/${collection}`);
    }
    return {
      page: params.page,
      pageSize: wordpressProductPageSize,
      total: result.total,
      totalPages: result.totalPages,
      products: result.result.map(product => toBoutiqueProduct(product, collection)),
    };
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
