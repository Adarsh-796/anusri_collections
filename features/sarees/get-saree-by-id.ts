import "server-only";
import { fetchProductDetail, getProductDetailBySlug } from "@/lib/get-wordpress-product-detail";
import { SAREES_ENDPOINT } from "@/lib/secrets";

export async function getSareeById(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) return null;

  const url = new URL(SAREES_ENDPOINT);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${id}`;
  return fetchProductDetail(url);
}

export function getSareeBySlug(slug: string) {
  return getProductDetailBySlug(SAREES_ENDPOINT, slug);
}
