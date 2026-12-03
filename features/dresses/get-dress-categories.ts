import "server-only";

import { DRESS_CATEGORIES_ENDPOINT } from "@/lib/secrets";
import z from "zod";

export const DressCategoriesSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    slug: z.string(),
    count: z.number(),
  }),
);

export type DressCategory = z.infer<typeof DressCategoriesSchema>[number];

export default async function getDressCategories() {
  try {
    const url = new URL(DRESS_CATEGORIES_ENDPOINT);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("_fields", "id,name,slug,count");

    const resp = await fetch(url);

    if (!resp.ok) {
      throw new Error(`Dress categories request failed: ${resp.status}`);
    }

    const data: unknown = await resp.json();
    return { success: true, result: DressCategoriesSchema.parse(data) };
  } catch (error) {
    return { success: false, result: [] };
  }
}
