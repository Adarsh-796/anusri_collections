import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { z } from "zod";
import { MEDIA_ENDPOINT, SAREES_ENDPOINT } from "@/lib/secrets";
import { wordpressProductPageSize } from "@/lib/get-wordpress-product-page";

const sareesSchema = z.array(z.object({
  id: z.number(),
  slug: z.string(),
  title: z.object({ rendered: z.string() }),
  acf: z.object({
    price: z.union([z.number(), z.string()]).nullish(),
    primary_image: z.number().int().positive().nullable().catch(null),
  }).nullish(),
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

export async function getSarees(page = 1) {
  try {
    if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid page");
    const url = new URL(SAREES_ENDPOINT);
    url.search = new URLSearchParams({
      page: String(page),
      per_page: String(wordpressProductPageSize),
      _fields: "id,slug,title.rendered,acf.price,acf.primary_image",
    }).toString();

    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 400 && page > 1) {
      const body = await response.json();
      if (body?.code === "rest_post_invalid_page_number") {
        return { success: false, result: [], invalidPage: true } as const;
      }
    }
    if (!response.ok) throw new Error(`Sarees request failed: ${response.status}`);
    const total = Number(response.headers.get("X-WP-Total") ?? NaN);
    const totalPages = Number(response.headers.get("X-WP-TotalPages") ?? NaN);
    if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(totalPages) || totalPages < 0) {
      throw new Error("Invalid WordPress pagination headers");
    }
    const sarees = sareesSchema.parse(await response.json());

    const imageIds = new Set(sarees.flatMap(({ acf }) => acf?.primary_image ?? []));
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

    const products = sarees.map(({ id, slug, title, acf }) => {
      const rawPrice = acf?.price;
      const price = typeof rawPrice === "string" && rawPrice.trim() ? Number(rawPrice) : rawPrice;
      return {
        id,
        slug,
        title: decodeHTMLStrict(title.rendered),
        price: typeof price === "number" && Number.isFinite(price) ? price : null,
        primaryImage: acf?.primary_image ? images.get(acf.primary_image) ?? null : null,
      };
    });
    return { success: true, result: products, total, totalPages } as const;
  } catch (error) {
    return { success: false, result: [], invalidPage: false, error } as const;
  }
}
