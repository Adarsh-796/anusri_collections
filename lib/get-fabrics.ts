import "server-only";
import { getWordPressProductPage, type ProductListingPage } from "./get-wordpress-product-page";
import { FABRICS_ENDPOINT } from "./secrets";

export type { ProductListing as Fabric } from "./get-wordpress-product-page";
export type FabricsResponse = ProductListingPage;

export function getFabrics(page = 1): Promise<FabricsResponse> {
  return getWordPressProductPage(FABRICS_ENDPOINT, page);
}
