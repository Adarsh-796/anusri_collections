import "server-only";
import { SAREES_ENDPOINT } from "@/lib/secrets";
import type { CatalogQuery } from "../products/catalog-query";
import { getSortedProductPage } from "../products/get-sorted-product-page";

export function getSarees(page = 1, sort: CatalogQuery["sort"] = "newest", filters: string[] = []) {
  return getSortedProductPage(SAREES_ENDPOINT, page, sort, { collection: "sarees", filters });
}
