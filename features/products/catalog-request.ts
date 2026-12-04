import "server-only";
import {
  WP_COLORS_ENDPOINT,
  WP_DRESS_CATEGORIES_ENDPOINT,
  WP_MATERIALS_ENDPOINT,
  WP_SAREE_CATEGORIES_ENDPOINT,
} from "@/lib/secrets";
import type { ProductCollection } from "./products";

const taxonomies: Record<Exclude<ProductCollection, "beads">, Record<string, string | undefined>> = {
  sarees: { category: WP_SAREE_CATEGORIES_ENDPOINT, color: WP_COLORS_ENDPOINT },
  dresses: { category: WP_DRESS_CATEGORIES_ENDPOINT, color: WP_COLORS_ENDPOINT, material: WP_MATERIALS_ENDPOINT },
  fabrics: { color: WP_COLORS_ENDPOINT, material: WP_MATERIALS_ENDPOINT },
};

const garmentPrices = { "2": [10000, 20000], "3": [20000, Infinity] };
const fabricPrices = { "0": [0, 1500], "1": [1500, 2000], "2": [2000, Infinity] };

export function catalogRequest(endpoint: string, collection: keyof typeof taxonomies, filters: string[]) {
  const url = new URL(endpoint);
  const ranges: number[][] = [];
  const prices: Record<string, number[]> = collection === "fabrics" ? fabricPrices : garmentPrices;
  const terms = new Map<string, Set<string>>();
  for (const filter of filters) {
    const match = /^(category|color|material|price):(\d+)$/.exec(filter);
    if (!match) continue;
    const [, group, id] = match;
    if (group === "price") {
      if (prices[id]) ranges.push(prices[id]);
      continue;
    }
    if (!(group in taxonomies[collection]) || Number(id) <= 0 || !Number.isSafeInteger(Number(id))) continue;
    const taxonomy = taxonomies[collection][group];
    if (!taxonomy) throw new Error(`Missing WordPress taxonomy for ${collection} ${group}`);
    const ids = terms.get(taxonomy) ?? new Set<string>();
    ids.add(id);
    terms.set(taxonomy, ids);
  }
  for (const [taxonomy, ids] of terms) url.searchParams.set(taxonomy, [...ids].sort().join(","));
  return { endpoint: url.href, ranges };
}
