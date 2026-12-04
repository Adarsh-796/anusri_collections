import { decodeHTMLStrict } from "entities/decode";
import { MATERIALS_ENDPOINT } from "@/lib/secrets";
import { z } from "zod";

const MaterialsSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string().transform(name => decodeHTMLStrict(name)),
    slug: z.string(),
    count: z.number(),
  }),
);

export type Material = z.infer<typeof MaterialsSchema>[number];

export default async function getMaterials() {
  try {
    const url = new URL(MATERIALS_ENDPOINT);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("_fields", "id,name,slug,count");

    const resp = await fetch(url);

    if (!resp.ok) {
      throw new Error(`Materials request failed: ${resp.status}`);
    }

    const data: unknown = await resp.json();
    return { success: true, result: MaterialsSchema.parse(data) } as const;
  } catch (error) {
    console.error("getMaterials failed:", error);
    return { success: false, result: [] } as const;
  }
}
