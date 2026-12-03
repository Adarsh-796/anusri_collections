import "server-only";

import z from "zod";
import { SAREE_CATEGORIES_ENDPOINT } from "@/lib/secrets";

const SareeCategoriesSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    slug: z.string(),
    count: z.number(),
  }),
);

export default async function getSareeCategories() {
  "use cache";
  try {
    const url = new URL(SAREE_CATEGORIES_ENDPOINT);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("_fields", "id,name,slug,count");

    const resp = await fetch(url);

    if (!resp.ok) {
      throw new Error(`Saree categories request failed: ${resp.status}`);
    }

    const data: unknown = await resp.json();
    return { success: true, result: SareeCategoriesSchema.parse(data) };
  } catch (error) {
    return { success: false, result: [] };
  }
}
