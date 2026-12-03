import "server-only";
import { getWordPressProductBySlug, getWordPressProductPage, type ProductListingPage } from "./get-wordpress-product-page";
import { SAREES_ENDPOINT } from "./secrets";

export type { ProductListing as Saree } from "./get-wordpress-product-page";
export type SareesResponse = ProductListingPage;

export function getSarees(page = 1): Promise<SareesResponse> {
  return getWordPressProductPage(SAREES_ENDPOINT, page);
}

export function getSareeBySlug(slug: string) {
  return getWordPressProductBySlug(SAREES_ENDPOINT, slug);
}
