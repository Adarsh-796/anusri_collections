import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { MEDIA_ENDPOINT } from "@/lib/secrets";
import { wordpressProductPageSize } from "@/lib/get-wordpress-product-page";
import type { CatalogQuery } from "@/features/products/catalog-query";
import { catalogRequest } from "./catalog-request";
import type { ProductCollection } from "./products";

const priceSchema = z.union([z.number(), z.string()]).nullish().transform(value => {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  const price = Number(value);
  return Number.isFinite(price) ? price : null;
});

const postsSchema = z.array(z.object({
  id: z.number(),
  slug: z.string(),
  title: z.object({ rendered: z.string() }),
  acf: z.object({
    price: priceSchema,
    primary_image: z.number().int().positive().nullable().catch(null),
  }).or(z.tuple([]).transform(() => null)).nullish(),
}));

const mediaSchema = z.array(z.object({
  id: z.number(),
  source_url: z.string(),
  alt_text: z.string().default(""),
  media_details: z.object({
    sizes: z.object({
      medium_large: z.object({ source_url: z.string() }).optional(),
    }).optional(),
  }).optional(),
}));

const priceIndexSchema = z.array(z.object({
  id: z.number().int().positive(),
  date_gmt: z.string(),
  acf: z.object({ price: priceSchema }).or(z.tuple([]).transform(() => null)).nullish(),
}));

function paginationCount(headers: Headers, name: string) {
  const value = headers.get(name);
  if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error(`Invalid WordPress pagination header: ${name}`);
  }
  return Number(value);
}

async function getCachedPriceIndex(endpoint: string) {
  "use cache";
  cacheLife("minutes");
  return fetchPriceIndex(endpoint);
}

async function fetchPriceIndex(endpoint: string) {
  const url = new URL(endpoint);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("orderby", "id");
  url.searchParams.set("order", "asc");
  url.searchParams.set("_fields", "id,date_gmt,acf.price");

  const index: { id: number; published: string; price: number | null }[] = [];
  let pages = 1;
  for (let page = 1; page <= pages; page++) {
    url.searchParams.set("page", String(page));
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`Price index request failed: ${response.status}`);
    if (page === 1) pages = paginationCount(response.headers, "X-WP-TotalPages");
    for (const { id, date_gmt, acf } of priceIndexSchema.parse(await response.json())) {
      index.push({ id, published: date_gmt, price: acf?.price ?? null });
    }
  }
  return index;
}

export async function getSortedProductPage(endpoint: string, page: number, sort: CatalogQuery["sort"], selection?: {
  collection: Exclude<ProductCollection, "beads">;
  filters: string[];
}) {
  try {
    if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid page");
    const request = selection ? catalogRequest(endpoint, selection.collection, selection.filters) : { endpoint, ranges: [] };
    const { ranges } = request;
    const url = new URL(request.endpoint);
    url.searchParams.set("per_page", String(wordpressProductPageSize));
    url.searchParams.set("_fields", "id,slug,title.rendered,acf.price,acf.primary_image");
    let indexedTotal: number | undefined;
    if (sort === "newest" && !ranges.length) {
      url.searchParams.set("page", String(page));
    } else {
      const prices = ranges.length
        ? await fetchPriceIndex(request.endpoint)
        : await getCachedPriceIndex(request.endpoint);
      const index = ranges.length ? prices.filter(({ price }) =>
        price !== null && ranges.some(([min, max]) => price >= min && price < max)
      ) : prices;
      indexedTotal = index.length;
      const totalPages = Math.ceil(index.length / wordpressProductPageSize);
      if (page > 1 && page > totalPages) {
        return { success: false, result: [], invalidPage: true } as const;
      }
      if (!index.length) return { success: true, result: [], total: 0, totalPages: 0 } as const;
      const ordered = index.toSorted((a, b) => {
        if (sort !== "newest" && a.price !== b.price) {
          if (a.price === null) return 1;
          if (b.price === null) return -1;
          return sort === "price-asc" ? a.price - b.price : b.price - a.price;
        }
        return b.published.localeCompare(a.published) || b.id - a.id;
      });
      const offset = (page - 1) * wordpressProductPageSize;
      const ids = ordered.slice(offset, offset + wordpressProductPageSize).map(item => item.id);
      url.searchParams.set("include", ids.join(","));
      url.searchParams.set("orderby", "include");
    }

    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 400 && page > 1) {
      const body = await response.json();
      if (body?.code === "rest_post_invalid_page_number") {
        return { success: false, result: [], invalidPage: true } as const;
      }
    }
    if (!response.ok) throw new Error(`Product listing request failed: ${response.status}`);
    const total = indexedTotal ?? paginationCount(response.headers, "X-WP-Total");
    const totalPages = indexedTotal === undefined
      ? paginationCount(response.headers, "X-WP-TotalPages")
      : Math.ceil(total / wordpressProductPageSize);
    if (page > 1 && page > totalPages) {
      return { success: false, result: [], invalidPage: true } as const;
    }
    const posts = postsSchema.parse(await response.json());

    const imageIds = new Set(posts.flatMap(({ acf }) => acf?.primary_image ?? []));
    const images = new Map<number, { id: number; url: string; alt: string }>();
    if (imageIds.size > 0) {
      const mediaUrl = new URL(MEDIA_ENDPOINT);
      mediaUrl.search = new URLSearchParams({
        include: [...imageIds].join(","),
        per_page: String(imageIds.size),
        _fields: "id,source_url,alt_text,media_details.sizes.medium_large.source_url",
      }).toString();
      const response = await fetch(mediaUrl, { cache: "no-store" });
      if (!response.ok) throw new Error(`Media request failed: ${response.status}`);
      for (const image of mediaSchema.parse(await response.json())) {
        const url = image.media_details?.sizes?.medium_large?.source_url || image.source_url;
        if (url) images.set(image.id, { id: image.id, url, alt: image.alt_text });
      }
    }

    const products = posts.map(({ id, slug, title, acf }) => {
      return {
        id,
        slug,
        title: decodeHTMLStrict(title.rendered),
        price: acf?.price ?? null,
        primaryImage: acf?.primary_image ? images.get(acf.primary_image) ?? null : null,
      };
    });
    return { success: true, result: products, total, totalPages } as const;
  } catch (error) {
    return { success: false, result: [], invalidPage: false, error } as const;
  }
}
