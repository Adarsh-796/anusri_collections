import "server-only";
import { fetchWordPressPages } from "@/lib/fetch-wordpress-pages";

import { decodeHTMLStrict } from "entities/decode";
import z from "zod";
import { COLORS_ENDPOINT } from "@/lib/secrets";

const ColorsSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string().transform(name => decodeHTMLStrict(name)),
    slug: z.string(),
    count: z.number(),
    acf: z.object({
      hex_code: z.string(),
    }),
  }),
);

export default async function getColors() {
  "use cache";
  try {
    const url = new URL(COLORS_ENDPOINT);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("_fields", "id,name,slug,count,acf");

    const colors = await fetchWordPressPages(url, data => ColorsSchema.parse(data), {
      label: "Colors",
      timeoutMs: 5000,
    });
    return { success: true, result: colors };
  } catch {
    return { success: false, result: [] };
  }
}
