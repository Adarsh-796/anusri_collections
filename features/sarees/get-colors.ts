import "server-only";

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

    const colors: z.infer<typeof ColorsSchema> = [];
    let totalPages = 1;
    for (let page = 1; page <= totalPages; page++) {
      url.searchParams.set("page", String(page));
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`Colors request failed: ${response.status}`);
      }
      if (page === 1) {
        const header = response.headers.get("X-WP-TotalPages");
        if (!header || !/^\d+$/.test(header) || !Number.isSafeInteger(Number(header))) {
          throw new Error("Invalid pagination for colors");
        }
        totalPages = Number(header);
      }
      colors.push(...ColorsSchema.parse(await response.json()));
    }
    return { success: true, result: colors };
  } catch {
    return { success: false, result: [] };
  }
}
