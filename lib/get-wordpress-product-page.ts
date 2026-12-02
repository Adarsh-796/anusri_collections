import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { MEDIA_ENDPOINT } from "./secrets";

const PAGE_SIZE = 20;

interface WordPressProduct {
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
  url.searchParams.set("per_page", String(PAGE_SIZE));
  url.searchParams.set("_fields", "id,slug,title.rendered,acf.price,acf.primary_image");

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`WordPress request to ${url.pathname} failed (HTTP ${response.status})`);

  const total = Number(response.headers.get("X-WP-Total") ?? NaN);
  const totalPages = Number(response.headers.get("X-WP-TotalPages") ?? NaN);
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(totalPages) || totalPages < 0) {
    throw new Error("Invalid WordPress pagination headers");
  }

  const posts: WordPressProduct[] = await response.json();
  const imageIds = new Set<number>();
  for (const { acf } of posts) {
    const id = acf?.primary_image;
    if (typeof id === "number" && Number.isSafeInteger(id) && id > 0) imageIds.add(id);
  }

  const images = new Map<number, NonNullable<ProductListing["primaryImage"]>>();
  if (imageIds.size > 0) {
    const mediaUrl = new URL(MEDIA_ENDPOINT);
    mediaUrl.searchParams.set("include", [...imageIds].join(","));
    mediaUrl.searchParams.set("per_page", String(PAGE_SIZE));
    mediaUrl.searchParams.set("_fields", "id,source_url,alt_text,media_details.sizes.medium_large.source_url");

    const mediaResponse = await fetch(mediaUrl, { cache: "no-store" });
    if (!mediaResponse.ok) throw new Error(`WordPress media request failed (HTTP ${mediaResponse.status})`);

    const media: WordPressMedia[] = await mediaResponse.json();
    for (const item of media) {
      const imageUrl = item.media_details?.sizes?.medium_large?.source_url || item.source_url;
      if (imageUrl) images.set(item.id, { id: item.id, url: imageUrl, alt: item.alt_text ?? "" });
    }
  }

  const products = posts.map(({ id, slug, title, acf }) => {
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
  });

  return { products, page, total, totalPages };
}
