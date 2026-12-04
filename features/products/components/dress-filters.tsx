import { decodeHTMLStrict } from "entities/decode";
import { z } from "zod";
import getDressCategories from "@/features/dresses/get-dress-categories";
import { COLORS_ENDPOINT, MATERIALS_ENDPOINT } from "@/lib/secrets";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

const termsSchema = z.array(
  z.object({ id: z.number().int().positive(), name: z.string() }),
);

async function getDressFilterGroup(
  endpoint: string,
  title: string,
  prefix: string,
): Promise<CatalogFilterGroup> {
  const url = new URL(endpoint);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("_fields", "id,name");
  const options = [];
  let pages = 1;
  for (let page = 1; page <= pages; page++) {
    url.searchParams.set("page", String(page));
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`${title} request failed: ${response.status}`);
    }
    if (page === 1) {
      const header = response.headers.get("X-WP-TotalPages");
      if (!header || !/^\d+$/.test(header) || Number(header) > 100) {
        throw new Error(`Invalid pagination for ${title}`);
      }
      pages = Number(header);
    }
    for (const { id, name } of termsSchema.parse(await response.json())) {
      options.push({ id: `${prefix}:${id}`, label: decodeHTMLStrict(name) });
    }
  }
  return { title, options };
}

export async function DressFilters() {
  const [categories, colors, materials] = await Promise.all([
    getDressCategories(),
    getDressFilterGroup(COLORS_ENDPOINT, "Color", "color"),
    getDressFilterGroup(MATERIALS_ENDPOINT, "Material", "material"),
  ]);
  const groups: CatalogFilterGroup[] = [];
  if (categories.result.length) {
    groups.push({
      title: "Dress Type",
      options: categories.result.map(({ id, name }) => ({
        id: `category:${id}`,
        label: decodeHTMLStrict(name),
      })),
    });
  }
  if (colors.options.length) groups.push(colors);
  if (materials.options.length) groups.push(materials);
  groups.push(...catalogFilters.dresses);
  const fields = (
    <>
      {!categories.success && (
        <p className="px-4 py-2 text-sm text-muted-foreground">
          <strong>Dress Type</strong> — Temporarily unavailable
        </p>
      )}
      <CatalogFilterMenu.Fields groups={groups} />
    </>
  );

  return (
    <CatalogFilters>
      <CatalogFilterMenu.Sidebar>{fields}</CatalogFilterMenu.Sidebar>
      <CatalogFilterMenu.Drawer>{fields}</CatalogFilterMenu.Drawer>
    </CatalogFilters>
  );
}
