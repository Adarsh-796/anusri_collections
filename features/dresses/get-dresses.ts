import "server-only";
import { DRESSES_ENDPOINT } from "@/lib/secrets";
import type { CatalogQuery } from "../products/catalog-query";
import { getSortedProductPage } from "../products/get-sorted-product-page";

export function getDresses(page = 1, sort: CatalogQuery["sort"] = "newest", filters: string[] = []) {
  return getSortedProductPage(DRESSES_ENDPOINT, page, sort, { collection: "dresses", filters });
}
