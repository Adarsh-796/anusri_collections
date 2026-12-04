import {
  createLoader,
  createParser,
  parseAsNativeArrayOf,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from "nuqs/server";
import type { CatalogProduct } from "./catalog-filters";

export const catalogPageSize = 12;
export const catalogParsers = {
  filter: parseAsNativeArrayOf(parseAsString),
  sort: parseAsStringLiteral(["newest", "price-asc", "price-desc"] as const).withDefault("newest"),
  page: createParser({
    parse(value) {
      const page = Number(value);
      return Number.isSafeInteger(page) && page > 0 ? page : null;
    },
    serialize: String,
  }).withDefault(1),
};
export type CatalogQuery = inferParserType<typeof catalogParsers>;
export const loadCatalogQuery = createLoader(catalogParsers);

export function getCatalogPage(products: readonly CatalogProduct[], params: CatalogQuery) {
  const sort = params.sort;
  const sorted = sort === "newest" ? products : products.toSorted((a, b) =>
    sort === "price-asc" ? a.price - b.price : b.price - a.price
  );
  const pageCount = Math.ceil(sorted.length / catalogPageSize);
  const page = Math.max(1, Math.min(pageCount, params.page));
  const offset = (page - 1) * catalogPageSize;
  return {
    page, total: sorted.length, totalPages: pageCount, pageSize: catalogPageSize,
    products: sorted.slice(offset, offset + catalogPageSize),
  };
}
