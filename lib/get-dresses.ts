import "server-only";
import { getWordPressProductPage, type ProductListingPage } from "./get-wordpress-product-page";
import { DRESSES_ENDPOINT } from "./secrets";

export type { ProductListing as Dress } from "./get-wordpress-product-page";
export type DressesResponse = ProductListingPage;

export function getDresses(page = 1): Promise<DressesResponse> {
  return getWordPressProductPage(DRESSES_ENDPOINT, page);
}
