import "server-only";
import { fetchWordPressPages } from "@/lib/fetch-wordpress-pages";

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

    const categories = await fetchWordPressPages(url, data => DressCategoriesSchema.parse(data), {
      label: "Dress categories",
      timeoutMs: 5000,
      maxPages: 100,
    });
    return { success: true, result: categories };
  } catch {
    return { success: false, result: [] };
  }
}
