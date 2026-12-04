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

    const resp = await fetch(url);

    if (!resp.ok) {
      throw new Error(`Colors request failed: ${resp.status}`);
    }

    const data: unknown = await resp.json();
    return { success: true, result: ColorsSchema.parse(data) };
  } catch {
    return { success: false, result: [] };
  }
}
