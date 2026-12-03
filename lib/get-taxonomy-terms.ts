import "server-only";
import { decodeHTMLStrict } from "entities/decode";
import { cacheLife } from "next/cache";
import { fetchWordPressJsonWithHeaders } from "./fetch-wordpress-json";
import {
  COLORS_ENDPOINT,
  DRESS_CATEGORIES_ENDPOINT,
  MATERIALS_ENDPOINT,
  SAREE_CATEGORIES_ENDPOINT,
} from "./secrets";

const MAX_TAXONOMY_PAGES = 100;

export interface TaxonomyTerm {
  id: number;
  name: string;
  slug: string;
  count: number;
}

function isTaxonomyTerm(value: unknown): value is TaxonomyTerm {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value && typeof value.id === "number" && Number.isSafeInteger(value.id) && value.id > 0 &&
    "name" in value && typeof value.name === "string" &&
    "slug" in value && typeof value.slug === "string" &&
    "count" in value && typeof value.count === "number" && Number.isSafeInteger(value.count) && value.count >= 0
  );
}

async function getTaxonomyTerms(endpoint: string, cache?: RequestCache): Promise<TaxonomyTerm[]> {
  const url = new URL(endpoint);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("_fields", "id,name,slug,count");

  const terms: TaxonomyTerm[] = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page++) {
    url.searchParams.set("page", String(page));
    const location = `${url.pathname} page ${page}`;
    const { data, headers } = await fetchWordPressJsonWithHeaders(url, { cache }).catch((error: unknown) => {
      if (error instanceof SyntaxError) {
        throw new Error(`Invalid JSON from WordPress at ${location}`, { cause: error });
      }
      throw error;
    });

    if (page === 1) {
      const header = headers.get("X-WP-TotalPages");
      if (header === null || !/^\d+$/.test(header)) {
        throw new Error(`Invalid X-WP-TotalPages at ${location}`);
      }
      totalPages = Number(header);
      if (totalPages > MAX_TAXONOMY_PAGES) {
        throw new Error(`WordPress taxonomy at ${location} exceeds the ${MAX_TAXONOMY_PAGES}-page limit`);
      }
    }

    if (!Array.isArray(data) || !data.every(isTaxonomyTerm)) {
      throw new Error(`Invalid WordPress taxonomy terms at ${location}`);
    }
    for (const { id, name, slug, count } of data) {
      terms.push({ id, name: decodeHTMLStrict(name), slug, count });
    }
  }
  return terms;
}

export async function getSareeCategories(): Promise<TaxonomyTerm[]> {
  "use cache";
  cacheLife("hours");
  return getTaxonomyTerms(SAREE_CATEGORIES_ENDPOINT);
}

export function getColors(): Promise<TaxonomyTerm[]> {
  return getTaxonomyTerms(COLORS_ENDPOINT, "no-store");
}

export function getDressCategories(): Promise<TaxonomyTerm[]> {
  return getTaxonomyTerms(DRESS_CATEGORIES_ENDPOINT, "no-store");
}

export function getMaterials(): Promise<TaxonomyTerm[]> {
  return getTaxonomyTerms(MATERIALS_ENDPOINT, "no-store");
}
