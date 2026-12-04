import "server-only";
import { BEADS_ENDPOINT } from "@/lib/secrets";
import type { CatalogQuery } from "../products/catalog-query";
import { getSortedProductPage } from "../products/get-sorted-product-page";

export function getBeads(page = 1, sort: CatalogQuery["sort"] = "newest") {
  return getSortedProductPage(BEADS_ENDPOINT, page, sort);
}
