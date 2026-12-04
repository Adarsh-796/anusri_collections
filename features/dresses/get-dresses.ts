import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { z } from "zod";
import { MEDIA_ENDPOINT, DRESSES_ENDPOINT } from "@/lib/secrets";
import { wordpressProductPageSize } from "@/lib/get-wordpress-product-page";
import type { CatalogQuery } from "@/features/products/catalog-query";

const priceSchema = z.union([z.number(), z.string()]).nullish().transform(value => {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  const price = Number(value);
  return Number.isFinite(price) ? price : null;
});

const dressesSchema = z.array(z.object({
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

export async function getDresses(page = 1, sort: CatalogQuery["sort"] = "newest") {
  try {
    if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid page");
    const url = new URL(DRESSES_ENDPOINT);
    const byPrice = sort !== "newest";
    url.search = new URLSearchParams({
      page: String(byPrice ? 1 : page),
      per_page: String(byPrice ? 100 : wordpressProductPageSize),
      _fields: "id,slug,title.rendered,acf.price,acf.primary_image",
    }).toString();
    if (byPrice) url.searchParams.set("orderby", "id");

    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 400 && page > 1) {
      const body = await response.json();
      if (body?.code === "rest_post_invalid_page_number") {
        return { success: false, result: [], invalidPage: true } as const;
      }
    }
    if (!response.ok) throw new Error(`Dresses request failed: ${response.status}`);
    const total = Number(response.headers.get("X-WP-Total") ?? NaN);
    const batchCount = Number(response.headers.get("X-WP-TotalPages") ?? NaN);
    if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(batchCount) || batchCount < 0) {
      throw new Error("Invalid WordPress pagination headers");
    }
    const totalPages = byPrice ? Math.ceil(total / wordpressProductPageSize) : batchCount;
    if (page > 1 && page > totalPages) {
      return { success: false, result: [], invalidPage: true } as const;
    }
    let dresses = dressesSchema.parse(await response.json());
    if (byPrice) {
      for (let batch = 2; batch <= batchCount; batch++) {
        url.searchParams.set("page", String(batch));
        const next = await fetch(url, { cache: "no-store" });
        if (!next.ok) throw new Error(`Dresses request failed: ${next.status}`);
        dresses.push(...dressesSchema.parse(await next.json()));
      }
      dresses.sort((a, b) => {
        const first = a.acf?.price;
        const second = b.acf?.price;
        if (first == null || second == null) return Number(first == null) - Number(second == null);
        return sort === "price-asc" ? first - second : second - first;
      });
      const offset = (page - 1) * wordpressProductPageSize;
      dresses = dresses.slice(offset, offset + wordpressProductPageSize);
    }

    const imageIds = new Set(dresses.flatMap(({ acf }) => acf?.primary_image ?? []));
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

    const products = dresses.map(({ id, slug, title, acf }) => {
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
