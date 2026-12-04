import "server-only";
import { FABRICS_ENDPOINT } from "@/lib/secrets";
import type { CatalogQuery } from "../products/catalog-query";
import { getSortedProductPage } from "../products/get-sorted-product-page";

export function getFabrics(page = 1, sort: CatalogQuery["sort"] = "newest", filters: string[] = []) {
  return getSortedProductPage(FABRICS_ENDPOINT, page, sort, { collection: "fabrics", filters });
}
