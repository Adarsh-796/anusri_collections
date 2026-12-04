import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { MEDIA_ENDPOINT } from "./secrets";

export const wordpressProductPageSize = 20;
const productFields = "id,slug,title.rendered,acf.price,acf.primary_image";

async function fetchProductResponse(url: URL) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`WordPress returned HTTP ${response.status} for ${url.pathname}`);
  }
  return response;
}

export interface WordPressProduct {
  id: number;
  slug: string;
  title: { rendered: string };
  acf?: {
    price?: number | string | null;
    primary_image?: number | null | false | "";
  };
}

interface WordPressMedia {
  id: number;
  source_url: string;
  alt_text: string;
  media_details?: { sizes?: { medium_large?: { source_url: string } } };
}

export interface ProductListing {
  id: number;
  slug: string;
  title: string;
  price: number | null;
  primaryImage: { id: number; url: string; alt: string } | null;
}

export interface ProductListingPage {
  products: ProductListing[];
  page: number;
  total: number;
  totalPages: number;
}

export async function getWordPressProductPage(endpoint: string, page: number): Promise<ProductListingPage> {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new RangeError("Page must be a positive integer");
  }

  const url = new URL(endpoint);
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(wordpressProductPageSize));
  url.searchParams.set("_fields", productFields);

  const response = await fetchProductResponse(url);
  const headers = response.headers;
  const data: unknown = await response.json();
  const total = Number(headers.get("X-WP-Total") ?? NaN);
  const totalPages = Number(headers.get("X-WP-TotalPages") ?? NaN);
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(totalPages) || totalPages < 0) {
    throw new Error("Invalid WordPress pagination headers");
  }

  return { products: await resolveProducts(data), page, total, totalPages };
}

export async function getWordPressProductBySlug(endpoint: string, slug: string) {
  const url = new URL(endpoint);
  url.searchParams.set("slug", slug);
  url.searchParams.set("per_page", "1");
  url.searchParams.set("_fields", productFields);
  const response = await fetchProductResponse(url);
  const data: unknown = await response.json();
  const [product] = await resolveProducts(data);
  return product ?? null;
}

export async function resolveProducts(data: unknown): Promise<ProductListing[]> {
  if (!Array.isArray(data)) throw new Error("Invalid WordPress product response");
  const posts: WordPressProduct[] = data;
  const imageIds = new Set<number>();
  for (const { acf } of posts) {
    const id = acf?.primary_image;
    if (typeof id === "number" && Number.isSafeInteger(id) && id > 0) imageIds.add(id);
  }

  const images = await getProductImages(imageIds);
  return posts.map(post => toProductListing(post, images));
}

export async function getProductImages(imageIds: Set<number>) {
  const images = new Map<number, NonNullable<ProductListing["primaryImage"]>>();
  if (imageIds.size > 0) {
    const mediaUrl = new URL(MEDIA_ENDPOINT);
    mediaUrl.searchParams.set("include", [...imageIds].join(","));
    mediaUrl.searchParams.set("per_page", String(imageIds.size));
    mediaUrl.searchParams.set("_fields", "id,source_url,alt_text,media_details.sizes.medium_large.source_url");

    const response = await fetchProductResponse(mediaUrl);
    const mediaData: unknown = await response.json();
    if (!Array.isArray(mediaData)) throw new Error("Invalid WordPress media response");
    const media: WordPressMedia[] = mediaData;
    for (const item of media) {
      const imageUrl = item.media_details?.sizes?.medium_large?.source_url || item.source_url;
      if (imageUrl) images.set(item.id, { id: item.id, url: imageUrl, alt: item.alt_text ?? "" });
    }
  }

  return images;
}

export function toProductListing({ id, slug, title, acf }: WordPressProduct, images: Map<number, NonNullable<ProductListing["primaryImage"]>>) {
    const rawPrice = acf?.price;
    const price = typeof rawPrice === "string" && rawPrice.trim() ? Number(rawPrice) : rawPrice;
    const imageId = acf?.primary_image;
    return {
      id,
      slug,
      title: decodeHTMLStrict(title.rendered),
      price: typeof price === "number" && Number.isFinite(price) ? price : null,
      primaryImage: typeof imageId === "number" ? images.get(imageId) ?? null : null,
    };
}
