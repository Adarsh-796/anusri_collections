import "server-only";

import { decodeHTMLStrict } from "entities/decode";
import { DRESS_CATEGORIES_ENDPOINT } from "@/lib/secrets";
import z from "zod";

export const DressCategoriesSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string().transform(name => decodeHTMLStrict(name)),
    slug: z.string(),
    count: z.number(),
  }),
);

export type DressCategory = z.infer<typeof DressCategoriesSchema>[number];

export default async function getDressCategories() {
  "use cache";
  try {
    const url = new URL(DRESS_CATEGORIES_ENDPOINT);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("_fields", "id,name,slug,count");

    const categories: DressCategory[] = [];
    let totalPages = 1;
    for (let page = 1; page <= totalPages; page++) {
      url.searchParams.set("page", String(page));
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`Dress categories request failed: ${response.status}`);
      }
      if (page === 1) {
        const header = response.headers.get("X-WP-TotalPages");
        if (!header || !/^\d+$/.test(header) || Number(header) > 100) {
          throw new Error("Invalid pagination for dress categories");
        }
        totalPages = Number(header);
      }
      categories.push(...DressCategoriesSchema.parse(await response.json()));
    }
    return { success: true, result: categories };
  } catch {
    return { success: false, result: [] };
  }
}
